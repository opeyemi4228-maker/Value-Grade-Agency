# VGA: Scaling Plan (traffic, reliability, portal features)

Audit date: 9 November 2026. It covers the code as of commit `80896eb` plus the uncommitted work at that date.

Effort: **S** is up to 2 days, **M** is up to 1 week, **L** is 2 weeks or more.

## Status (10 November 2026)

Done: **A1** (admin data in real tables), **A2** (versioned migrations), **A3** (Grade read cache, per instance, cleared on every write), **A4** (KYC lookups cached), **A6** (email outbox with retries), **A8** (scheduled cleanup and indexes), **A9** (Grade read retries with backoff; uncertain payments re-checked automatically), **A12** (tests and CI). Partly done: **A5** (`/api/health` and startup configuration warnings exist; no error-tracking service yet). From Part B, the portal now covers campaign creation, tracking, payments, wallet and reports (see `docs/HANDOVER.md`).

Open: A5 (error-tracking service), A7 (Redis rate limits), A10 (backups, provider setting), A11 (load test), A13 (individual admin accounts), B1 (teams and roles), B2 (notifications), B5–B8.

## Summary

The public website is already in good shape for heavy traffic: its pages are pre-rendered, so a CDN serves them and the server does almost no work. The risks are in the **dynamic parts**:

1. **Admin data is stored as one JSON document.** Every form submission locks that one database row and rewrites the whole thing. Writes queue up behind each other, and each write gets slower as data grows. This is the first thing that will break.
2. **The portal calls the Grade API live on every page view, with no caching.** As client numbers grow, this costs speed and Grade quota.
3. **Background work runs inside user requests.** Emails, cleanup and KYC lookups all happen while the user waits, with no retries and nothing scheduled.
4. **There is no error tracking, no test suite and no CI.** Problems would show up only in logs.

On the product side, the portal can show, approve and pay. To scale it needs **teams and roles, notifications, reports and self-serve onboarding** before larger clients (banks, telecoms) will adopt it.

---

## Part A: Traffic and reliability

### Phase 0: Fix before any growth push

| # | Item | Why (what the code does today) | Effort |
|---|---|---|---|
| A1 | **Move the admin store into real tables** (`enquiries`, `enquiry_notes`, `subscribers`, `activity`) with indexes. Paginate the admin lists and compute dashboard metrics in SQL. | `lib/admin/store.js` keeps every enquiry, subscriber and activity entry in one `kv` row. `mutate()` takes `SELECT … FOR UPDATE` on that row and rewrites all of it, so only one submission can be saved at a time. At 50k enquiries each new submission rewrites tens of MB. Every admin page (`getDb()` in 6 places) also loads the whole dataset. | M |
| A2 | **Versioned migrations** (numbered SQL files plus a `schema_migrations` table) that run in the deploy step. | `lib/db.js` runs about 10 `CREATE … IF NOT EXISTS` statements on every cold start of every server instance. That slows the first request and leaves no safe way to change the schema (A1 needs one). | S |
| A3 | **Cache Grade reads** with Next 16 Cache Components (`"use cache"` + `cacheLife` around 60 s, `cacheTag` per campaign). Clear the cache with `revalidateTag` when a payout is approved or rejected. Keep the pending-approvals list short-lived or uncached. | One client overview page makes roughly `2N + 7` Grade calls: N campaigns plus N approval lists (`lib/portal.js`), 1 top-posts call and 6 analytics series in `performance()`. Every page view repeats them. | M |
| A4 | **Fix the KYC lookup.** Cache the recipient list for about 5 minutes, or save each creator's KYC status in our DB and refresh it on a schedule. Ask Grade whether they offer a lookup by email. | `kycStatus()` in `lib/grade/client.js` pages through *all* KYC recipients, up to 20 requests of 100, on each creator page view. Cost grows with the size of the creator base. | S |
| A5 | **Error tracking and uptime alerts.** Add Sentry (or similar) for server and client errors and performance. Point an uptime monitor at `/api/health`. Alert when the Grade error rate or response times rise. | Today errors are only `console.error` / the JSON lines from `instrumentation.js`. Nobody is alerted. | S |
| A6 | **An email outbox.** Write each outgoing email to an `email_outbox` table and send from a scheduled job (Vercel Cron, Inngest or QStash) with retries and backoff. | `lib/email.js` and `app/api/contact/route.js` call Resend inline with a 10 s timeout and never retry. When Resend is slow, the person submitting waits. When Resend is down, verification and reset emails are lost. | M |

### Phase 1: Hardening for sustained high traffic

| # | Item | Why | Effort |
|---|---|---|---|
| A7 | **Move rate limits to Redis** (Upstash), keeping the DB as fallback. | `lib/ratelimit.js` writes an upsert to Postgres on every login, sign-up, form submission and approval. That's fine now, but under a traffic spike or a bot flood it puts load on the main database. | S |
| A8 | **Scheduled cleanup and missing indexes.** Run `sweepExpired()` from cron instead of as a side effect of requests. Add indexes on `sessions(expires_at)`, `auth_tokens(expires_at)` and `rate_limits(reset_at)`. | The cleanup deletes currently scan whole tables, and they run inside whichever user request happens to trigger them. | S |
| A9 | **Make Grade calls resilient.** Retry GET requests with backoff and jitter, add a circuit breaker, and show the last cached data with a "may be out of date" note when Grade is down. | Today a Grade outage shows `GradeUnavailable` on every portal page. | M |
| A10 | **Database operations.** Use the pooled connection string, turn on point-in-time recovery, test a restore once, and keep `DATABASE_POOL_MAX` low on serverless hosting. | Postgres holds accounts, sessions and every enquiry. Backups have to be proven, not just assumed. | S |
| A11 | **Load testing** (k6) of contact submissions, login and the dashboard, with Grade mocked to respond in 300–800 ms. Set targets, for example p95 under 1.5 s for the dashboard at N concurrent users. | Turns "can it scale" into a measured number. Rerun after A1 and A3. | S |
| A12 | **CI/CD and staging.** Lint, build and tests on every pull request. A staging environment wired to a Grade sandbox. Tests first for the money paths: approve/reject, ownership checks in `lib/portal.js`, invoice download. | There are no tests and no CI. `decidePayout` moves real money. | M |
| A13 | **Individual admin accounts** with roles and 2FA, replacing the shared `ADMIN_PASSWORD`. | With one shared password there is no record of who did what, and staff who leave can't be removed. This matters once the VGA team grows. | M |

---

## Part B: Portal and product features

Ordered by value to larger clients. All features keep the existing rule that every read or action re-checks ownership (`lib/portal.js`).

| # | Feature | What it is | Why it matters at scale | Effort |
|---|---|---|---|---|
| B1 | **Client organisations, teams and roles** | One company with many users. Roles: Viewer, Campaign manager, Finance approver, Owner. Optional approval limits, for example payouts over ₦X need a second approver. | Today it's one login per account, and anyone on it can approve payouts. Banks and telecoms will need separation of duties. This is also the base for B2–B5. | L |
| B2 | **Notifications** | Email (and later in-app) alerts for: payout waiting for approval, campaign live, creator KYC needed, weekly digest. Use Grade webhooks if Grade offers them; otherwise a scheduled poll. Sent through the A6 outbox. | Today clients have to log in to find out anything is pending, which slows payouts. | M |
| B3 | **Reports and exports** | A downloadable campaign report (PDF and CSV) covering reach, engagement, top posts, creators and payouts. Monthly reports sent by email on a schedule. | This is the "ROI Report" and "Campaign Reporting" promised in brief §8. It's what marketing teams take to their leadership. | M |
| B4 | **Self-serve linking** | Admin sends an invite email for a specific campaign, and the client lands already linked. Creators are matched automatically by verified email, or by Grade creator ID where available. | Manual linking in `/admin → Portal accounts` doesn't scale beyond tens of accounts. | M |
| B5 | **Briefs and the campaign timeline in the portal** | Clients submit a Brand Brief, then follow each campaign through the 8-step cycle (Brief → … → Optimisation), with documents attached. | Moves work off email and matches the process the website describes. | L |
| B6 | **Creator workspace** | Campaign invitations, a deliverables checklist, content submission and approval, and uploads of tax and KYC documents. Needs file storage (R2, S3 or Vercel Blob) with malware scanning. | Covers brief §8 "Tax Documentation Support" and cuts back-and-forth over WhatsApp and email. | L |
| B7 | **Enterprise security** | 2FA (TOTP), a page listing active sessions, a client-visible audit log, and SSO (SAML/OIDC) later. | Expect enterprise procurement and security reviews to ask for these. | M |
| B8 | **Campaign messages** | A comment thread on each campaign or approval. | Useful, but email covers it for now. Do it last. | M |

---

## Suggested order

1. **Sprint 1:** A2 → A1 (migrations, then real tables), plus A5 and A12 (basic CI and tests for the payout paths).
2. **Sprint 2:** A3, A4, A6, then A11 to measure the result.
3. **Sprint 3:** B1 (teams and roles) together with A13 (admin accounts), since both need the same role model.
4. **Then:** B2 → B3 → B4, with A7–A10 done alongside as load requires. After that, B5–B8.

## Decisions needed from VGA

- **Expected volume:** visitors per month, portal clients and creators within 12 months, and peak events (for example a launch campaign that draws thousands of creator sign-ups). This sets the A11 targets and decides whether A7 is needed early.
- **Grade:** the API rate limits, whether webhooks are available (B2), whether there is a sandbox (A12), and whether KYC can be looked up by email (A4).
- **Hosting and budget:** Vercel is assumed. New paid services: error tracking, Redis, a queue or cron service, file storage.
- **Feature priority:** whether teams and roles (B1) really are the first product feature. The case for it is that enterprise clients won't use the portal without it.

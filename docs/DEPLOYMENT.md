# VGA: Production deployment checklist

For the developer deploying the site to Vercel. Work through it top to bottom. Each item says what breaks if you skip it.

## 1. Services to set up first

| Service | Used for | Notes |
|---|---|---|
| **Postgres** (Neon, Vercel Postgres or Supabase) | Accounts, sessions, client balances, payments, enquiries | Use the **pooled** connection string. Turn on point-in-time recovery or daily backups, and test a restore once. |
| **Resend** | Form notifications and account emails | Verify the sending domain (SPF and DKIM). Without this, no verification or password-reset email is sent. |
| **Grade** (production app + API key) | Client and creator portal | The key needs `campaigns:read`, `campaigns:write`, `analytics:read`, `payouts:read`, `payouts:write`, `approvals:read`, `approvals:write`, wallet and transactions read, and KYC. |
| **Cloudflare Turnstile** (recommended) | Spam protection on forms | |
| **Uptime monitor** (UptimeRobot, Better Stack) | Alerts when the site or database is down | Monitor `GET /api/health`: 200 means healthy, 503 means the database is unreachable. |

## 2. Environment variables (Vercel → Settings → Environment Variables)

**Required.** Run `npm run check:production` with the deployment environment before routing live traffic. It exits nonzero for missing or unsafe settings; no secret values are printed. This validates configuration, not service connectivity. Production database access requires Postgres on every host. The server logs a `[config]` warning at startup for any that are missing.

```
NEXT_PUBLIC_SITE_URL=https://www.valuegradeagency.com
DATABASE_URL=postgres://…pooled…
RESEND_API_KEY=…
FORMS_TO_EMAIL=hello@valuegradeagency.com
FORMS_FROM_EMAIL=VGA <noreply@valuegradeagency.com>
ADMIN_PASSWORD=<16+ random characters>
ADMIN_SESSION_SECRET=<openssl rand -hex 32>
CRON_SECRET=<openssl rand -hex 32>
GRADE_BASE_URL=https://infra.usegrade.com/api/email
GRADE_APP_ID=…
GRADE_API_KEY=…
```

**Recommended:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_BOOKING_URL`, `GOOGLE_SITE_VERIFICATION`. Set `TRUSTED_IP_HEADER=cf-connecting-ip` if the site sits behind Cloudflare.

**Never set in production:** `ENABLE_DEMO_LOGIN`. It opens the demo portal to anyone; it only works while the Grade keys are empty anyway.

## 3. Database

Migrations run automatically on the first request after each deploy (`lib/migrations.js`). They take a lock, so instances starting at the same time can't run them twice. The logs show `[db] applied migration N`. When you upgrade from a version before migrations existed, the old admin data document is copied into the new tables and kept as `admin_store_backup_v1`.

To change the schema, **append** a migration with the next id. Never edit or reorder one that has shipped.

## 4. Scheduled jobs

`vercel.json` calls `/api/cron/run` once a day, which every Vercel plan allows. The job:
- retries failed emails
- re-checks payments whose outcome was unclear
- deletes expired sessions and tokens
- trims the activity log

- **Vercel Pro:** change the schedule to `*/10 * * * *` for faster email retries and payment checks.
- **Hobby plan or another host:** point any scheduler (for example cron-job.org) at `GET https://<site>/api/cron/run` every 10 minutes, with the header `Authorization: Bearer <CRON_SECRET>`.
- **No scheduler at all:** the same jobs run after normal traffic, at most every 5 minutes per server instance.

## 5. Before launch

- [ ] `npm run lint`, `npm test` and `npm run build` pass. CI runs all three on every push (`.github/workflows/ci.yml`).
- [ ] `/admin/settings` shows every integration green.
- [ ] Submit each website form once and confirm the email arrives and the enquiry appears in `/admin/enquiries`.
- [ ] Sign up as a client, confirm the email, then link and activate the account in `/admin/accounts`.
- [ ] In Grade's **sandbox**: credit a test client's balance in `/admin/wallets`, send a small Quick pay, approve a payout, and download an invoice.
- [ ] Check that `/admin/wallets` → *Headroom* is positive. Grade's wallet must cover every client balance.
- [ ] Set up the uptime monitor on `/api/health`.
- [ ] Replace the `TODO(VGA)` placeholders in `lib/site.js` (phone, WhatsApp, social links).

## 6. Operating it

- **Emails failing:** `/admin/settings` → *Email delivery* shows emails waiting to retry or given up. Check the Resend dashboard.
- **A payment shows "Checking":** Grade didn't confirm it in time. The scheduled job re-checks it safely (it reuses the same idempotency key, so nothing is paid twice), or the client can press *Check status*.
- **Errors:** every server error is logged as one JSON line with a `digest`. The error page shows that reference, so a user's report can be matched to the log.

## Known limits (see `docs/SCALING-PLAN.md`)

- The admin sign-in is one shared password. Individual staff accounts with 2FA are planned (A13).
- The Grade read cache is per server instance (seconds to minutes). A shared cache (Redis) is only needed at much higher traffic (A7).
- There is no error-tracking service yet. Adding Sentry is recommended once live (A5).

## Vercel release gate (19 November 2026)

The repository sets the Next.js framework, `npm ci`, and `npm run build` in `vercel.json`.
The standard build uses Webpack, which passed production compilation and prerendering in review.
When `VERCEL_ENV=production`, it first validates the required service configuration and stops on errors.
Preview builds remain available without production credentials; authenticated previews still need an isolated Postgres database.
Use Node.js 22 in Vercel Project Settings, matching CI. Keep System Environment Variables exposed.
See [Vercel's environment documentation](https://vercel.com/docs/environment-variables/system-environment-variables).

Set all variables listed in `.env.example` as required for production in the **Production** scope.
Use separate sandbox credentials and a separate database in **Preview**. Keep deployment protection enabled for previews.
Never reuse the live database for a demo preview. Keep secrets in Vercel settings, not Git or chat.

Payment replay is disabled unless `GRADE_IDEMPOTENCY_TTL_SECONDS` is set to the retention guaranteed by Grade.
Do not guess this value. The app stops replaying one minute before that retention expires and retains the client hold
for manual investigation. Confirm the original transaction in Grade before any manual refund or replacement payment.

Required service checks before launch: Postgres connectivity and backup restore, verified Resend sender and actual
verification/reset delivery, Grade sandbox payment and timeout/replay tests, and authenticated cron execution.
The repository does not contain these production credentials, and a passing build cannot certify these services.

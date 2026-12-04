# VGA production review — 19 November 2026

Status: hardened source, pending deployment-service acceptance. Do not route real payments until the service checks below pass.

## Changes

- Updated Next.js and eslint-config-next from 16.4.4 to 16.4.6 and updated compatible transitive dependencies. npm audit reports zero vulnerabilities after the update. The original Next.js release is covered by GHSA-mfr8-8qww-v76h and GHSA-vc7v-qv4w-wrv8.
- Missing Grade credentials now fail live requests instead of silently returning mock payment success. Explicit demo previews remain supported; use an isolated preview database.
- Existing demo account sessions no longer authenticate after demo access is disabled or live Grade credentials are configured.
- Production database access requires DATABASE_URL on every host, preventing silent fallback to an embedded, instance-local account/payment store.
- Settled payments cannot be overwritten by delayed responses. Failed holds release once; paid holds cannot be refunded by stale failures. Conflicting terminal outcomes require operator investigation.
- Payment reservations reject non-positive, fractional, unsafe integer amounts and incorrect client-ledger currency.
- Quick-pay responses require a payment or approval reference. Bulk responses require exactly one result for each requested creator. Invalid JSON and incomplete results remain uncertain for reconciliation.
- Timeouts, conflicts and rate-limit responses preserve payment holds. Reconciliation errors, including expired credentials, cannot refund an earlier payment. Approval alone is no longer treated as proof of execution; explicit PAID/EXECUTED confirms settlement.
- Rotating either the admin password or signing secret now invalidates existing admin cookies. This update also signs out existing admin sessions once.
- Added `npm run check:production` to reject missing/unsafe deployment settings without printing secrets. Run it in the deployment environment before releasing traffic; it does not contact services.

## Validation

- 22 automated tests pass, including new regressions for settlement, reconciliation failures, amount validation, malformed provider responses, demo fallback, admin credential rotation and production settings.
- ESLint: no errors; 16 existing advisory React warnings remain in UI components.
- Dependency audit: zero known vulnerabilities at review time.
- Built-server smoke checks pass for home, contact, login, dashboard/admin redirects, protected exports and cron. Security headers are present. Health returns the expected 503 when production Postgres is absent.
- Production build passes with `next build --webpack`, including static generation. The default Turbopack build could not be verified because this execution environment blocks its worker port.

## Required launch acceptance

1. Set production Postgres, Grade, Resend, canonical HTTPS site URL, strong admin/session/cron secrets, then run `npm run check:production`. Do not use demo data or demo login in the live database.
2. Verify Grade's actual response contract and idempotency retention in its sandbox. Exercise quick pay, bulk payment, approval execution, rejection, timeout/replay and invoice download. The regression tests use simulated provider responses; they do not certify the live integration. Never replay an old payment beyond the provider's idempotency retention without investigating its original outcome.
3. Verify client isolation with two real test accounts, including invoice/export permissions and campaign linking. Exercise signup, email verification, password reset and contact/newsletter delivery end to end.
4. Enable database backups and perform a restore drill. Run the scheduled maintenance endpoint with its secret; monitor `/api/health`, failed email delivery and payments stuck in Checking.
5. Confirm public contact details, advertised payout coverage and privacy copy. Existing placeholders are hidden, but business claims and policy approval require the owner's confirmation.

No production deployment, real payout, email delivery or external account changes were performed. The current shared-password admin model lacks individual audit identity and MFA; use tightly controlled access and plan individual admin authentication before expanding financial operations.

## Vercel follow-up

- Added an enforced production build configuration gate and explicit Vercel build/install settings. Standard `npm run build` now uses the verified Webpack path; `npm run build:turbo` is available separately.
- Serialized migration bootstrap table creation across cold starts. Added database connection/statement timeouts, idle-pool error handling and explicit TLS verification independent of connection-string SSL overrides.
- Password reset now consumes the token, changes the credential and revokes sessions in one transaction. A failed update leaves the link usable; disabled users cannot reset. Token issuance is serialized per user.
- Uncertain payments cannot be replayed outside a configured, provider-confirmed idempotency retention period. Missing retention disables replay and preserves the hold for review.
- Admin authentication rejects weak production credentials at runtime. Staff transaction exports require an active, verified account.
- Account notifications are awaited so serverless teardown cannot silently discard them. Vercel metadata and pulled environment files are ignored by Git.
- Validation: 28 tests pass; standard production build passes; ESLint has zero errors and the same 16 existing UI warnings.

Vercel is the selected host. Its project connection and production service credentials are still needed for live acceptance; no deployment has been performed.

## Verified Vercel status — 19 November 2026

Project: value-grade-agency (prj_SUpGtlPtnT4dPUFyu4TYwQtzTG0Z), team opeyemis-projects-cafafbad.
Production alias: https://value-grade-agency.vercel.app.
The existing production deployment is commit 80896eb2d35b099a57200ee5a23b4fb04ae4f851; the latest existing preview is d21e5edf7f810383d593280a58f9174146c1600a. Neither includes this review's uncommitted local fixes.

The authenticated API initially reported zero environment variables (including zero hidden production variables).
Updated project settings: Node 22.x, build command `npm run build`, install command `npm ci`, system environment variables exposed.
Added Production config variables: NEXT_PUBLIC_SITE_URL=https://value-grade-agency.vercel.app and ENABLE_DEMO_LOGIN=false.
Deployment Protection was preserved. The existing production /api/health endpoint returns HTTP 404.

Still missing: DATABASE_URL, RESEND_API_KEY, FORMS_FROM_EMAIL, FORMS_TO_EMAIL, GRADE_BASE_URL, GRADE_APP_ID, GRADE_API_KEY, ADMIN_PASSWORD, ADMIN_SESSION_SECRET and CRON_SECRET.
No credentials were read or copied from another project. No new deployment was created or promoted.
Service provisioning/credentials and verification remain required before a live release.

## Production credentials configured — 19 November 2026

With explicit user approval, copied DATABASE_URL, RESEND_API_KEY, ADMIN_PASSWORD and ADMIN_SESSION_SECRET from VGA's local environment to its Vercel Production environment as sensitive variables. Generated and stored a fresh sensitive CRON_SECRET. Added FORMS_FROM_EMAIL and FORMS_TO_EMAIL as Production configuration. All seven writes succeeded without overwriting existing variables or printing credential values.

Postgres connectivity was verified with a read-only SELECT 1 over verified TLS. The Resend key is restricted and cannot list verified domains; sender-domain verification and actual email delivery remain unverified. Grade credentials remain absent, so the production build gate still blocks a full release. These environment changes do not update an existing deployment; no deployment was created or promoted.

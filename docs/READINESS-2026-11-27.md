# VGA readiness follow-up — 27 November 2026

## Implemented

- Approval totals and bulk-confirmation amounts are grouped by currency. USD and EUR no longer become one misleading sum. The same formatter is used by the server summary and selected-item confirmation; aggregation uses integer cents.
- Maintenance runs cleanup, email retries, payment reconciliation and activity pruning concurrently. External calls share a 25-second work deadline, leaving time in the 60-second cron handler to persist outcomes. Grade retry waits and network timeouts respect this deadline. Foreground requests retain their normal timeouts.
- Email processing claims one due item at a time, so unstarted mail remains available to another worker. Payments stop starting new checks when the budget is exhausted; uncertain outcomes keep their existing holds.
- Maintenance reads bypass the foreground Grade cache, preventing a background check from inheriting a request with a longer timeout.

## Verification

35 tests pass. New regressions cover mixed-currency totals, exact cents, deadline exhaustion, unclaimed mail, preserved retry state, payment progress while email is stalled, and isolation from in-flight foreground requests.

The production build passes. ESLint has no errors and retains the 16 pre-existing UI warnings. The dependency audit performed during the same-day review reported zero vulnerabilities.

All seven read-only Grade connection checks succeeded using the newly available local credentials: campaigns, analytics, payout approvals, payouts, wallet, KYC and disputes. No campaigns, invitations, disputes, payments or emails were sent by these checks.

## Remaining release work

- Upload GRADE_BASE_URL, GRADE_APP_ID and GRADE_API_KEY to the existing value-grade-agency project's Production environment. Automatic approval review rejected the upload because the previous credential approval did not include Grade; explicit approval for these credentials and this destination is required.
- Verify the configured Resend sender and a real test delivery. The restricted key cannot list domains, so domain verification has not been established through that API.
- Build and test the release on Vercel before promotion. The local changes are not yet deployed; the existing production deployment remains older.
- Confirm Grade's idempotency retention before setting GRADE_IDEMPOTENCY_TTL_SECONDS. Missing retention deliberately prevents automatic replay of uncertain payment requests.

Backups of files changed in this pass are in /Users/admin/Documents/ChatGPT/reviews/vga-fixes-2026-11-27. Existing unrelated edits were preserved.

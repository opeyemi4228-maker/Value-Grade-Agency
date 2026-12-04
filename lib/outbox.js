// Email delivery through Resend with a retry queue.
// Emails are sent straight away; if Resend is slow or down, the email is saved to email_outbox and
// retried by the scheduled job (/api/cron/run) with exponential backoff, so nothing is lost.
// Sent rows have their payload wiped (it can contain one-time links) and are deleted after 30 days.
import "server-only";
import { boundedTimeout, canStartMaintenanceItem } from "./maintenance-budget";

import { query, transaction } from "./db";

const MAX_ATTEMPTS = 8; // ~1 min, 2, 4, 8, 16, 32, 64 min, 2 h: about four hours in all

async function deliver(payload) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(boundedTimeout(10_000)),
    });
    if (res.ok) return { ok: true };
    const detail = await res.text().catch(() => "");
    // 4xx other than rate limiting means the email itself is wrong: retrying won't help.
    return { ok: false, permanent: res.status >= 400 && res.status < 500 && res.status !== 429, error: `Resend ${res.status} ${detail.slice(0, 200)}` };
  } catch (err) {
    return { ok: false, permanent: false, error: `Resend unreachable: ${err.message}` };
  }
}

const backoffMs = (attempts) => Math.min(60_000 * 2 ** (attempts - 1), 2 * 3_600_000);

/**
 * Send now, or queue for retry. Resolves true when sent or safely queued, false when it can't be
 * delivered (not configured, or Resend rejected it outright).
 */
export async function sendOrQueue(payload, label = "email") {
  const result = await deliver(payload);
  if (result.ok) return true;
  console.error(`[email] ${label} not sent: ${result.error}`);
  if (result.permanent) return false;
  try {
    await query("INSERT INTO email_outbox (payload, attempts, next_attempt, last_error) VALUES ($1, 1, now() + $2 * interval '1 millisecond', $3)", [JSON.stringify(payload), backoffMs(1), result.error]);
    return true;
  } catch (err) {
    console.error("[email] could not queue for retry", err.code || err.message);
    return false;
  }
}

// Called by the scheduled job. Picks due emails without blocking other workers (SKIP LOCKED).
export async function processOutbox(limit = 25) {
  if (!process.env.RESEND_API_KEY) return { sent: 0, failed: 0, retrying: 0 };
  const stats = { sent: 0, failed: 0, retrying: 0 };
  for (let processed = 0; processed < limit && canStartMaintenanceItem(); processed++) {
    // Claim only the next item. Unstarted emails stay due for another worker/run.
    const row = await transaction(async (tx) => {
      const res = await tx.query(
        `SELECT id, payload, attempts FROM email_outbox WHERE status = 'pending' AND next_attempt <= now()
         ORDER BY next_attempt, id LIMIT 1 FOR UPDATE SKIP LOCKED`,
      );
      const next = res.rows[0];
      if (next) await tx.query("UPDATE email_outbox SET next_attempt = now() + interval '5 minutes' WHERE id = $1", [next.id]);
      return next;
    });
    if (!row) break;
    const result = await deliver(row.payload);
    const attempts = row.attempts + 1;
    if (result.ok) {
      stats.sent++;
      await query("UPDATE email_outbox SET status = 'sent', sent_at = now(), attempts = $2, payload = '{}'::jsonb, last_error = NULL WHERE id = $1", [row.id, attempts]);
    } else if (result.permanent || attempts >= MAX_ATTEMPTS) {
      stats.failed++;
      await query("UPDATE email_outbox SET status = 'failed', attempts = $2, last_error = $3, payload = '{}'::jsonb WHERE id = $1", [row.id, attempts, result.error]);
      console.error(`[email] giving up after ${attempts} attempts: ${result.error}`);
    } else {
      stats.retrying++;
      await query("UPDATE email_outbox SET attempts = $2, last_error = $3, next_attempt = now() + $4 * interval '1 millisecond' WHERE id = $1", [row.id, attempts, result.error, backoffMs(attempts)]);
    }
  }
  await query("DELETE FROM email_outbox WHERE status <> 'pending' AND created_at < now() - interval '30 days'");
  return stats;
}

export async function outboxStatus() {
  const rows = await query("SELECT status, count(*)::int AS n FROM email_outbox WHERE created_at > now() - interval '7 days' GROUP BY status");
  return Object.fromEntries(rows.map((r) => [r.status, r.n]));
}

// The most recent delivery error in the last 7 days, for the admin's email health check.
export async function lastOutboxError() {
  const row = await query("SELECT last_error, created_at FROM email_outbox WHERE last_error IS NOT NULL AND created_at > now() - interval '7 days' ORDER BY created_at DESC LIMIT 1");
  return row[0] || null;
}

// Send one email immediately with no queueing, returning Resend's exact answer. Used by the
// admin's "send a test email" check so a setup problem (e.g. unverified domain) is shown verbatim.
export const deliverNow = (payload) => deliver(payload);

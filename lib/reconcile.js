// Works out the real outcome of payments the portal isn't sure about, using Grade as the source of truth.
//  - "unknown": the request timed out or Grade returned 5xx. Replaying it with the SAME idempotency key
//    returns Grade's original result if it went through, or completes the payment the user asked for.
//  - "sending" for over 10 minutes: the server stopped between saving and calling Grade. Same replay.
//  - "pending_approval" (quick pay): poll the approval; release the hold if it was rejected.
// Used by the "Check status" button and by the scheduled job.
import "server-only";
import { canStartMaintenanceItem } from "./maintenance-budget";

import * as grade from "./grade/client";
import { query } from "./db";
import { settlePayment } from "./ledger";

export async function reconcilePayment(payment) {
  try {
    if (payment.status === "pending_approval" && payment.kind === "quick_pay") {
      const a = await grade.quickPayApproval(payment.ccr_id, payment.grade_ref);
      const status = String(a?.status || "").toUpperCase();
      if (["PAID", "EXECUTED"].includes(status)) await settlePayment(payment, { status: "paid" });
      else if (["REJECTED", "CANCELLED", "CANCELED", "FAILED"].includes(status)) await settlePayment(payment, { status: "failed", error: `Approval ${status.toLowerCase()}` });
      return { ok: true };
    }
    if (payment.status === "unknown" || payment.status === "sending") {
      const ttl = Number(process.env.GRADE_IDEMPOTENCY_TTL_SECONDS);
      const age = Date.now() - new Date(payment.created_at).getTime();
      if (!Number.isFinite(ttl) || ttl < 120 || !Number.isFinite(age) || age < 0 || age >= (ttl - 60) * 1000) {
        return { ok: false, error: "Manual payment review required: outside the confirmed idempotency window." };
      }
      if (payment.kind === "quick_pay") {
        const res = await grade.quickPay(payment.ccr_id, payment.request, payment.idempotency_key);
        await settlePayment(payment, res.approvalId ? { status: "pending_approval", gradeRef: res.approvalId, invoiceId: res.invoiceId } : { status: "paid", gradeRef: res.payoutId, invoiceId: res.invoiceId });
      } else {
        const res = await grade.sendCampaignPayouts(payment.request.payouts, payment.request.batchKey);
        const mine = (res.results || []).find((r) => r.campaignCreatorRecordId === payment.ccr_id);
        if (mine) await settlePayment(payment, mine.status === "PAID" ? { status: "paid", gradeRef: mine.payoutId } : { status: mine.status === "FAILED" ? "failed" : "unknown", error: mine.reason });
      }
    }
    return { ok: true };
  } catch (err) {
    // A lookup/replay error does not prove the original payment failed. Retain the hold
    // until Grade returns an explicit terminal result, including after expired credentials.
    return { ok: false, error: err.message };
  }
}

// Scheduled: re-check payments stuck in an uncertain state.
export async function reconcileStuckPayments(limit = 20) {
  const rows = await query(
    `SELECT * FROM payments
     WHERE (status = 'unknown' AND updated_at < now() - interval '2 minutes')
        OR (status = 'sending' AND created_at < now() - interval '10 minutes')
        OR (status = 'pending_approval' AND kind = 'quick_pay' AND updated_at < now() - interval '10 minutes')
     ORDER BY updated_at LIMIT $1`,
    [limit],
  );
  let settled = 0;
  let checked = 0;
  for (const p of rows) {
    if (!canStartMaintenanceItem()) break;
    checked++;
    const before = p.status;
    await reconcilePayment(p);
    const now = (await query("SELECT status FROM payments WHERE id = $1", [p.id]))[0]?.status;
    if (now !== before) settled++;
    else await query("UPDATE payments SET updated_at = now() WHERE id = $1", [p.id]); // back of the queue
  }
  return { checked, settled };
}

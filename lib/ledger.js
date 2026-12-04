// Client balances and the payment log.
//
// Grade has ONE agency wallet for all of VGA. A client may only spend what VGA has credited to
// their balance here. Each payment is written (with its idempotency key) and its amount held
// (a debit) in one transaction BEFORE Grade is called. If Grade rejects or fails the payment, the
// hold is released (credited back). VGA staff pay from the agency wallet directly: their
// payments are logged but don't touch any client balance.
import "server-only";

import { randomUUID } from "node:crypto";
import { one, query, transaction } from "./db";

export const LEDGER_CURRENCY = "USD";
export { fromCents, parseCents, toCents } from "./money";

export async function balanceCents(userId) {
  const row = await one("SELECT COALESCE(SUM(amount_cents), 0)::bigint AS cents FROM ledger_entries WHERE user_id = $1", [userId]);
  return Number(row?.cents || 0);
}

export async function ledgerEntries(userId, limit = 50) {
  return query(
    `SELECT id, amount_cents, currency, kind, note, payment_id, created_by, created_at
     FROM ledger_entries WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
    [userId, limit],
  );
}

export async function addLedgerEntry({ userId, amountCents, kind, note, createdBy, paymentId = null }, tx) {
  const run = tx ? tx.query : (t, p) => query(t, p);
  await run(
    "INSERT INTO ledger_entries (user_id, amount_cents, currency, kind, note, payment_id, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [userId, amountCents, LEDGER_CURRENCY, kind, note || null, paymentId, createdBy],
  );
}

/**
 * Save payments (one per creator) and, for clients, hold the total against their balance, atomically.
 * Returns { ok, payments } or { ok: false, error } when the balance can't cover it.
 * items: [{ kind, campaignId, ccrId, creatorName, amountCents, currency, description, request }]
 */
export async function reservePayments(user, items, { holdBalance }) {
  if (!items.length || items.some((i) => !Number.isSafeInteger(i.amountCents) || i.amountCents <= 0 || (holdBalance && i.currency !== LEDGER_CURRENCY))) {
    throw new Error("Payments require positive integer cents and the correct ledger currency.");
  }
  const total = items.reduce((t, i) => t + i.amountCents, 0);
  if (!Number.isSafeInteger(total)) throw new Error("Payment total exceeds safe integer cents.");
  return transaction(async (tx) => {
    if (holdBalance) {
      // Serialise this client's payments so two tabs can't both spend the same balance.
      await tx.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [user.id]);
      const res = await tx.query("SELECT COALESCE(SUM(amount_cents), 0)::bigint AS cents FROM ledger_entries WHERE user_id = $1", [user.id]);
      const available = Number(res.rows[0].cents);
      if (available < total) return { ok: false, error: "insufficient", available };
    }
    const payments = [];
    for (const item of items) {
      const id = randomUUID();
      const key = `vga-${item.kind}-${id}`;
      await tx.query(
        `INSERT INTO payments (id, user_id, kind, campaign_id, ccr_id, creator_name, amount_cents, currency, description, idempotency_key, request)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [id, user.id, item.kind, item.campaignId, item.ccrId, item.creatorName || null, item.amountCents, item.currency, item.description || null, key, JSON.stringify(item.request)],
      );
      if (holdBalance) {
        await addLedgerEntry({ userId: user.id, amountCents: -item.amountCents, kind: "debit", note: `${item.kind === "quick_pay" ? "Quick pay" : "Payout"} to ${item.creatorName || "creator"}`, createdBy: `user:${user.id}`, paymentId: id }, tx);
      }
      payments.push({ ...item, id, idempotencyKey: key });
    }
    return { ok: true, payments };
  });
}

// Record Grade's answer. A failed payment releases its hold (once).
export async function settlePayment(payment, { status, gradeRef, invoiceId, error }) {
  if (!["paid", "failed", "unknown", "pending_approval"].includes(status)) throw new Error("Invalid payment status.");
  await transaction(async (tx) => {
    const res = await tx.query("UPDATE payments SET status = $2, grade_ref = COALESCE($3, grade_ref), invoice_id = COALESCE($4, invoice_id), error = $5, updated_at = now() WHERE id = $1 AND status IN ('sending', 'unknown', 'pending_approval') RETURNING user_id, amount_cents, creator_name", [payment.id, status, gradeRef || null, invoiceId || null, error || null]);
    const row = res.rows[0];
    if (!row || status !== "failed") return;
    const held = await tx.query("SELECT COALESCE(SUM(amount_cents), 0)::bigint AS cents FROM ledger_entries WHERE payment_id = $1", [payment.id]);
    if (Number(held.rows[0].cents) < 0) {
      await addLedgerEntry({ userId: row.user_id, amountCents: Number(row.amount_cents), kind: "release", note: `Released: payment to ${row.creator_name || "creator"} didn't go through`, createdBy: "system", paymentId: payment.id }, tx);
    }
  });
}

export async function paymentsFor(user, { limit = 50, campaignIds } = {}) {
  if (user.is_staff) {
    return query("SELECT p.*, u.name AS by_name FROM payments p JOIN users u ON u.id = p.user_id ORDER BY p.created_at DESC LIMIT $1", [limit]);
  }
  const rows = await query("SELECT p.*, u.name AS by_name FROM payments p JOIN users u ON u.id = p.user_id WHERE p.user_id = $1 ORDER BY p.created_at DESC LIMIT $2", [user.id, limit]);
  return campaignIds ? rows.filter((r) => campaignIds.includes(r.campaign_id)) : rows;
}

export async function getPayment(id) {
  return one("SELECT * FROM payments WHERE id = $1", [id]);
}

export async function topupRequests(userId) {
  return query("SELECT * FROM topup_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20", [userId]);
}

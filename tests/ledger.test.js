import { test } from "node:test";
import assert from "node:assert/strict";
import { freshDataDir } from "./helpers.js";

freshDataDir();
const { one, query } = await import("../lib/db.js");
const { MIGRATIONS } = await import("../lib/migrations.js");
const { addLedgerEntry, balanceCents, reservePayments, settlePayment } = await import("../lib/ledger.js");

async function makeClient(email) {
  return one("INSERT INTO users (email, password_hash, name, type, status) VALUES ($1, 'x', 'Test', 'client', 'active') RETURNING id", [email]);
}
const item = (cents, ccr = "CCR_1") => ({ kind: "quick_pay", campaignId: "camp_1", ccrId: ccr, creatorName: "Ada", amountCents: cents, currency: "USD", description: "Fee", request: { currency: "USD" } });

test("migrations are recorded and re-running is a no-op", async () => {
  const applied = await query("SELECT id FROM schema_migrations ORDER BY id");
  assert.deepEqual(applied.map((r) => r.id), MIGRATIONS.map((m) => m.id));
});

test("a client can't spend more than their balance", async () => {
  const user = await makeClient("a@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 10_000, kind: "credit", createdBy: "test" });
  const res = await reservePayments(user, [item(15_000)], { holdBalance: true });
  assert.equal(res.ok, false);
  assert.equal(res.error, "insufficient");
  assert.equal(await balanceCents(user.id), 10_000);
});

test("concurrent payments can't overspend the same balance", async () => {
  const user = await makeClient("b@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 10_000, kind: "credit", createdBy: "test" });
  const results = await Promise.all([reservePayments(user, [item(6_000)], { holdBalance: true }), reservePayments(user, [item(6_000)], { holdBalance: true })]);
  assert.equal(results.filter((r) => r.ok).length, 1);
  assert.equal(await balanceCents(user.id), 4_000);
});

test("a failed payment releases its hold exactly once", async () => {
  const user = await makeClient("c@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 5_000, kind: "credit", createdBy: "test" });
  const { payments } = await reservePayments(user, [item(2_000)], { holdBalance: true });
  assert.equal(await balanceCents(user.id), 3_000);
  await settlePayment(payments[0], { status: "failed", error: "declined" });
  await settlePayment(payments[0], { status: "failed", error: "declined again" });
  assert.equal(await balanceCents(user.id), 5_000);
});

test("a paid payment keeps its debit; staff payments don't touch balances", async () => {
  const user = await makeClient("d@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 5_000, kind: "credit", createdBy: "test" });
  const { payments } = await reservePayments(user, [item(1_500)], { holdBalance: true });
  await settlePayment(payments[0], { status: "paid", gradeRef: "pay_1" });
  assert.equal(await balanceCents(user.id), 3_500);
  const staff = await makeClient("staff@example.com");
  const res = await reservePayments(staff, [item(99_999)], { holdBalance: false });
  assert.equal(res.ok, true);
  assert.equal(await balanceCents(staff.id), 0);
});

test("every payment gets a unique idempotency key", async () => {
  const user = await makeClient("e@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 10_000, kind: "credit", createdBy: "test" });
  const { payments } = await reservePayments(user, [item(100, "CCR_A"), item(100, "CCR_B")], { holdBalance: true });
  assert.notEqual(payments[0].idempotencyKey, payments[1].idempotencyKey);
});

test("late failures cannot refund a paid payment", async () => {
  const user = await makeClient("late@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 5000, kind: "credit", createdBy: "test" });
  const { payments } = await reservePayments(user, [item(2000)], { holdBalance: true });
  await settlePayment(payments[0], { status: "paid", gradeRef: "paid-original" });
  await Promise.all([settlePayment(payments[0], { status: "failed" }), settlePayment(payments[0], { status: "unknown" })]);
  assert.equal(await balanceCents(user.id), 3000);
  const row = await one("SELECT status, grade_ref FROM payments WHERE id = $1", [payments[0].id]);
  assert.equal(row.status, "paid");
  assert.equal(row.grade_ref, "paid-original");
});

test("a released payment cannot later be marked paid without a debit", async () => {
  const user = await makeClient("released@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 5000, kind: "credit", createdBy: "test" });
  const { payments } = await reservePayments(user, [item(2000)], { holdBalance: true });
  await settlePayment(payments[0], { status: "failed" });
  await settlePayment(payments[0], { status: "paid" });
  assert.equal((await one("SELECT status FROM payments WHERE id = $1", [payments[0].id])).status, "failed");
  assert.equal(await balanceCents(user.id), 5000);
});

test("invalid amounts and foreign currencies cannot credit a client through a payment", async () => {
  const user = await makeClient("invalid@example.com");
  for (const amount of [-100, 0, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    await assert.rejects(reservePayments(user, [item(amount)], { holdBalance: true }));
  }
  await assert.rejects(reservePayments(user, [{ ...item(100), currency: "EUR" }], { holdBalance: true }));
  assert.equal(await balanceCents(user.id), 0);
});

test("reconciliation lookup errors do not release an existing payment hold", async () => {
  const user = await makeClient("reconcile@example.com");
  await addLedgerEntry({ userId: user.id, amountCents: 5000, kind: "credit", createdBy: "test" });
  const { payments } = await reservePayments(user, [item(2000)], { holdBalance: true });
  await settlePayment(payments[0], { status: "pending_approval", gradeRef: "approval-1" });
  const payment = await one("SELECT * FROM payments WHERE id = $1", [payments[0].id]);
  process.env.GRADE_BASE_URL = "https://grade.example";
  process.env.GRADE_APP_ID = "test";
  process.env.GRADE_API_KEY = "test";
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ message: "Expired key" }, { status: 401 });
    const { reconcilePayment } = await import("../lib/reconcile.js");
    assert.equal((await reconcilePayment(payment)).ok, false);
    assert.equal(await balanceCents(user.id), 3000);
    assert.equal((await one("SELECT status FROM payments WHERE id = $1", [payment.id])).status, "pending_approval");
  } finally { globalThis.fetch = original; }
});

test("unconfirmed or expired idempotency retention prevents payment replay", async () => {
 const { reconcilePayment } = await import("../lib/reconcile.js");
 const original = globalThis.fetch;
 let calls=0;
 globalThis.fetch=async () => { calls++; throw new Error("must not send"); };
 try {
  delete process.env.GRADE_IDEMPOTENCY_TTL_SECONDS;
  const payment={status:"unknown",kind:"quick_pay",created_at:new Date(),request:{}};
  assert.equal((await reconcilePayment(payment)).ok,false);
  process.env.GRADE_IDEMPOTENCY_TTL_SECONDS="3600";
  assert.equal((await reconcilePayment({...payment,created_at:new Date(Date.now()-3600_000)})).ok,false);
  assert.equal(calls,0);
 } finally { globalThis.fetch=original; delete process.env.GRADE_IDEMPOTENCY_TTL_SECONDS; }
});

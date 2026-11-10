import { test } from "node:test";
import assert from "node:assert/strict";
import { freshDataDir } from "./helpers.js";

freshDataDir();
const { one, query } = await import("../lib/db.js");
const { addLedgerEntry, balanceCents, reservePayments, settlePayment } = await import("../lib/ledger.js");

async function makeClient(email) {
  return one("INSERT INTO users (email, password_hash, name, type, status) VALUES ($1, 'x', 'Test', 'client', 'active') RETURNING id", [email]);
}
const item = (cents, ccr = "CCR_1") => ({ kind: "quick_pay", campaignId: "camp_1", ccrId: ccr, creatorName: "Ada", amountCents: cents, currency: "USD", description: "Fee", request: { currency: "USD" } });

test("migrations are recorded and re-running is a no-op", async () => {
  const applied = await query("SELECT id FROM schema_migrations ORDER BY id");
  assert.deepEqual(applied.map((r) => r.id), [1, 2, 3]);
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

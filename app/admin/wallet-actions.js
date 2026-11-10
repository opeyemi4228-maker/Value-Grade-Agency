"use server";

// Client balances: credit a paid top-up, decline a request, or adjust a balance by hand.
// Every change is a ledger entry (never an edit), so the history stays auditable.
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { recordActivity } from "@/lib/admin/store";
import { one, transaction } from "@/lib/db";
import { addLedgerEntry, parseCents } from "@/lib/ledger";
import { clean } from "@/lib/forms";
import { money } from "@/lib/portal";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function decideTopUp(_prev, form) {
  await requireAdmin();
  const id = String(form.get("id") || "");
  const decision = form.get("decision") === "credit" ? "credited" : "declined";
  if (!UUID.test(id)) return { error: "Unknown request." };
  const result = await transaction(async (tx) => {
    const res = await tx.query("UPDATE topup_requests SET status = $2, decided_at = now() WHERE id = $1 AND status = 'pending' RETURNING user_id, amount_cents", [id, decision]);
    const row = res.rows[0];
    if (!row) return null;
    if (decision === "credited") {
      await addLedgerEntry({ userId: row.user_id, amountCents: Number(row.amount_cents), kind: "credit", note: "Top-up received", createdBy: "admin" }, tx);
    }
    return row;
  });
  if (!result) return { error: "This request was already handled." };
  const who = await one("SELECT name FROM users WHERE id = $1", [result.user_id]);
  await recordActivity("payment", `${decision === "credited" ? "Credited" : "Declined"} ${money(Number(result.amount_cents) / 100, "USD")} top-up for ${who?.name || "client"}`).catch(() => {});
  revalidatePath("/admin/wallets");
  return { ok: true, message: decision === "credited" ? "Balance credited." : "Request declined." };
}

export async function adjustBalance(_prev, form) {
  await requireAdmin();
  const userId = String(form.get("userId") || "");
  const cents = parseCents(form.get("amount"), { allowNegative: true });
  const amount = cents / 100;
  const note = clean(form.get("note"), 300);
  if (!UUID.test(userId)) return { error: "Choose a client." };
  if (cents === null || cents === 0 || Math.abs(cents) > 1_000_000_000) return { error: "Enter a non-zero amount with up to two decimals. Use a minus sign to deduct." };
  if (note.length < 3) return { error: "Add a short note (e.g. invoice number) so the client sees why." };
  const user = await one("SELECT id, name FROM users WHERE id = $1 AND type = 'client'", [userId]);
  if (!user) return { error: "Client not found." };
  await addLedgerEntry({ userId, amountCents: cents, kind: amount > 0 ? "credit" : "adjustment", note, createdBy: "admin" });
  await recordActivity("payment", `Balance ${amount > 0 ? "credit" : "deduction"} of ${money(Math.abs(amount), "USD")} for ${user.name}: ${note}`).catch(() => {});
  revalidatePath("/admin/wallets");
  return { ok: true, message: `${amount > 0 ? "Credited" : "Deducted"} ${money(Math.abs(amount), "USD")}.` };
}

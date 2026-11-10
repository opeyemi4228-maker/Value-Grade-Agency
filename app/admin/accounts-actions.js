"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { recordActivity } from "@/lib/admin/store";
import { one, query, transaction } from "@/lib/db";
import { destroyAllSessions } from "@/lib/auth/session";
import { sendUserEmail } from "@/lib/email";
import { clean, isEmail } from "@/lib/forms";
import { site } from "@/lib/site";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES = ["pending", "active", "disabled"];

// Tell the person their portal is ready the first time VGA switches them to active.
function sendActivatedEmail(user) {
  const client = user.type === "client";
  return sendUserEmail({
    to: user.email,
    name: user.name,
    subject: "Your Value Grade Agency portal is ready",
    lead: client
      ? "Your account is now linked to your campaigns. You can log in to see live performance, approve creator payouts and download invoices."
      : "Your account is now linked to your creator record. You can log in to see your payouts, download receipts and complete verification.",
    button: "Open your dashboard",
    url: `${site.url}/dashboard`,
  });
}

// Link a client to Grade campaigns, or a creator to a Grade email, and set the account status.
export async function saveAccount(_prev, form) {
  await requireAdmin();
  const id = String(form.get("id") || "");
  if (!UUID.test(id)) return { error: "Unknown account." };
  const status = STATUSES.includes(form.get("status")) ? form.get("status") : "pending";

  const before = await one("SELECT email, name, type, status, email_verified_at, can_edit, can_pay, is_staff FROM users WHERE id = $1", [id]);
  if (!before) return { error: "This account no longer exists." };
  // Trust the stored type, not the form, so a tampered field can't mix up client and creator data.
  const type = before.type;

  if (type === "client") {
    const ids = form.getAll("campaigns").map((v) => clean(v, 100)).filter((v) => /^[\w-]{1,100}$/.test(v));
    const extra = clean(form.get("extraCampaigns"), 2000).split(/[\s,]+/).filter((v) => /^[\w-]{1,100}$/.test(v));
    const all = [...new Set([...ids, ...extra])];
    const canEdit = form.get("canEdit") === "on";
    const canPay = form.get("canPay") === "on";
    const isStaff = form.get("isStaff") === "on";
    if (status === "active" && all.length === 0 && !canEdit && !isStaff) {
      return { error: "Link at least one campaign (or allow them to create campaigns) before activating a client, or they'll see an empty portal." };
    }
    await transaction(async (tx) => {
      await tx.query("UPDATE users SET status = $2, can_edit = $3, can_pay = $4, is_staff = $5, updated_at = now() WHERE id = $1", [id, status, canEdit, canPay, isStaff]);
      await tx.query("DELETE FROM client_campaigns WHERE user_id = $1", [id]);
      for (const c of all) await tx.query("INSERT INTO client_campaigns (user_id, campaign_id) VALUES ($1, $2)", [id, c]);
    });
  } else {
    const gradeEmail = clean(form.get("gradeEmail"), 254).toLowerCase();
    if (gradeEmail && !isEmail(gradeEmail)) return { error: "Enter a valid Grade email, or leave it blank to use their login email." };
    await query("UPDATE users SET status = $2, grade_email = $3, updated_at = now() WHERE id = $1", [id, status, gradeEmail || null]);
  }
  if (status === "disabled") await destroyAllSessions(id);

  if (type === "client") {
    const changes = [["can_edit", "canEdit", "edit"], ["can_pay", "canPay", "payments"], ["is_staff", "isStaff", "VGA staff"]]
      .filter(([col, field]) => Boolean(before[col]) !== (form.get(field) === "on"))
      .map(([, field, label]) => `${label} ${form.get(field) === "on" ? "on" : "off"}`);
    if (changes.length) await recordActivity("account", `${before.name}: ${changes.join(", ")}`).catch(() => {});
  }

  let message = "Saved.";
  if (before.status !== status) {
    await recordActivity("account", `${before.name} (${type}): ${before.status} → ${status}`).catch(() => {});
    if (status === "active" && before.status === "pending") {
      const sent = await sendActivatedEmail(before);
      message = sent ? `Saved. ${before.name} has been emailed that their portal is ready.` : "Saved, but the notification email couldn't be sent.";
      if (!before.email_verified_at) message += " They still need to confirm their email before they can see data.";
    }
  }
  revalidatePath("/admin/accounts");
  return { ok: true, message };
}

export async function deleteAccount(_prev, form) {
  await requireAdmin();
  const id = String(form.get("id") || "");
  if (!UUID.test(id)) return { error: "Unknown account." };
  const gone = await one("DELETE FROM users WHERE id = $1 RETURNING name, email", [id]);
  if (gone) await recordActivity("delete", `Deleted portal account ${gone.email}`).catch(() => {});
  revalidatePath("/admin/accounts");
  return { ok: true };
}

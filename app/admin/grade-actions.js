"use server";

// Admin-only Grade tools: KYC invites, content review and the email delivery test.
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { recordActivity } from "@/lib/admin/store";
import * as grade from "@/lib/grade/client";
import { clean, isEmail, rateLimited } from "@/lib/forms";
import { deliverNow } from "@/lib/outbox";
import { userEmailHtml } from "@/lib/email";
import { site } from "@/lib/site";

const ID = /^[\w-]{1,100}$/;
const gradeMessage = (err, fallback) => (err?.message && err.status && err.status < 500 ? String(err.message).slice(0, 200) : fallback);

// ---- KYC ----------------------------------------------------------------------------

export async function adminKycInvite(_prev, form) {
  await requireAdmin();
  const email = clean(form.get("email"), 254).toLowerCase();
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  if (form.get("confirm") !== "on") return { error: "Tick the box to confirm. A new person uses one of Grade's lifetime invites." };
  if (await rateLimited("admin-kyc-invite", 20, 60 * 60_000)) return { error: "Too many invites in the last hour. Please wait." };
  try {
    const conn = await grade.kycInvite(email);
    await recordActivity("account", `KYC invite sent to ${email}`).catch(() => {});
    revalidatePath("/admin/grade/kyc");
    return { ok: true, message: conn?.kycStatus === "complete" ? `${email} is already verified.` : `Invite sent to ${email}.` };
  } catch (err) {
    if (err.code === "KYC_ALREADY_COMPLETE") return { ok: true, message: `${email} is already verified.` };
    if (err.code === "KYC_INVITE_COOLDOWN") return { error: "An invite went to this person recently. Try again a little later." };
    if (err.code === "KYC_INVITE_ALLOWANCE_EXCEEDED") return { error: "VGA has used all of Grade's lifetime invites. Ask Grade support to raise the allowance." };
    console.error("[admin] kycInvite", err);
    return { error: gradeMessage(err, "Grade couldn't send the invite. Please try again.") };
  }
}

export async function adminKycManage(_prev, form) {
  await requireAdmin();
  const connectionId = clean(form.get("connectionId"), 100);
  const op = form.get("op") === "remove" ? "remove" : "cancel";
  if (!ID.test(connectionId)) return { error: "Unknown recipient." };
  try {
    if (op === "remove") await grade.kycRemove(connectionId);
    else await grade.kycCancel(connectionId);
  } catch (err) {
    if (err.code === "KYC_INVITE_NOT_CANCELABLE") return { error: "This invite can't be cancelled any more (it was accepted or has expired)." };
    console.error("[admin] kyc", op, err);
    return { error: gradeMessage(err, "Grade couldn't do that right now.") };
  }
  await recordActivity("account", `KYC ${op === "remove" ? "recipient removed" : "invite cancelled"} (${connectionId})`).catch(() => {});
  revalidatePath("/admin/grade/kyc");
  return { ok: true, message: op === "remove" ? "Recipient removed." : "Invite cancelled." };
}

// ---- Content review ---------------------------------------------------------------------

export async function adminReviewPost(_prev, form) {
  await requireAdmin();
  const id = clean(form.get("id"), 100);
  const status = clean(form.get("status"), 20);
  if (!ID.test(id) || !grade.REVIEW_STATUSES.includes(status)) return { error: "Unknown post." };
  try {
    await grade.setReviewStatus(id, status);
  } catch (err) {
    if (err.status === 409) return { error: "This campaign is completed, so its posts can't be reviewed." };
    console.error("[admin] review", err);
    return { error: gradeMessage(err, "Grade couldn't save that right now.") };
  }
  revalidatePath("/admin/grade/content");
  return { ok: true, status, message: status === "APPROVED" ? "Approved." : status === "REJECTED" ? "Rejected." : "Marked unreviewed." };
}

// ---- Email delivery test -------------------------------------------------------------------

export async function adminTestEmail() {
  await requireAdmin();
  const { RESEND_API_KEY: key, FORMS_FROM_EMAIL: from, FORMS_TO_EMAIL: to } = process.env;
  if (!key || !from || !to) return { error: "Set RESEND_API_KEY, FORMS_FROM_EMAIL and FORMS_TO_EMAIL first." };
  if (await rateLimited("admin-test-email", 5, 10 * 60_000)) return { error: "Too many test emails. Please wait a few minutes." };
  const result = await deliverNow({
    from,
    to: [to],
    subject: "VGA email test",
    html: userEmailHtml({ name: "VGA team", lead: "This is a test from the VGA admin. If you can read it, portal emails are being delivered.", button: "Open the admin", url: `${site.url}/admin`, note: "Sent from Grade → Notifications." }),
    text: "This is a test from the VGA admin. If you can read it, portal emails are being delivered.",
  });
  if (result.ok) return { ok: true, message: `Sent to ${to}. Check that inbox (and spam).` };
  const domain = /domain is not verified/i.test(result.error || "");
  return { error: domain ? `Resend refused it: the sending domain isn't verified. Verify it at resend.com/domains. (${result.error})` : `Not sent: ${result.error}` };
}

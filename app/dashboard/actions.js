"use server";

import { revalidatePath } from "next/cache";
import { canSeeData, requireUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";
import { clientDispute, creatorEmail, normaliseApproval, ownsCampaign } from "@/lib/portal";
import { clean, rateLimited } from "@/lib/forms";

// Deciding releases money from VGA's wallet, so view-only client accounts can't do it.
const canDecide = (user) => Boolean(user.can_edit || user.can_pay || user.is_staff);
const NO_DECIDE = "Your account can view approvals but not decide them. Ask your VGA lead for edit or payment access.";

// Approve or reject one payout request. Approving can execute a real payout, so ownership is
// re-checked against Grade's own record of the approval before anything is sent.
export async function decidePayout(_prev, form) {
  const user = await requireUser();
  if (user.type !== "client" || !canSeeData(user)) return { error: "You don't have access to approvals." };
  if (!canDecide(user)) return { error: NO_DECIDE };
  if (await rateLimited(`decide:${user.id}`, 60, 10 * 60_000)) return { error: "Too many actions. Please wait a moment." };

  const id = clean(form.get("approvalId"), 100);
  // Goes into a Grade API path: reject anything that isn't a plain id (e.g. "..").
  if (!/^[\w-]{1,100}$/.test(id)) return { error: "Approval not found." };
  const decision = form.get("decision") === "approve" ? "approve" : "reject";
  const note = clean(form.get("note"), 500);

  try {
    const raw = await grade.getApproval(id);
    const approval = raw && normaliseApproval(raw);
    if (!approval || !ownsCampaign(user, approval.campaignId)) return { error: "Approval not found." };
    if (approval.status !== "PENDING") return { error: "This payout has already been decided." };
    await grade.decideApproval(id, decision, { note: note || `${decision === "approve" ? "Approved" : "Rejected"} by ${user.name}` });
  } catch (err) {
    if (err.status === 409) return { error: "This payout has already been decided." };
    console.error("[portal] decidePayout", err);
    return { error: "Grade couldn't process that right now. Please try again." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: decision === "approve" ? "Payout approved." : "Payout rejected." };
}

// Approve or reject every selected pending payout in one go. Each one is ownership-checked and
// decided individually (the same path as a single decision), so one failure never hides another.
const BULK_MAX = 50;
export async function decidePayoutsBulk(_prev, form) {
  const user = await requireUser();
  if (user.type !== "client" || !canSeeData(user)) return { error: "You don't have access to approvals." };
  if (!canDecide(user)) return { error: NO_DECIDE };
  const decision = form.get("decision") === "approve" ? "approve" : "reject";
  const ids = [...new Set(form.getAll("approvalId").map((v) => clean(v, 100)).filter((v) => /^[\w-]{1,100}$/.test(v)))];
  if (!ids.length) return { error: "Select at least one payout." };
  if (ids.length > BULK_MAX) return { error: `Select up to ${BULK_MAX} payouts at a time.` };
  if (await rateLimited(`decide:${user.id}`, 60, 10 * 60_000)) return { error: "Too many actions. Please wait a moment." };
  const note = clean(form.get("note"), 500) || `${decision === "approve" ? "Approved" : "Rejected"} by ${user.name}`;

  let done = 0;
  const failed = [];
  for (const id of ids) {
    try {
      const raw = await grade.getApproval(id);
      const approval = raw && normaliseApproval(raw);
      if (!approval || !ownsCampaign(user, approval.campaignId)) { failed.push(id); continue; }
      if (approval.status !== "PENDING") continue; // already decided elsewhere: nothing to do
      await grade.decideApproval(id, decision, { note });
      done++;
    } catch (err) {
      if (err.status === 409) continue;
      console.error("[portal] decidePayoutsBulk", id, err);
      failed.push(id);
    }
  }
  revalidatePath("/dashboard", "layout");
  const verb = decision === "approve" ? "approved" : "rejected";
  if (failed.length && !done) return { error: `None of the selected payouts could be ${verb}. Please try again.` };
  if (failed.length) return { ok: true, message: `${done} payout${done === 1 ? "" : "s"} ${verb}. ${failed.length} couldn't be processed: try those again.` };
  return { ok: true, message: done ? `${done} payout${done === 1 ? "" : "s"} ${verb}.` : "These payouts were already decided." };
}

// ---- Payout disputes ----------------------------------------------------------------
// Any linked client can reply on their own campaigns; closing a dispute needs edit or payment
// rights (or VGA staff), since it's a decision on VGA's behalf.

async function disputeUser(disputeId, { close = false } = {}) {
  const user = await requireUser();
  if (user.type !== "client" || !canSeeData(user)) return { error: "You don't have access to disputes." };
  if (close && !(user.can_edit || user.can_pay || user.is_staff)) return { error: "Your account can reply to disputes but not close them. Ask your VGA lead." };
  const dispute = await clientDispute(user, disputeId).catch(() => null);
  if (!dispute) return { error: "Dispute not found." };
  if (dispute.status !== "open") return { error: "This dispute is closed." };
  if (await rateLimited(`dispute:${user.id}`, 30, 10 * 60_000)) return { error: "Too many messages. Please wait a moment." };
  return { user, dispute };
}

const disputeError = (err) => {
  if (err.code === "DISPUTE_CLOSED") return "This dispute was closed in the meantime.";
  if (err.code === "DISPUTE_UNAVAILABLE" || err.status >= 500) return "Grade couldn't save that right now. Please try again.";
  return err.status && err.status < 500 && err.message ? String(err.message).slice(0, 200) : "Grade couldn't save that. Please try again.";
};

export async function replyDispute(_prev, form) {
  const disputeId = clean(form.get("disputeId"), 100);
  const body = clean(form.get("body"), 5000, { multiline: true });
  if (body.length < 2) return { error: "Write a message first." };
  const { error } = await disputeUser(disputeId);
  if (error) return { error };
  try {
    await grade.replyToDispute(disputeId, body);
  } catch (err) {
    console.error("[portal] replyDispute", err);
    return { error: disputeError(err) };
  }
  revalidatePath(`/dashboard/disputes/${encodeURIComponent(disputeId)}`);
  return { ok: true, message: "Reply sent. The creator has been emailed." };
}

export async function closeDispute(_prev, form) {
  const disputeId = clean(form.get("disputeId"), 100);
  const outcome = form.get("outcome") === "rejected" ? "rejected" : "resolved";
  const message = clean(form.get("message"), 5000, { multiline: true });
  if (outcome === "rejected" && message.length < 2) return { error: "Explain to the creator why you're rejecting the dispute." };
  const { error } = await disputeUser(disputeId, { close: true });
  if (error) return { error };
  try {
    await grade.resolveDispute(disputeId, outcome, message || undefined);
  } catch (err) {
    console.error("[portal] closeDispute", err);
    return { error: disputeError(err) };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: outcome === "resolved" ? "Dispute resolved. The creator has been emailed." : "Dispute rejected. The creator has been emailed." };
}

export async function startVerification() {
  const user = await requireUser();
  if (user.type !== "creator" || !canSeeData(user)) return { error: "Verification opens once your account is linked." };
  if (await rateLimited(`kyc:${user.id}`, 3, 60 * 60_000)) return { error: "Please wait before requesting another invite." };
  try {
    const conn = await grade.kycInvite(creatorEmail(user));
    revalidatePath("/dashboard/verification");
    return conn?.kycStatus === "complete"
      ? { ok: true, message: "You're already verified." }
      : { ok: true, message: `Check ${creatorEmail(user)} for an email from Grade with your secure verification link.` };
  } catch (err) {
    // Grade's documented KYC invite errors.
    if (err.code === "KYC_ALREADY_COMPLETE") {
      revalidatePath("/dashboard/verification");
      return { ok: true, message: "You're already verified." };
    }
    if (err.code === "KYC_INVITE_COOLDOWN") return { error: "An invite was sent recently. Check your inbox, or try again a little later." };
    if (err.code === "KYC_INVITE_ALLOWANCE_EXCEEDED") {
      // VGA's Grade account has used its lifetime allowance of new KYC invites: only Grade can raise it.
      console.error("[portal] Grade KYC invite allowance exhausted: ask Grade to raise it.");
      return { error: "We can't send verification invites right now. VGA has been notified; please contact VGA." };
    }
    console.error("[portal] kycInvite", err);
    return { error: "We couldn't send the invite. Please try again or contact VGA." };
  }
}

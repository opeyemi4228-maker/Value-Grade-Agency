"use server";

// Workspace actions: campaign management, tracking and payments.
// Every action re-checks the signed-in user, their permission (can_edit / can_pay, set by VGA)
// and that the campaign belongs to them. Money actions are rate-limited and recorded in the
// payments table before Grade is called (see lib/ledger.js).
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canSeeData, requireUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";
import { ownsCampaign, money } from "@/lib/portal";
import { clean, isEmail, rateLimited, sendMail } from "@/lib/forms";
import { query } from "@/lib/db";
import { LEDGER_CURRENCY, balanceCents, fromCents, getPayment, parseCents, reservePayments, settlePayment, toCents } from "@/lib/ledger";
import { recordActivity } from "@/lib/admin/store";
import { reconcilePayment } from "@/lib/reconcile";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[\w-]{1,100}$/;

async function workspaceUser(permission) {
  const user = await requireUser();
  if (user.type !== "client" || !canSeeData(user)) return { error: "Your account isn't linked to any campaigns yet." };
  if (permission === "edit" && !user.can_edit) return { error: "Your account can view campaigns but not change them. Ask your VGA lead for edit access." };
  if (permission === "pay" && !user.can_pay) return { error: "Your account can't send payments. Ask your VGA lead to enable payments." };
  return { user };
}

function owned(user, campaignId) {
  return ID.test(campaignId || "") && ownsCampaign(user, campaignId);
}

// Grade's messages are written for API users; show them, trimmed, rather than a vague failure.
const gradeMessage = (err, fallback) => (err?.message && err.status && err.status < 500 ? String(err.message).slice(0, 200) : fallback);

// ---- Campaigns ---------------------------------------------------------------------

export async function createCampaignAction(_prev, form) {
  const { user, error } = await workspaceUser("edit");
  if (error) return { error };
  if (await rateLimited(`campaign-create:${user.id}`, 20, 60 * 60_000)) return { error: "Too many new campaigns. Please wait a little." };

  const campaignName = clean(form.get("name"), 120);
  const startDate = clean(form.get("startDate"), 10);
  const endDate = clean(form.get("endDate"), 10);
  const campaignDescription = clean(form.get("description"), 1000, { multiline: true });
  const errors = {};
  if (campaignName.length < 3) errors.name = "Give the campaign a name (3+ characters).";
  if (!DATE.test(startDate)) errors.startDate = "Choose a start date.";
  if (endDate && (!DATE.test(endDate) || endDate < startDate)) errors.endDate = "The end date must be after the start date.";
  if (Object.keys(errors).length) return { error: "Please check the highlighted fields.", errors };

  let campaignId;
  try {
    ({ campaignId } = await grade.createCampaign({ campaignName, startDate, endDate, campaignDescription }));
  } catch (err) {
    console.error("[workspace] createCampaign", err);
    return { error: gradeMessage(err, "Grade couldn't create the campaign right now. Please try again.") };
  }
  // Clients get the new campaign linked to their account straight away. Staff already see all.
  if (!user.is_staff) await query("INSERT INTO client_campaigns (user_id, campaign_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [user.id, campaignId]);
  await recordActivity("account", `${user.name} created campaign "${campaignName}"`).catch(() => {});
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/campaigns/${encodeURIComponent(campaignId)}?created=1`);
}

export async function campaignLifecycleAction(_prev, form) {
  const { user, error } = await workspaceUser("edit");
  if (error) return { error };
  const campaignId = clean(form.get("campaignId"), 100);
  const action = form.get("action") === "complete" ? "complete" : "reopen";
  if (!owned(user, campaignId)) return { error: "Campaign not found." };
  try {
    await grade.setCampaignLifecycle(campaignId, action);
  } catch (err) {
    console.error("[workspace] lifecycle", err);
    return { error: gradeMessage(err, "Grade couldn't update the campaign. Please try again.") };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: action === "complete" ? "Campaign marked complete. It's now read-only." : "Campaign reopened." };
}

export async function addCreatorsAction(_prev, form) {
  const { user, error } = await workspaceUser("edit");
  if (error) return { error };
  const campaignId = clean(form.get("campaignId"), 100);
  if (!owned(user, campaignId)) return { error: "Campaign not found." };
  const emails = [...new Set(clean(form.get("emails"), 6000, { multiline: true }).toLowerCase().split(/[\s,;]+/).filter(Boolean))];
  const bad = emails.filter((e) => !isEmail(e));
  if (!emails.length) return { error: "Add at least one creator email." };
  if (bad.length) return { error: `These don't look like email addresses: ${bad.slice(0, 3).join(", ")}${bad.length > 3 ? "…" : ""}` };
  if (emails.length > 100) return { error: "Add up to 100 creators at a time." };
  try {
    const results = await grade.addCampaignCreators(campaignId, emails);
    revalidatePath(`/dashboard/campaigns/${encodeURIComponent(campaignId)}`);
    revalidatePath("/dashboard/creators");
    const failed = results.filter((r) => r && r.added === false).length;
    return { ok: true, message: `${emails.length - failed} creator${emails.length - failed === 1 ? "" : "s"} added.${failed ? ` ${failed} couldn't be added.` : ""} Creators don't need a Grade account to be tracked.` };
  } catch (err) {
    console.error("[workspace] addCreators", err);
    return { error: gradeMessage(err, "Grade couldn't add the creators. Please try again.") };
  }
}

// ---- Tracking ----------------------------------------------------------------------

const SOCIAL = /^https:\/\/([\w-]+\.)*(tiktok\.com|instagram\.com|youtube\.com|youtu\.be|x\.com|twitter\.com|facebook\.com)\//i;

export async function trackMediaAction(_prev, form) {
  const { user, error } = await workspaceUser("edit");
  if (error) return { error };
  const campaignId = clean(form.get("campaignId"), 100);
  const email = clean(form.get("email"), 254).toLowerCase();
  const mediaUrl = clean(form.get("url"), 500);
  const window = Number(form.get("window") || 0);
  const unit = form.get("unit") === "MONTHS" ? "MONTHS" : "DAYS";
  const startDate = clean(form.get("startDate"), 10);
  const errors = {};
  if (!owned(user, campaignId)) errors.campaignId = "Choose one of your campaigns.";
  if (!isEmail(email)) errors.email = "Enter the creator's email.";
  if (!SOCIAL.test(mediaUrl)) errors.url = "Paste a TikTok, Instagram, YouTube, X or Facebook link starting with https://";
  if (window && (!Number.isInteger(window) || window < 1 || window > (unit === "DAYS" ? 365 : 24))) errors.window = "Choose a tracking window.";
  if (startDate && !DATE.test(startDate)) errors.startDate = "Choose a valid date.";
  if (Object.keys(errors).length) return { error: "Please check the highlighted fields.", errors };
  if (await rateLimited(`track:${user.id}`, 120, 60 * 60_000)) return { error: "Too many tracking requests. Please wait a little." };

  try {
    await grade.trackMedia(campaignId, { email, mediaUrl, startDate: startDate ? new Date(`${startDate}T00:00:00Z`).toISOString() : undefined, trackForValue: window || undefined, trackForUnit: window ? unit : undefined });
  } catch (err) {
    console.error("[workspace] trackMedia", err);
    return { error: gradeMessage(err, "Grade couldn't start tracking that link. Please try again.") };
  }
  revalidatePath("/dashboard/tracking");
  revalidatePath(`/dashboard/campaigns/${encodeURIComponent(campaignId)}`);
  return { ok: true, message: "Tracking started. Grade will collect the first numbers shortly." };
}

// ---- Payments ----------------------------------------------------------------------

async function findCreator(campaignId, ccrId) {
  const { creators } = await grade.listCampaignCreators(campaignId);
  return creators.find((c) => c.campaignCreatorRecordId === ccrId) || null;
}

const WALLET_LOW = "VGA's payment wallet can't cover this right now. Your VGA lead has been alerted; please try again later.";

// VGA's shared Grade wallet must also cover the payment. When it can't, the admin activity feed
// gets an alert so VGA tops it up. If Grade can't answer, Grade's own balance check still applies at payment.
async function agencyWalletCovers(user, amount, currency) {
  const covers = await grade.walletCovers(amount, currency).catch(() => true);
  if (!covers) await recordActivity("payment", `Agency wallet too low: ${user.name} tried to pay ${money(amount, currency)}. Top up Grade.`).catch(() => {});
  return covers;
}

function insufficient(available, needed) {
  return `Your VGA balance is ${money(fromCents(available), LEDGER_CURRENCY, { exact: true })}, which doesn't cover ${money(fromCents(needed), LEDGER_CURRENCY, { exact: true })}. Request a top-up from the Wallet page.`;
}

export async function quickPayAction(_prev, form) {
  const { user, error } = await workspaceUser("pay");
  if (error) return { error };
  if (await rateLimited(`pay:${user.id}`, 30, 10 * 60_000)) return { error: "Too many payments in a short time. Please wait a moment." };

  const campaignId = clean(form.get("campaignId"), 100);
  const ccrId = clean(form.get("ccrId"), 100);
  // Clients' balances are kept in USD; staff may pay in any currency Grade supports.
  const currency = user.is_staff && grade.PAY_CURRENCIES.includes(form.get("currency")) ? form.get("currency") : LEDGER_CURRENCY;
  const descriptions = form.getAll("description").map((d) => clean(d, 255));
  const amounts = form.getAll("amount").map((a) => String(a).trim());
  const parsed = amounts.map((a, i) => ({ description: descriptions[i] || "Direct payout", cents: a === "" ? undefined : parseCents(a) })).filter((l) => l.cents !== undefined);
  const lineItems = parsed.map((l) => ({ description: l.description, amount: l.cents / 100 }));
  const confirmHigh = form.get("confirmHigh") === "on";
  const requireApproval = user.is_staff && form.get("requireApproval") === "on";

  if (!owned(user, campaignId)) return { error: "Choose one of your campaigns." };
  if (!ID.test(ccrId)) return { error: "Choose a creator." };
  if (!lineItems.length) return { error: "Add at least one amount." };
  if (lineItems.length > 20) return { error: "Use up to 20 line items." };
  if (parsed.some((l) => l.cents === null || l.cents <= 0)) {
    return { error: "Amounts must be positive with at most two decimal places." };
  }
  const totalCents = parsed.reduce((t, l) => t + l.cents, 0);
  if (totalCents > 10_000_000) return { error: "That's above the portal limit for a single payment. Contact your VGA lead." };

  let creator;
  try {
    creator = await findCreator(campaignId, ccrId);
  } catch (err) {
    console.error("[workspace] quickPay creator lookup", err);
    return { error: "Couldn't reach Grade to check the creator. Please try again." };
  }
  if (!creator) return { error: "That creator isn't on this campaign." };

  if (!user.is_staff) {
    const available = await balanceCents(user.id);
    if (available < totalCents) return { error: insufficient(available, totalCents) };
  }
  if (!(await agencyWalletCovers(user, fromCents(totalCents), currency))) return { error: WALLET_LOW };

  const body = { currency, lineItems };
  if (requireApproval) body.requireApproval = true;
  if (confirmHigh) body.confirmHighValuePayout = true;

  const reserved = await reservePayments(
    user,
    [{ kind: "quick_pay", campaignId, ccrId, creatorName: creator.creatorName || creator.creatorEmail, amountCents: totalCents, currency, description: lineItems.map((l) => l.description).join("; "), request: body }],
    { holdBalance: !user.is_staff },
  );
  if (!reserved.ok) return { error: insufficient(reserved.available, totalCents) };
  const [payment] = reserved.payments;

  try {
    const res = await grade.quickPay(ccrId, body, payment.idempotencyKey);
    if (res.approvalId) {
      await settlePayment(payment, { status: "pending_approval", gradeRef: res.approvalId, invoiceId: res.invoiceId });
      revalidatePath("/dashboard", "layout");
      return { ok: true, message: `${money(fromCents(totalCents), currency)} to ${payment.creatorName} is waiting for approval. Approve it under Payments → Approvals.` };
    }
    await settlePayment(payment, { status: "paid", gradeRef: res.payoutId, invoiceId: res.invoiceId });
    await recordActivity("payment", `${user.name} paid ${money(fromCents(totalCents), currency)} to ${payment.creatorName} (quick pay)`).catch(() => {});
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: `Sent ${money(fromCents(totalCents), currency, { exact: true })} to ${payment.creatorName}.` };
  } catch (err) {
    if (err.code === "THRESHOLD_CONFIRMATION_REQUIRED") {
      await settlePayment(payment, { status: "failed", error: "High-value confirmation required" });
      return { error: "This is above VGA's high-value threshold. Tick “Confirm high-value payment” and send again.", needsConfirm: true };
    }
    // A timeout or 5xx may still have gone through: keep the hold and let the user re-check it.
    const definitive = err.status >= 400 && err.status < 500 && ![408, 409, 429].includes(err.status);
    await settlePayment(payment, { status: definitive ? "failed" : "unknown", error: String(err.message).slice(0, 300) });
    console.error("[workspace] quickPay", err);
    revalidatePath("/dashboard/payouts");
    return { error: definitive ? gradeMessage(err, "Grade declined the payment.") : "We couldn't confirm the payment. It's listed under Payouts as “checking”: refresh its status there before trying again." };
  }
}

// Sends calculated earnings for selected creators on one campaign. Amounts are re-read from Grade's
// preview on the server, never taken from the browser.
export async function sendPayoutsAction(_prev, form) {
  const { user, error } = await workspaceUser("pay");
  if (error) return { error };
  if (await rateLimited(`pay:${user.id}`, 30, 10 * 60_000)) return { error: "Too many payments in a short time. Please wait a moment." };
  const campaignId = clean(form.get("campaignId"), 100);
  const selected = new Set(form.getAll("ccr").map((v) => clean(v, 100)).filter((v) => ID.test(v)));
  if (!owned(user, campaignId)) return { error: "Campaign not found." };
  if (!selected.size) return { error: "Select at least one creator to pay." };
  if (selected.size > 100) return { error: "Pay up to 100 creators at a time." };
  const confirmHigh = form.get("confirmHigh") === "on";

  let previews;
  try {
    ({ previews } = await grade.payoutPreview(campaignId));
  } catch (err) {
    console.error("[workspace] preview", err);
    return { error: "Couldn't recalculate payouts with Grade. Please try again." };
  }
  const ready = previews.filter((p) => selected.has(p.campaignCreatorRecordId) && p.calculation?.readyToPay && p.payout?.total > 0);
  if (!ready.length) return { error: "None of the selected creators have a payout ready. Refresh the page to see the latest amounts." };
  const currencies = new Set(ready.map((p) => p.payout.currency));
  if (!user.is_staff && [...currencies].some((c) => c !== LEDGER_CURRENCY)) return { error: "Some payouts are in a currency other than USD. Ask your VGA lead to send these." };

  const batchTotal = ready.reduce((t, p) => t + p.payout.total, 0);
  if (currencies.size === 1 && !(await agencyWalletCovers(user, batchTotal, [...currencies][0]))) return { error: WALLET_LOW };

  const batchKey = `vga-batch-${randomUUID()}`;
  const payouts = ready.map((p) => ({ campaignCreatorRecordId: p.campaignCreatorRecordId, amount: p.payout.total, currency: p.payout.currency, ...(confirmHigh && { confirmHighValuePayout: true }) }));
  const reserved = await reservePayments(
    user,
    ready.map((p, i) => ({
      kind: "campaign_payout", campaignId, ccrId: p.campaignCreatorRecordId, creatorName: p.creatorName || p.creatorEmail,
      amountCents: toCents(p.payout.total), currency: p.payout.currency, description: "Calculated campaign earnings",
      request: { batchKey, payouts, index: i },
    })),
    { holdBalance: !user.is_staff },
  );
  if (!reserved.ok) return { error: insufficient(reserved.available, ready.reduce((t, p) => t + toCents(p.payout.total), 0)) };
  const byCcr = Object.fromEntries(reserved.payments.map((p) => [p.ccrId, p]));

  try {
    const res = await grade.sendCampaignPayouts(payouts, batchKey);
    for (const r of res.results || []) {
      const payment = byCcr[r.campaignCreatorRecordId];
      if (!payment) continue;
      await settlePayment(payment, r.status === "PAID" ? { status: "paid", gradeRef: r.payoutId } : { status: r.status === "FAILED" ? "failed" : "unknown", error: r.reason || "Payment not confirmed" });
    }
    await recordActivity("payment", `${user.name} sent ${res.paidCount} campaign payout${res.paidCount === 1 ? "" : "s"}`).catch(() => {});
    revalidatePath("/dashboard", "layout");
    const failed = (res.results || []).filter((r) => r.status !== "PAID");
    return failed.length
      ? { ok: res.paidCount > 0, error: `${res.paidCount} paid, ${failed.length} not paid: ${failed[0].reason || "see Payouts"}${failed.length > 1 ? " (and others)" : ""}.` }
      : { ok: true, message: `${res.paidCount} payout${res.paidCount === 1 ? "" : "s"} sent.` };
  } catch (err) {
    console.error("[workspace] sendPayouts", err);
    const definitive = err.status >= 400 && err.status < 500 && ![408, 409, 429].includes(err.status);
    for (const p of reserved.payments) await settlePayment(p, { status: definitive || err.code === "APPROVAL_REQUIRED" ? "failed" : "unknown", error: String(err.message).slice(0, 300) });
    revalidatePath("/dashboard/payouts");
    if (err.code === "APPROVAL_REQUIRED") return { error: "VGA requires approval for payouts right now. Your VGA lead will send these through the approval queue." };
    return { error: definitive ? gradeMessage(err, "Grade declined the payouts.") : "We couldn't confirm the payouts. They're listed below as “checking”: refresh their status before trying again." };
  }
}

// Re-check a payment whose outcome is unknown (timeout) or waiting for approval.
export async function refreshPaymentAction(_prev, form) {
  const { user, error } = await workspaceUser();
  if (error) return { error };
  const payment = await getPayment(String(form.get("paymentId") || ""));
  if (!payment || (!user.is_staff && payment.user_id !== user.id)) return { error: "Payment not found." };
  if (await rateLimited(`pay-refresh:${user.id}`, 30, 10 * 60_000)) return { error: "Please wait a moment before checking again." };

  const result = await reconcilePayment(payment);
  if (!result.ok) return { error: "Grade is still processing this. Try again in a minute." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Status updated." };
}

// ---- Wallet ------------------------------------------------------------------------

export async function requestTopUpAction(_prev, form) {
  const { user, error } = await workspaceUser();
  if (error) return { error };
  if (user.is_staff) return { error: "Staff fund VGA's wallet directly in Grade." };
  const cents = parseCents(form.get("amount"));
  const amount = cents / 100;
  const note = clean(form.get("note"), 500, { multiline: true });
  if (cents === null || cents < 1_000 || cents > 100_000_000) return { error: "Enter an amount between $10 and $1,000,000." };
  if (await rateLimited(`topup:${user.id}`, 5, 60 * 60_000)) return { error: "You've sent several requests already. Your VGA lead will be in touch." };

  await query("INSERT INTO topup_requests (user_id, amount_cents, currency, note) VALUES ($1, $2, $3, $4)", [user.id, cents, LEDGER_CURRENCY, note || null]);
  await recordActivity("payment", `${user.name} (${user.company || user.email}) requested a ${money(amount, LEDGER_CURRENCY)} top-up`).catch(() => {});
  await sendMail({
    subject: `[VGA portal] Top-up request: ${money(amount, LEDGER_CURRENCY)} from ${user.company || user.name}`,
    replyTo: user.email,
    fields: { Client: user.name, Company: user.company, Email: user.email, Amount: money(amount, LEDGER_CURRENCY), Note: note, "Next step": "Send an invoice. Once paid, fund Grade and credit the balance in /admin → Wallets." },
  }).catch((err) => console.error("[workspace] topup email", err));
  revalidatePath("/dashboard/wallet");
  return { ok: true, message: "Request sent. VGA will send you an invoice; your balance updates once payment is received." };
}

// ---- Campaign brief -------------------------------------------------------------------
// Saved to Grade as Markdown. The revision id we loaded is sent back, so two people editing at
// once can't silently overwrite each other: Grade answers 409 BRIEFING_CHANGED instead.

export async function saveBriefAction(_prev, form) {
  const { user, error } = await workspaceUser("edit");
  if (error) return { error };
  const campaignId = clean(form.get("campaignId"), 100);
  if (!owned(user, campaignId)) return { error: "Campaign not found." };
  if (await rateLimited(`brief:${user.id}`, 30, 10 * 60_000)) return { error: "Too many saves. Please wait a moment." };
  const raw = typeof form.get("markdown") === "string" ? form.get("markdown") : "";
  if (raw.length > grade.BRIEF_MAX) return { error: `The brief is too long (${raw.length.toLocaleString("en-GB")} of ${grade.BRIEF_MAX.toLocaleString("en-GB")} characters).` };
  const markdown = clean(raw, grade.BRIEF_MAX, { multiline: true });
  const baseRevisionId = clean(form.get("baseRevisionId"), 200) || null;

  let saved;
  try {
    saved = await grade.saveBriefing(campaignId, markdown, baseRevisionId);
  } catch (err) {
    if (err.code === "BRIEFING_CHANGED") return { error: "Someone else updated this brief while you were editing. Copy your text, reload the page and apply your changes again.", conflict: true };
    if (err.code === "BRIEFING_INVALID" || err.code === "BRIEFING_TOO_LONG" || err.status === 413) return { error: "Grade couldn't accept this brief: tables can have at most 8 columns and 100 rows, and the brief at most 100,000 characters." };
    console.error("[workspace] saveBriefing", err);
    return { error: gradeMessage(err, "Grade couldn't save the brief right now. Please try again.") };
  }
  revalidatePath(`/dashboard/campaigns/${encodeURIComponent(campaignId)}`);
  return { ok: true, message: saved?.changed === false ? "No changes to save." : markdown ? "Brief saved." : "Brief cleared.", revisionId: saved?.revisionId || null };
}

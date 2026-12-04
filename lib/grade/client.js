// Grade (usegrade.com) SDK API client. Server-only: the API key must never reach the browser.
// Docs: https://api-docs.usegrade.com
//
// Set GRADE_BASE_URL, GRADE_APP_ID and GRADE_API_KEY to go live. Without them the portal runs
// in demo mode (lib/grade/mock.js) so it can be reviewed before Grade access is in place.
// Scopes the key needs: campaigns:read, campaigns:write, analytics:read, payouts:read, payouts:write,
// approvals:read, approvals:write, wallet and transactions read, and KYC.
import "server-only";
import { boundedTimeout, maintenanceRemaining } from "../maintenance-budget";

import { createHash, randomUUID } from "node:crypto";
import * as mock from "./mock";

export const gradeConfigured = () => Boolean(process.env.GRADE_BASE_URL && process.env.GRADE_APP_ID && process.env.GRADE_API_KEY);
export const demoMode = () => !gradeConfigured() && (process.env.NODE_ENV !== "production" || process.env.ENABLE_DEMO_LOGIN === "true");

export class GradeError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// ---- Short-lived read cache ----------------------------------------------------------
// Portal pages make many Grade reads per view; most change slowly. GET JSON responses are cached
// per server instance for a few seconds to minutes, and identical in-flight requests are shared.
// Any write (POST/PATCH/PUT/DELETE) clears the cache, so a user always sees their own changes.
const cache = globalThis.__vgaGradeCache || (globalThis.__vgaGradeCache = new Map());
const CACHE_MAX = 500;
function ttlFor(path) {
  if (path.includes("payout-approvals") || path.includes("/payouts") || path.includes("/wallet") || path.includes("/transactions")) return 10_000; // money: near-live
  if (path.includes("/kyc/")) return 120_000;
  if (path.includes("/analytics/")) return 120_000;
  return 30_000; // campaigns, creators, media
}
export const clearGradeCache = () => cache.clear();

async function request(method, path, opts = {}) {
  if (method !== "GET" || opts.raw) {
    cache.clear();
    return send(method, path, opts);
  }
  // A maintenance read must use its own deadline, not join a foreground request.
  if (Number.isFinite(maintenanceRemaining())) return send(method, path, opts);
  const url = buildUrl(path, opts.query);
  const key = url.toString();
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.promise;
  const promise = send(method, path, opts);
  cache.set(key, { promise, expires: Date.now() + ttlFor(path) });
  promise.catch(() => cache.delete(key)); // never cache failures
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);
  return promise;
}

function buildUrl(path, query) {
  if (!gradeConfigured()) throw new GradeError(503, "Grade is not configured.", "NOT_CONFIGURED");
  // Grade's base URL carries a path of its own (production: https://infra.usegrade.com/api/email), so
  // join as strings: new URL("/sdk/v1/…", base) would drop that path and call the wrong address.
  const url = new URL(`${process.env.GRADE_BASE_URL.trim().replace(/\/+$/, "")}${path}`);
  for (const [k, v] of Object.entries(query || {})) if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  return url;
}

async function send(method, path, { query, body, idempotencyKey, raw = false } = {}) {
  const url = buildUrl(path, query);
  const headers = {
    "X-Application-Id": process.env.GRADE_APP_ID,
    "X-Api-Key": process.env.GRADE_API_KEY,
    Accept: raw === "csv" ? "text/csv" : raw === "file" ? "*/*" : raw ? "application/pdf" : "application/json",
  };
  if (body) headers["Content-Type"] = "application/json";
  if (idempotencyKey) headers["X-Idempotency-Key"] = idempotencyKey;

  // Reads are retried on network errors and 502/503/504 (with backoff). Writes are never retried
  // here: payments are replayed deliberately with their idempotency key (see workspace-actions.js).
  const attempts = method === "GET" ? 3 : 1;
  let res;
  for (let attempt = 1; ; attempt++) {
    try {
      res = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(boundedTimeout(15_000)),
      });
      if (attempt < attempts && [502, 503, 504].includes(res.status)) throw new GradeError(res.status, `Grade returned ${res.status}`);
      break;
    } catch (err) {
      if (err?.digest) throw err; // Next.js control flow (dynamic rendering, redirects): never swallow or retry
      if (attempt >= attempts || maintenanceRemaining() <= 0) {
        if (err instanceof GradeError) break; // fall through with the last response
        throw new GradeError(0, `Grade unreachable: ${err.message}`);
      }
      await new Promise((r) => setTimeout(r, Math.min(maintenanceRemaining(), 300 * 3 ** (attempt - 1) + Math.random() * 200)));
    }
  }
  if (raw) {
    if (!res.ok) throw new GradeError(res.status, `Grade returned ${res.status}`);
    return res;
  }
  const json = await res.json().catch(() => { throw new GradeError(502, "Grade returned invalid JSON."); });
  if (!json || typeof json !== "object") throw new GradeError(502, "Grade returned an invalid response.");
  if (!res.ok || json.success === false) {
    throw new GradeError(res.status, json.message || json.error || `Grade returned ${res.status}`, json.code);
  }
  return json;
}

const list = (json) => json.data || json.items || json.approvals || json.results || [];

// Post links are supplied by creators, so only pass through ordinary web links (never javascript: etc.).
function webUrl(value) {
  try {
    const url = new URL(String(value));
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

// ---- Campaigns -------------------------------------------------------------

export async function listCampaigns({ page = 1, limit = 100, search } = {}) {
  if (demoMode()) return mock.listCampaigns({ search });
  const json = await request("GET", "/sdk/v1/campaigns", { query: { page, limit, search } });
  return { campaigns: list(json), metrics: json.metrics || null, pagination: json.pagination };
}

export async function getCampaign(campaignId) {
  if (demoMode()) return mock.getCampaign(campaignId);
  const json = await request("GET", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}`);
  return json.data; // { campaign, analytics }
}

export async function listCampaignCreators(campaignId, { page = 1, limit = 200, sortBy = "totalViews", sortOrder = "desc" } = {}) {
  if (demoMode()) return mock.listCampaignCreators(campaignId);
  const json = await request("GET", `/sdk/v2/campaigns/${encodeURIComponent(campaignId)}/creators`, {
    query: {
      page,
      limit,
      sortBy,
      sortOrder,
      fields: "campaignCreatorRecordId,creatorName,creatorEmail,isVerified,pendingValue,currency,payoutType,totalPosts,totalViews,totalLikes,totalComments,totalShares,lastCalculatedAt",
    },
  });
  return { creators: list(json), pagination: json.pagination };
}

// ---- Analytics (scoped to campaigns) -------------------------------------------
// GET /sdk/v1/analytics/series and /top with scope=campaigns. Needs analytics:read + campaigns:read.
// Grade defaults to the latest 30 days; we pass explicit YYYY-MM-DD dates so periods line up.

const ymd = (d) => d.toISOString().slice(0, 10);

// Grade's analytics platform values. (LinkedIn and Snapchat aren't supported by the analytics API.)
export const PLATFORMS = ["TIKTOK", "INSTAGRAM", "YOUTUBE", "TWITTER", "FACEBOOK"];

// `day` (YYYY-MM-DD) narrows the window to that single day; otherwise the latest `days`.
function rangeQuery(campaignIds, { days = 30, day, platform } = {}) {
  let startDate, endDate;
  if (day) {
    startDate = endDate = day;
  } else {
    const end = new Date();
    startDate = ymd(new Date(end.getTime() - (days - 1) * 86_400_000));
    endDate = ymd(end);
  }
  return {
    scope: "campaigns",
    campaignIds: campaignIds.join(","),
    startDate,
    endDate,
    includeHidden: "false",
    platform: PLATFORMS.includes(platform) ? platform : undefined,
  };
}

// Daily values for one metric. mode "delta" = change during each day.
export async function analyticsSeries(campaignIds, { metric = "views", days = 30, mode = "delta", platform } = {}) {
  if (!campaignIds.length) return [];
  if (demoMode()) return mock.analyticsSeries(campaignIds, { metric, days, platform });
  const json = await request("GET", "/sdk/v1/analytics/series", { query: { ...rangeQuery(campaignIds, { days, platform }), metric, mode } });
  const rows = Array.isArray(json.data) ? json.data : json.data?.series || json.series || list(json);
  return rows.map((r) => ({
    date: String(r.date || r.day || r.bucket || r.timestamp || "").slice(0, 10),
    value: Number(r.value ?? r[metric] ?? r.delta ?? r.total ?? 0),
  }));
}

// Best-performing posts across the campaigns.
export async function analyticsTop(campaignIds, { metric = "views", days = 30, day, limit = 5, platform } = {}) {
  if (!campaignIds.length) return [];
  if (demoMode()) return mock.analyticsTop(campaignIds, { limit, metric, day, platform });
  const json = await request("GET", "/sdk/v1/analytics/top", { query: { ...rangeQuery(campaignIds, { days, day, platform }), type: "videos", metric, mode: "delta", page: 1, limit } });
  return list(json).map((r, i) => ({
    id: r.trackedMediaId || r.campaignCreatorMediaId || r.id || String(i),
    title: r.title || r.captionText || "Untitled post",
    author: r.authorDisplayName || r.authorUsername || r.creatorName || "",
    handle: r.authorUsername ? `@${String(r.authorUsername).replace(/^@/, "")}` : "",
    platform: r.platform || "",
    url: webUrl(r.url || r.normalizedUrl),
    value: Number(r.value ?? r.metricValue ?? r[metric] ?? r.views ?? 0),
  }));
}

// ---- Payout approvals (client sign-off) ---------------------------------------

export async function listApprovals({ campaignId, status = "PENDING", page = 1, pageSize = 100 } = {}) {
  if (demoMode()) return mock.listApprovals({ campaignId, status });
  const json = await request("GET", "/sdk/v1/payout-approvals", { query: { campaignId, status, page, pageSize, sortBy: "createdAt", sortOrder: "desc" } });
  return { approvals: list(json), pagination: json.pagination };
}

export async function getApproval(approvalId) {
  if (demoMode()) return mock.getApproval(approvalId);
  const json = await request("GET", `/sdk/v1/payout-approvals/${encodeURIComponent(approvalId)}`);
  return json.data || json.approval || json;
}

export async function decideApproval(approvalId, decision, { note } = {}) {
  if (demoMode()) return mock.decideApproval(approvalId, decision, note);
  const path = `/sdk/v1/payout-approvals/${encodeURIComponent(approvalId)}/${decision === "approve" ? "approve" : "reject"}`;
  return request("POST", path, {
    body: decision === "approve" ? {} : { rejectionNote: note || "Rejected by client" },
    idempotencyKey: `vga-${decision}-${approvalId}`,
  });
}

// ---- Payout disputes (disputes:read / disputes:write) ---------------------------
// A creator opens a dispute about a payout; the brand (us) replies and resolves it. Disputes never
// move money. Grade switches the feature on per agency: until then it answers 404 DISPUTES_NOT_ENABLED.

export const DISPUTE_REASONS = {
  video_missing: "A video is missing",
  crosspost_not_counted: "A cross-post wasn't counted",
  wrong_amount: "The amount is wrong",
  other: "Something else",
};

export async function listDisputes({ campaign, status, page = 1, limit = 100 } = {}) {
  if (demoMode()) return { disputes: [], pagination: { page: 1, totalPages: 1 } };
  const json = await request("GET", "/sdk/v1/disputes", { query: { campaign, status, page, limit } });
  return { disputes: list(json), pagination: json.pagination };
}

export async function getDispute(disputeId) {
  if (demoMode()) throw new GradeError(404, "Dispute not found.", "DISPUTE_NOT_FOUND");
  const json = await request("GET", `/sdk/v1/disputes/${encodeURIComponent(disputeId)}`);
  return json.data || json;
}

// The attachment file itself, streamed back to the browser by our own route after an ownership check.
export async function disputeAttachment(disputeId, attachmentId) {
  return send("GET", `/sdk/v1/disputes/${encodeURIComponent(disputeId)}/attachments/${encodeURIComponent(attachmentId)}`, { raw: "file" });
}

// Keys are derived from the content, so a double-submitted form posts one message, not two.
const disputeKey = (kind, disputeId, ...parts) =>
  `vga-dsp-${kind}-${createHash("sha256").update([disputeId, ...parts].join("\u0000")).digest("hex").slice(0, 40)}`;

export async function replyToDispute(disputeId, body) {
  const json = await request("POST", `/sdk/v1/disputes/${encodeURIComponent(disputeId)}/reply`, {
    body: { body },
    idempotencyKey: disputeKey("reply", disputeId, body),
  });
  return json.data || json;
}

export async function resolveDispute(disputeId, outcome, message) {
  const json = await request("POST", `/sdk/v1/disputes/${encodeURIComponent(disputeId)}/resolve`, {
    body: message ? { outcome, message } : { outcome },
    idempotencyKey: disputeKey("resolve", disputeId, outcome, message || ""),
  });
  return json.data || json;
}

// ---- Campaign brief (campaigns:read / campaigns:write) ----------------------------

export const BRIEF_MAX = 100_000;

export async function getBriefing(campaignId) {
  if (demoMode()) return { campaignId, revisionId: null, markdown: null, updatedAt: null, shownToCreators: false };
  const json = await request("GET", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}/briefing`);
  return json.data || json;
}

// baseRevisionId guards against overwriting someone else's newer edit (409 BRIEFING_CHANGED).
export async function saveBriefing(campaignId, markdown, baseRevisionId) {
  const json = await request("PUT", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}/briefing`, {
    body: { markdown, baseRevisionId: baseRevisionId || null },
  });
  return json.data || json;
}

// ---- Creator onboarding on a campaign (campaigns:read) ----------------------------
// Per creator: payment verification (agreement / KYC / tax), invite status and campaign documents.

export async function campaignOnboarding(campaignId) {
  if (demoMode()) return [];
  const rows = [];
  for (let page = 1; page <= 10; page++) {
    const json = await request("GET", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}/onboarding-status`, { query: { page, limit: 100 } });
    rows.push(...list(json));
    const p = json.pagination;
    if (!p || page >= (p.totalPages || 1)) break;
  }
  return rows;
}

// ---- Creators (looked up by email) --------------------------------------------

export async function creatorTotalPaid(email) {
  if (demoMode()) return mock.creatorTotalPaid(email);
  const json = await request("GET", "/sdk/v1/creators/total-paid", { query: { email } });
  return json.data;
}

export async function creatorReceipts(email, { page = 1, limit = 50 } = {}) {
  if (demoMode()) return mock.creatorReceipts(email);
  const json = await request("GET", "/sdk/v1/creators/receipts", { query: { email, page, limit, sortBy: "payoutDate", sortOrder: "desc" } });
  return { receipts: list(json), pagination: json.pagination };
}

export async function creatorPayouts(email, { page = 1, limit = 50 } = {}) {
  if (demoMode()) return mock.creatorPayouts(email);
  const json = await request("GET", "/sdk/v1/creators/payouts", { query: { email, page, limit, sortOrder: "desc" } });
  return { payouts: list(json), pagination: json.pagination, meta: json.meta };
}

// ---- KYC ----------------------------------------------------------------------

export async function kycStatus(email) {
  if (demoMode()) return mock.kycStatus(email);
  const target = email.toLowerCase();
  for (let page = 1; page <= 20; page++) {
    const json = await request("GET", "/sdk/v1/kyc/recipients", { query: { page, limit: 100 } });
    const hit = list(json).find((c) => String(c.email).toLowerCase() === target);
    if (hit) return hit;
    if (!json.pagination?.hasMore && page >= (json.pagination?.totalPages || 1)) break;
  }
  return null;
}

export async function kycInvite(email) {
  if (demoMode()) return mock.kycInvite(email);
  // Grade caps idempotencyKey at 128 characters (400 above that), so hash the email instead of embedding it.
  const who = createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 32);
  const idempotencyKey = `vga-kyc-${who}-${new Date().toISOString().slice(0, 10)}`;
  const json = await request("POST", "/sdk/v1/kyc/invite", { body: { email, idempotencyKey } });
  return json.data || json;
}

// ---- KYC administration (admin only) ----------------------------------------------

export async function kycRecipients({ page = 1, limit = 100 } = {}) {
  if (demoMode()) return { recipients: [], pagination: { page: 1, totalPages: 1, totalItems: 0 } };
  const json = await request("GET", "/sdk/v1/kyc/recipients", { query: { page, limit } });
  return { recipients: list(json), pagination: json.pagination };
}

export async function kycCancel(connectionId) {
  return request("POST", "/sdk/v1/kyc/cancel", { body: { connectionId } });
}

// Removes the recipient. Grade does not give the invite back to the lifetime allowance.
export async function kycRemove(connectionId) {
  return request("DELETE", `/sdk/v1/kyc/recipients/${encodeURIComponent(connectionId)}`);
}

// ---- Organisation settings (read-only) ---------------------------------------------

export async function gradeSettings() {
  if (demoMode()) return { preferredCurrency: "USD", tiktokScrapeLocationEnabled: false, tiktokScrapeCountryOptions: [] };
  const json = await request("GET", "/sdk/v1/settings");
  return json.data || json;
}

// ---- Content review (campaigns:read / campaigns:write) ------------------------------
// Grade switches this on per agency. Row fields aren't documented, so callers read them defensively.

export const REVIEW_STATUSES = ["UNREVIEWED", "APPROVED", "REJECTED"];

export async function contentReview({ reviewStatus, campaignId, page = 1, limit = 25 } = {}) {
  if (demoMode()) return { items: [], pagination: { page: 1, totalPages: 1 } };
  const json = await request("GET", "/sdk/v1/content-review", { query: { reviewStatus, campaignId, page, limit } });
  return { items: list(json), pagination: json.pagination };
}

export async function setReviewStatus(campaignCreatorMediaId, status) {
  const json = await request("PATCH", `/sdk/v1/campaign-media/${encodeURIComponent(campaignCreatorMediaId)}/review-status`, { body: { status } });
  return json.data || json;
}

// ---- Grade AI (Assistant API, agent:read) -------------------------------------------
// Short-lived (15 min) token for one end user. Only ever minted for VGA admins: the assistant can
// read every campaign in the agency, so it must never be offered to a client.

export const AGENT_URL = "https://app.usegrade.com/v2/api/agent";

export async function agentToken(endUser) {
  const json = await send("POST", "/sdk/v1/agent/token", { body: { end_user: endUser } });
  return { token: json.token, expiresAt: json.expires_at };
}

export async function agentCommit(proposalToken) {
  return send("POST", "/sdk/v1/agent/commit", { body: { proposal_token: proposalToken } });
}

// ---- Campaign management (campaigns:write) --------------------------------------

export async function createCampaign({ campaignName, startDate, endDate, campaignDescription }) {
  if (demoMode()) return mock.createCampaign({ campaignName, startDate, endDate, campaignDescription });
  const json = await request("POST", "/sdk/v1/campaigns", { body: { campaignName, startDate, endDate: endDate || undefined, campaignDescription: campaignDescription || undefined } });
  return json.data; // { campaignId, campaignStatus, ... }
}

export async function updateCampaign(campaignId, fields) {
  if (demoMode()) return mock.updateCampaign(campaignId, fields);
  const json = await request("PATCH", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}`, { body: fields });
  return json.data;
}

// "complete" makes a campaign read-only; "reopen" resumes it.
export async function setCampaignLifecycle(campaignId, action) {
  if (demoMode()) return mock.setCampaignLifecycle(campaignId, action);
  return request("POST", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}/${action === "complete" ? "complete" : "reopen"}`, { body: {} });
}

export async function addCampaignCreators(campaignId, emails) {
  if (demoMode()) return mock.addCampaignCreators(campaignId, emails);
  const body = emails.length === 1 ? { creatorEmail: emails[0] } : { creatorEmails: emails };
  const json = await request("POST", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}/creators`, { body });
  return json.results || [json.data];
}

// ---- Tracking (campaign media) ----------------------------------------------------

export async function listCampaignMedia(campaignId, { platform, query } = {}) {
  if (demoMode()) return mock.listCampaignMedia(campaignId, { platform });
  const json = await request("GET", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}/media`, { query: { platform, query } });
  return { media: list(json), metrics: json.metrics || null, asOf: json.asOfTimestamp || null };
}

// Track a post or a whole account for a creator (added to the campaign automatically).
export async function trackMedia(campaignId, { email, mediaUrl, startDate, trackForValue, trackForUnit }) {
  if (demoMode()) return mock.trackMedia(campaignId, { email, mediaUrl, startDate, trackForValue, trackForUnit });
  const item = { mediaUrl };
  if (startDate) item.startDate = startDate;
  if (trackForValue) Object.assign(item, { trackForValue, trackForUnit });
  const json = await request("POST", `/sdk/v1/campaigns/${encodeURIComponent(campaignId)}/creators/media`, { body: { email, media: [item] } });
  return json.data;
}

// ---- Payments (payouts:write) ------------------------------------------------------
// Grade pays in USD, CAD, GBP or EUR and converts to the creator's wallet currency.
export const PAY_CURRENCIES = ["USD", "GBP", "EUR", "CAD"];

// Calculated earnings for creators on one campaign: which are ready to pay, and how much.
export async function payoutPreview(campaignId, { startDate, endDate } = {}) {
  if (demoMode()) return mock.payoutPreview(campaignId);
  const body = { campaignId, limit: 500, includeNonPayable: true };
  if (startDate && endDate) Object.assign(body, { startDate, endDate });
  const json = await request("POST", "/sdk/v1/campaign-creators/payout-previews/query", { body });
  return { previews: json.data || [], failures: json.failures || [] };
}

// Pays calculated earnings. Returns per-creator results (PAID or FAILED with a reason).
export async function sendCampaignPayouts(payouts, idempotencyKey) {
  if (demoMode()) return mock.sendCampaignPayouts(payouts);
  const result = await request("POST", "/sdk/v1/campaign-creators/payouts/bulk", { body: { payouts }, idempotencyKey });
  if (!Array.isArray(result.results) || payouts.some((p) =>
    result.results.filter((r) => r?.campaignCreatorRecordId === p.campaignCreatorRecordId).length !== 1
  )) throw new GradeError(502, "Grade returned incomplete payout results.");
  return result;
}

// One-off payment to a campaign creator. 200 = paid, 202 = queued for approval (has approvalId).
export async function quickPay(campaignCreatorRecordId, body, idempotencyKey) {
  if (demoMode()) return mock.quickPay(campaignCreatorRecordId, body);
  const result = await request("POST", `/sdk/v1/campaign-creators/${encodeURIComponent(campaignCreatorRecordId)}/quick-pay`, { body, idempotencyKey });
  if (!result.approvalId && !result.payoutId) throw new GradeError(502, "Grade did not confirm a payment reference.");
  return result;
}

export async function quickPayApproval(campaignCreatorRecordId, approvalId) {
  if (demoMode()) return mock.quickPayApproval(approvalId);
  const json = await request("GET", `/sdk/v1/campaign-creators/${encodeURIComponent(campaignCreatorRecordId)}/quick-pay/approvals/${encodeURIComponent(approvalId)}`);
  return json.data || json;
}

// ---- Wallet (VGA's agency wallet; staff only) ----------------------------------------

export async function walletBalance() {
  if (demoMode()) return mock.walletBalance();
  const json = await request("GET", "/sdk/v1/wallet/balance");
  return json.data; // { balanceValue, spendValue, pendingValue, currency }
}

// Bare { sufficient } response. amount is a number in `currency`.
export async function walletCovers(amount, currency = "USD") {
  if (demoMode()) return mock.walletCovers(amount);
  const json = await request("POST", "/sdk/v1/wallet/check-payout-balance", { body: { payoutCurrency: currency, payoutAmount: Number(amount).toFixed(2) } });
  return Boolean(json.sufficient);
}

export async function listTransactions({ page = 1, limit = 50, from, to } = {}) {
  if (demoMode()) return mock.listTransactions();
  const json = await request("GET", "/sdk/v1/transactions", { query: { page, limit, from, to, sortOrder: "desc" } });
  return { transactions: list(json), pagination: json.pagination };
}

export async function transactionsExport({ format = "csv", from, to }) {
  if (demoMode()) return mock.transactionsExport(format);
  return request("GET", "/sdk/v1/transactions/export", { query: { format, from, to, timeZone: "Africa/Lagos" }, raw: format === "pdf" ? true : "csv" });
}

// ---- Reports ---------------------------------------------------------------------

export async function payoutReportPdf(campaignCreatorRecordId, { startDate, endDate }) {
  if (demoMode()) return mock.invoicePdf(`payout-report-${campaignCreatorRecordId}`);
  return request("GET", `/sdk/v1/campaign-creators/${encodeURIComponent(campaignCreatorRecordId)}/payout-report`, { query: { startDate, endDate }, raw: true });
}

// ---- Invoices -----------------------------------------------------------------

export async function invoicePdf(invoiceId) {
  if (demoMode()) return mock.invoicePdf(invoiceId);
  return request("GET", "/sdk/v1/invoice/pdf", { query: { invoiceId }, raw: true });
}

export const newIdempotencyKey = () => `vga-${randomUUID()}`;

// ---- Connection check (admin settings) ------------------------------------------
// One cheap read per area the portal relies on, so a wrong URL, bad key or missing scope shows up
// by name instead of as a broken page. Writes (approve, pay, invite) can't be tested without side
// effects, so their scopes are listed for the admin to confirm in Grade.
const CHECKS = [
  { area: "Campaigns", scope: "campaigns:read", path: "/sdk/v1/campaigns", query: { page: 1, limit: 1 } },
  { area: "Analytics", scope: "analytics:read", path: "/sdk/v1/analytics/summary" },
  { area: "Payout approvals", scope: "approvals:read", path: "/sdk/v1/payout-approvals", query: { page: 1, pageSize: 1 } },
  { area: "Payouts", scope: "payouts:read", path: "/sdk/v1/payouts", query: { page: 1, limit: 1 } },
  { area: "Wallet", scope: null, path: "/sdk/v1/wallet/balance" },
  { area: "KYC", scope: "kyc", path: "/sdk/v1/kyc/recipients", query: { page: 1, limit: 1 } },
  { area: "Payout disputes", scope: "disputes:read", path: "/sdk/v1/disputes", query: { page: 1, limit: 1 }, offCode: "DISPUTES_NOT_ENABLED" },
];
export const WRITE_SCOPES = ["campaigns:write", "approvals:write", "payouts:write", "disputes:write", "kyc (invite)"];

export async function checkConnection() {
  if (!gradeConfigured()) return null;
  return Promise.all(
    CHECKS.map(async ({ area, scope, path, query, offCode }) => {
      try {
        await send("GET", path, { query }); // bypass the cache: this must reflect Grade right now
        return { area, scope, ok: true };
      } catch (err) {
        const status = err instanceof GradeError ? err.status : 0;
        // The key works, but Grade hasn't switched this feature on for the agency yet.
        if (offCode && err.code === offCode) return { area, scope, ok: true, detail: "Key accepted. Grade hasn't switched this feature on for your account yet." };
        const detail =
          status === 401 ? "Grade rejected the app ID or API key."
          : status === 403 ? err.message
          : status === 404 ? "Endpoint not found. Check GRADE_BASE_URL (production is https://infra.usegrade.com/api/email)."
          : status ? `Grade returned ${status}: ${err.message}`
          : `${err.message}. Check GRADE_BASE_URL.`;
        return { area, scope, ok: false, status, detail };
      }
    }),
  );
}

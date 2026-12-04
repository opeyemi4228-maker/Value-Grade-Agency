// Portal data access with ownership checks. Pages and actions call these, never the Grade client
// directly, so a client only ever sees the campaigns VGA linked to them and a creator only
// their own records (looked up by their verified email or the Grade email VGA set).
import "server-only";

import * as grade from "./grade/client";

export const creatorEmail = (user) => (user.grade_email || user.email).toLowerCase();

export function ownsCampaign(user, campaignId) {
  return user.type === "client" && (user.campaignIds || []).includes(campaignId);
}

// Normalise an approval row: Grade's list shape isn't fully documented, so read defensively.
export function normaliseApproval(a) {
  return {
    id: a.id || a.approvalId,
    status: a.status,
    campaignId: a.campaignId,
    creatorName: a.creatorName || a.recipientName || a.creatorEmail || a.email || "Creator",
    creatorEmail: a.creatorEmail || a.email || "",
    amount: Number(a.amount ?? a.payoutAmount ?? a.value ?? 0),
    currency: a.currency || "USD",
    description: a.description || a.lineItemDescription || "",
    invoiceId: a.invoiceId || a.agencyInvoiceId || null,
    createdAt: a.createdAt,
    decidedAt: a.decidedAt,
  };
}

export async function clientCampaigns(user) {
  const results = await Promise.allSettled((user.campaignIds || []).map((id) => grade.getCampaign(id)));
  return results.filter((r) => r.status === "fulfilled" && r.value).map((r) => r.value);
}

export async function clientApprovals(user, status = "PENDING") {
  const lists = await Promise.all((user.campaignIds || []).map((campaignId) => grade.listApprovals({ campaignId, status })));
  return lists
    .flatMap((l) => l.approvals)
    .map(normaliseApproval)
    .filter((a) => ownsCampaign(user, a.campaignId))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

// Disputes on the client's own campaigns, open first. Grade filters by campaign; we re-check
// ownership on every row anyway. Throws GradeError 404 DISPUTES_NOT_ENABLED while Grade has it off.
export async function clientDisputes(user, status) {
  const lists = await Promise.all((user.campaignIds || []).map((campaign) => grade.listDisputes({ campaign, status })));
  const order = { open: 0, rejected: 1, resolved: 2 };
  return lists
    .flatMap((l) => l.disputes)
    .filter((d) => d && ownsCampaign(user, d.campaignId))
    .sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

// One dispute, only if it belongs to one of the client's campaigns (else null, shown as not found).
export async function clientDispute(user, disputeId) {
  if (!/^[\w-]{1,100}$/.test(String(disputeId || ""))) return null;
  try {
    const d = await grade.getDispute(disputeId);
    return d && ownsCampaign(user, d.campaignId) ? d : null;
  } catch (err) {
    if (err.status === 404 && err.code !== "DISPUTES_NOT_ENABLED") return null;
    throw err;
  }
}

export const disputesOff = (err) => err?.code === "DISPUTES_NOT_ENABLED";

export async function canDownloadInvoice(user, invoiceId) {
  if (!invoiceId) return false;
  if (user.type === "client") {
    const { one } = await import("./db");
    if (await one("SELECT 1 FROM payments WHERE invoice_id = $1 AND ($2::boolean OR user_id = $3)", [invoiceId, Boolean(user.is_staff), user.id])) return true;
    const approved = await clientApprovals(user, "APPROVED");
    return approved.some((a) => a.invoiceId === invoiceId);
  }
  const { receipts } = await grade.creatorReceipts(creatorEmail(user), { limit: 100 });
  return receipts.some((r) => r.invoiceId === invoiceId);
}

// Dashboards round large figures to whole units. Pass { exact: true } for balances and payments,
// where every cent must show.
export function money(value, currency = "USD", { exact = false } = {}) {
  try {
    const n = Number(value || 0);
    return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", { style: "currency", currency, minimumFractionDigits: exact ? 2 : undefined, maximumFractionDigits: exact || Math.abs(n) < 1000 ? 2 : 0 }).format(n);
  } catch {
    return `${currency} ${Number(value || 0).toLocaleString("en-NG")}`;
  }
}

export const compact = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(Number(n || 0));

export function date(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export const METRICS = ["views", "likes", "comments", "shares", "bookmarks", "engagements"];
export const RANGES = [7, 30, 90];
export const parseRange = (v) => (RANGES.includes(Number(v)) ? Number(v) : 30);

// Daily series for each metric over the latest `days`, with the change against the `days`
// before (one 2×days request per metric, split in two), plus the top posts for the window.
// A metric Grade can't report comes back as null, so the UI can say "not reported" honestly.
export async function performance(campaignIds, { days = 30, platform } = {}) {
  const [top, ...series] = await Promise.all([
    grade.analyticsTop(campaignIds, { metric: "views", days, limit: 5, platform }).catch(() => null),
    ...METRICS.map((metric) => grade.analyticsSeries(campaignIds, { metric, days: days * 2, platform }).catch(() => null)),
  ]);
  const metrics = {};
  METRICS.forEach((metric, i) => {
    const all = series[i];
    if (!all) return (metrics[metric] = null);
    const current = all.slice(-days);
    const previous = all.slice(0, Math.max(all.length - days, 0));
    const total = current.reduce((t, p) => t + p.value, 0);
    const before = previous.reduce((t, p) => t + p.value, 0);
    // `previous` is aligned day-for-day with `series` so charts can overlay the earlier period.
    metrics[metric] = { series: current, previous: previous.length === current.length ? previous : null, total, before, change: before > 0 ? (total - before) / before : null };
  });
  const reported = Object.values(metrics).some(Boolean);
  return { metrics, top, reported, days, platform: platform || null };
}

// "What drove this day": the posts that added the most of one metric on a single day.
export const DRIVER_METRICS = ["views", "likes", "comments"];
export async function dayDrivers(campaignIds, { day, metric = "views", platform } = {}) {
  return grade.analyticsTop(campaignIds, { day, metric, platform, limit: 5 }).catch(() => null);
}

// Filters shared by the analytics pages, read from the URL and validated.
// campaign must be one of `allowed` (ownership); day defaults to yesterday (today is incomplete).
export function readFilters(params = {}, allowed = []) {
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const day = /^\d{4}-\d{2}-\d{2}$/.test(params.day || "") && params.day <= yesterday ? params.day : yesterday;
  return {
    days: parseRange(params.range),
    platform: grade.PLATFORMS.includes(params.platform) ? params.platform : null,
    campaign: allowed.includes(params.campaign) ? params.campaign : null,
    day,
    driver: DRIVER_METRICS.includes(params.driver) ? params.driver : "views",
  };
}

// Build a URL that keeps the current filters and applies `changes` (null removes a key).
export function filterHref(path, filters, changes = {}) {
  const next = { range: filters.days, platform: filters.platform, campaign: filters.campaign, day: filters.day, driver: filters.driver, ...changes };
  const q = new URLSearchParams();
  if (next.range && next.range !== 30) q.set("range", next.range);
  if (next.platform) q.set("platform", next.platform);
  if (next.campaign) q.set("campaign", next.campaign);
  if (next.day && next.day !== new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)) q.set("day", next.day);
  if (next.driver && next.driver !== "views") q.set("driver", next.driver);
  const s = q.toString();
  return s ? `${path}?${s}` : path;
}

// Same, limited to the campaigns VGA linked to this client.
export function clientPerformance(user, opts = {}) {
  const owned = user.type === "client" ? user.campaignIds || [] : [];
  const ids = opts.campaign && owned.includes(opts.campaign) ? [opts.campaign] : owned;
  return performance(ids, opts);
}

// Paid receipts grouped into the last `months` calendar months (oldest first), zero-filled.
export function earningsByMonth(receipts, { months = 6 } = {}) {
  const now = new Date();
  const buckets = Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    return { key: `${d.getFullYear()}-${d.getMonth()}`, label: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(d), value: 0 };
  });
  const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]));
  for (const r of receipts) {
    if (!r.payoutDate) continue;
    const d = new Date(r.payoutDate);
    const b = byKey[`${d.getFullYear()}-${d.getMonth()}`];
    if (b) b.value += Number(r.earningsValue || 0);
  }
  return buckets.map(({ label, value }) => ({ label, value }));
}

// "Good morning" in Lagos time, whatever the server's timezone.
export function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Lagos" }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export const percent = (n, digits = 1) => `${(n * 100).toFixed(digits)}%`;

// Creators across the given campaigns, merged by email (one person can be on several campaigns).
export async function campaignCreators(campaignIds) {
  const lists = await Promise.all(campaignIds.map((id) => grade.listCampaignCreators(id).then((r) => r.creators).catch(() => [])));
  const byEmail = new Map();
  for (const cr of lists.flat()) {
    const key = (cr.creatorEmail || cr.campaignCreatorRecordId || "").toLowerCase();
    const prev = byEmail.get(key);
    if (!prev) byEmail.set(key, { ...cr, campaigns: 1 });
    else {
      prev.totalViews = (prev.totalViews || 0) + (cr.totalViews || 0);
      prev.totalPosts = (prev.totalPosts || 0) + (cr.totalPosts || 0);
      prev.pendingValue = (prev.pendingValue || 0) + (cr.pendingValue || 0);
      prev.isVerified = prev.isVerified && cr.isVerified;
      prev.campaigns += 1;
    }
  }
  return [...byEmail.values()].sort((a, b) => (b.totalViews || 0) - (a.totalViews || 0));
}

// Average of a daily series by weekday, Monday first.
export function byWeekday(series) {
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const sums = Array(7).fill(0), counts = Array(7).fill(0);
  for (const p of series || []) {
    const d = (new Date(`${p.date}T12:00:00Z`).getUTCDay() + 6) % 7;
    sums[d] += p.value;
    counts[d] += 1;
  }
  return names.map((label, i) => ({ label, value: counts[i] ? Math.round(sums[i] / counts[i]) : 0 }));
}

// "Friday, 6 November" in Lagos time.
export const todayLong = () => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" }).format(new Date());

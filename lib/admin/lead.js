// Lead-management fields on an enquiry (owner, priority, follow-up date, deal value, tags).
// Shared by server code and client components: keep it free of server-only imports.
import { dayKey } from "./metrics";

export const PRIORITIES = [
  { id: "urgent", label: "Urgent", color: "#b42318", rank: 0 },
  { id: "high", label: "High", color: "#eb6834", rank: 1 },
  { id: "normal", label: "Normal", color: "#5f7a6e", rank: 2 },
  { id: "low", label: "Low", color: "#9aa8a1", rank: 3 },
];
export const PRIORITY_IDS = PRIORITIES.map((p) => p.id);
export const priorityMeta = (id) => PRIORITIES.find((p) => p.id === id) || PRIORITIES[2];

export const CURRENCIES = ["NGN", "USD"];

// Follow-up filter options for the enquiry list.
export const FOLLOW_FILTERS = [
  { id: "", label: "Any follow-up" },
  { id: "due", label: "Due or overdue" },
  { id: "scheduled", label: "Scheduled" },
  { id: "none", label: "No follow-up set" },
];

export const MAX_TAGS = 8;

/** Today's date in Lagos as YYYY-MM-DD, the same format follow-up dates are stored in. */
export const todayKey = (now = new Date()) => dayKey(now);

// Converted and archived enquiries need no follow-up, whatever date is left on them.
export const isOpen = (e) => e.status !== "converted" && e.status !== "archived";

/** "overdue", "today", "upcoming" or null. */
export function followState(e, today = todayKey()) {
  if (!e.followUpOn || !isOpen(e)) return null;
  if (e.followUpOn < today) return "overdue";
  if (e.followUpOn === today) return "today";
  return "upcoming";
}

const moneyFmt = {};
export function fmtMoney(value, currency = "NGN", { compact = false } = {}) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  const key = `${currency}:${compact}`;
  moneyFmt[key] ||= new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: compact ? 1 : 0,
    ...(compact && { notation: "compact" }),
  });
  return moneyFmt[key].format(Number(value));
}

/** Parse "launch, Q1 , fintech" into at most MAX_TAGS short lower-case tags. */
export function parseTags(raw) {
  const seen = new Set();
  for (const t of String(raw || "").split(",")) {
    const tag = t.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\-_.&]/g, "").slice(0, 24);
    if (tag) seen.add(tag);
    if (seen.size >= MAX_TAGS) break;
  }
  return [...seen];
}

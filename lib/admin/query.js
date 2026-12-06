// Shared list filtering for the enquiries table and its CSV export, so both always agree.
import { followState, priorityMeta, todayKey } from "./lead";
import { INTENT_ORDER } from "./metrics";

export const PAGE_SIZE = 20;

export const SORTS = [
  { id: "", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "followup", label: "Follow-up date" },
  { id: "priority", label: "Priority" },
  { id: "value", label: "Deal value" },
];

export function filterEnquiries(list, { intent, status, q, sort, owner, priority, follow, tag } = {}, today = todayKey()) {
  const query = (q || "").trim().toLowerCase();
  const rows = list.filter((e) => {
    if (intent === "brand" ? e.intent !== "proposal" && e.intent !== "call" : INTENT_ORDER.includes(intent) && e.intent !== intent) return false;
    if (status && status !== "all" && e.status !== status) return false;
    if (!status && e.status === "archived") return false; // archived hidden unless asked for
    if (owner === "none" ? e.owner : owner && e.owner !== owner) return false;
    if (priority && e.priority !== priority) return false;
    if (tag && !(e.tags || []).includes(tag)) return false;
    if (follow) {
      const state = followState(e, today);
      if (follow === "due" && state !== "overdue" && state !== "today") return false;
      if (follow === "scheduled" && !state) return false;
      if (follow === "none" && e.followUpOn) return false;
    }
    if (query) {
      const hay = [e.fullName, e.company, e.email, e.phone, e.role, e.service, e.message, e.owner, ...(e.tags || [])].join(" ").toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
  const newest = (a, b) => b.createdAt.localeCompare(a.createdAt);
  if (sort === "oldest") rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  else if (sort === "followup") rows.sort((a, b) => (a.followUpOn || "9999").localeCompare(b.followUpOn || "9999") || newest(a, b));
  else if (sort === "priority") rows.sort((a, b) => priorityMeta(a.priority).rank - priorityMeta(b.priority).rank || newest(a, b));
  // Values in different currencies aren't converted: NGN deals sort before USD ones, each by size.
  else if (sort === "value") rows.sort((a, b) => (b.dealValue != null) - (a.dealValue != null) || a.dealCurrency.localeCompare(b.dealCurrency) || (b.dealValue ?? 0) - (a.dealValue ?? 0) || newest(a, b));
  else rows.sort(newest);
  return rows;
}

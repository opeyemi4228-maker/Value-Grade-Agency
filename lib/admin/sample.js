// Fictional records for trying the dashboard before real submissions arrive. Every record is
// flagged `sample: true`, labelled "Sample" in the UI, and removable from Settings in one click.
import { randomUUID } from "node:crypto";
import { CAMPAIGN_OPTIONS, CREATOR_SERVICE, SERVICE_OPTIONS } from "@/lib/formOptions";

const SAMPLE_BUDGETS = ["NGN 2m – 5m", "NGN 5m – 15m", "NGN 15m – 40m", "USD 10,000 – 25,000", "Still deciding"];

const OWNERS = ["Amaka O.", "Tolu B.", "Femi A."];
const TAGS = ["fintech", "fmcg", "q1-launch", "referral", "always-on", "telco", "returning"];
const DEAL_NGN = [1_500_000, 2_500_000, 4_000_000, 6_500_000, 9_000_000, 12_000_000, 18_000_000, 25_000_000];

const FIRST = ["Adaeze", "Tunde", "Chioma", "Kemi", "Ifeanyi", "Zainab", "Seun", "Amara", "Bola", "Emeka", "Funmi", "Yusuf", "Ngozi", "Dapo", "Halima", "Obinna", "Temi", "Musa"];
const LAST = ["Okafor", "Adeyemi", "Bello", "Eze", "Nwosu", "Lawal", "Okon", "Balogun", "Ibrahim", "Ogunleye", "Uche", "Danjuma"];
const COMPANIES = ["Northwind Telecom", "Harbour Bank", "Kola Foods", "Brightline Fintech", "Savanna Beverages", "Meridian Media Group", "Palmline Insurance", "Lagoon Mobility", "Atlas Retail", "Crestview Agency", "Greenfield FMCG", "Bluepeak Digital"];
const ROLES = ["Head of Marketing", "Brand Manager", "Growth Lead", "Marketing Director", "Digital Lead", "Account Director"];
const CREATORS = ["Instagram · Lifestyle", "TikTok · Comedy", "YouTube · Tech reviews", "Instagram · Beauty", "TikTok · Finance tips", "X · Football", "YouTube · Food"];
const MESSAGES = {
  proposal: [
    "We're planning a Q1 launch and want 20–30 creators across Lagos and Abuja with verified reporting.",
    "Looking for an always-on creator programme with clear payout records our finance team can audit.",
    "We need a proposal for a regional campaign with KYC-checked creators and weekly reporting.",
  ],
  call: [
    "Would like a 30-minute call to talk through our creator strategy for next year.",
    "Keen to understand how your verification and payout process works before we brief.",
  ],
  general: [
    "Do you work with agencies outside Nigeria? We have clients in Ghana and Kenya.",
    "Can you share a capability deck for our procurement team?",
  ],
  creator: [
    "I create weekly content and have run paid partnerships with two banks. Happy to share analytics.",
    "Mostly short-form video, strong engagement with 18–24 audiences. Looking for long-term briefs.",
  ],
};

// Small seeded PRNG so a reload gives a stable shape within one call.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

// Lead fields for a sample enquiry: brand leads that have moved past "New" get an owner, a priority,
// usually a deal value, and open ones a follow-up date spread around today.
function sampleLead({ r, pick, status, intent, ageDays, now, DAY }) {
  const brand = intent === "proposal" || intent === "call";
  if (status === "new" || status === "archived") return { priority: ageDays < 2 && brand && r() < 0.3 ? "high" : "normal" };
  const roll = r();
  const lead = {
    owner: r() < 0.85 ? pick(OWNERS) : "",
    priority: roll < 0.08 ? "urgent" : roll < 0.3 ? "high" : roll < 0.85 ? "normal" : "low",
    tags: brand ? [pick(TAGS), ...(r() < 0.4 ? [pick(TAGS)] : [])].filter((t, i, a) => a.indexOf(t) === i) : [],
  };
  if (brand && r() < 0.8) {
    const usd = r() < 0.12;
    lead.dealCurrency = usd ? "USD" : "NGN";
    lead.dealValue = usd ? pick([8_000, 12_000, 20_000, 35_000]) : pick(DEAL_NGN);
  }
  if ((status === "contacted" || status === "qualified") && r() < 0.75) {
    const offset = Math.round(r() * 14) - 4; // a few overdue, most upcoming
    lead.followUpOn = new Date(now.getTime() + offset * DAY).toISOString().slice(0, 10);
  }
  return lead;
}

export function sampleData(now = new Date()) {
  const r = rng(now.getUTCFullYear() * 1000 + now.getUTCMonth() * 50 + now.getUTCDate());
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const DAY = 86_400_000;
  const enquiries = [];

  for (let d = 119; d >= 0; d--) {
    const day = new Date(now.getTime() - d * DAY);
    const weekday = day.getUTCDay();
    const trend = 1 + (119 - d) / 160; // gentle growth over the window
    const weekdayLift = weekday === 2 || weekday === 3 ? 1.5 : weekday === 0 || weekday === 6 ? 0.45 : 1;
    const count = Math.round(r() * 2.6 * trend * weekdayLift);
    for (let i = 0; i < count; i++) {
      const roll = r();
      const intent = roll < 0.34 ? "proposal" : roll < 0.56 ? "call" : roll < 0.7 ? "general" : "creator";
      const createdAt = new Date(day.getTime() - Math.floor(r() * 10 * 3600_000)).toISOString();
      const ageDays = d;
      const sr = r();
      const status =
        ageDays < 2 ? "new" : sr < 0.12 ? "new" : sr < 0.4 ? "contacted" : sr < 0.62 ? "qualified" : sr < 0.8 ? "converted" : "archived";
      const name = `${pick(FIRST)} ${pick(LAST)}`;
      const creator = intent === "creator";
      const brief = intent === "proposal" || intent === "call";
      const firstResponseAt = status === "new" ? undefined : new Date(new Date(createdAt).getTime() + (2 + r() * 40) * 3600_000).toISOString();
      enquiries.push({
        id: randomUUID(),
        sample: true,
        createdAt,
        updatedAt: firstResponseAt || createdAt,
        firstResponseAt,
        status,
        emailed: true,
        notes: [],
        intent,
        fullName: name,
        company: creator ? `@${name.split(" ")[0].toLowerCase()}${Math.floor(r() * 90 + 10)}` : intent === "general" && r() < 0.4 ? "" : pick(COMPANIES),
        role: creator ? pick(CREATORS) : pick(ROLES),
        email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
        phone: r() < 0.7 ? `+234 80${Math.floor(r() * 9)} ${Math.floor(100 + r() * 899)} ${Math.floor(1000 + r() * 8999)}` : "",
        service: creator ? CREATOR_SERVICE : brief ? pick(SERVICE_OPTIONS.slice(0, 7)) : r() < 0.5 ? "Other enquiry" : "",
        campaignType: intent === "proposal" ? pick(CAMPAIGN_OPTIONS) : "",
        budget: intent === "proposal" ? pick(SAMPLE_BUDGETS) : "",
        contactMethod: pick(["Email", "Email", "Phone"]),
        message: pick(MESSAGES[intent]),
        ...sampleLead({ r, pick, status, intent, ageDays, now, DAY }),
      });
    }
  }

  const subscribers = [];
  for (let d = 119; d >= 0; d--) {
    const n = r() < 0.55 ? Math.round(r() * 2) : 0;
    for (let i = 0; i < n; i++) {
      const name = `${pick(FIRST)}.${pick(LAST)}`.toLowerCase();
      subscribers.push({
        id: randomUUID(),
        sample: true,
        email: `${name}${Math.floor(r() * 900)}@example.com`,
        createdAt: new Date(now.getTime() - d * DAY - Math.floor(r() * 12 * 3600_000)).toISOString(),
      });
    }
  }

  return { enquiries, subscribers };
}

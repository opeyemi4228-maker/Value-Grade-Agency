// Shared website copy, from the Value Grade Agency Website Handbook (client review edition,
// 2 December 2026), Part 2, trimmed to short lines for a more visual site (the long handbook
// sentences live on How It Works as `body`). Do not add figures, client names or claims here
// without VGA approval. `art` names a spot illustration in components/illustrations/Spot.jsx.
import {
  BadgeCheck,
  BarChart3,
  Building2,
  ClipboardCheck,
  FileSearch,
  Gauge,
  Handshake,
  Landmark,
  Layers,
  LayoutGrid,
  LineChart,
  Megaphone,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Workflow,
} from "lucide-react";
import { links } from "./site";

// Home: "Influencer marketing has a trust problem".
export const problems = [
  {
    title: "What did we buy?",
    art: "brief",
    body: "Agree the deliverable, channel and usage rights first.",
  },
  {
    title: "Who signed it off?",
    art: "approval",
    body: "One named approver and one record, not a lost message.",
  },
  {
    title: "What came of it?",
    art: "chart",
    body: "Decide which result counts before the campaign goes live.",
  },
];

// Home: "One process, from the first brief to the final report".
export const solutionSteps = [
  { key: "find", icon: Search, title: "Find", body: "Match the audience and the assignment to the right creators, affiliates or field partners." },
  { key: "agree", icon: Handshake, title: "Agree", body: "Set the fee, deliverables, usage terms, approval route and evidence required." },
  { key: "execute", icon: Workflow, title: "Execute", body: "Brief the partners, review the work and capture what goes live." },
  { key: "measure", icon: BarChart3, title: "Measure", body: "Check delivery against the brief and compare the available results with the objective." },
];

// Home: "What we do".
export const services = [
  {
    key: "campaigns",
    icon: Megaphone,
    title: "Creator and influencer campaign management",
    body: "We turn a marketing brief into a creator shortlist, content assignments, review dates and a publishing schedule.",
  },
  {
    key: "performance",
    icon: LineChart,
    title: "Performance marketing support",
    body: "We plan trackable links, codes or referral actions around the behaviour you want to measure.",
  },
  {
    key: "payouts",
    icon: Wallet,
    title: "Creator and partner payout administration",
    body: "We bring agreed fees, evidence of delivery and payment approvals together for reconciliation.",
  },
  {
    key: "compliance",
    icon: ShieldCheck,
    title: "Verification, compliance and brand safety",
    body: "We help establish which partner checks, disclosures and content reviews the campaign needs.",
  },
  {
    key: "analytics",
    icon: BarChart3,
    title: "Analytics and campaign reporting",
    body: "We show what ran, what the evidence supports and where the data stops.",
  },
  {
    key: "enterprise",
    icon: LayoutGrid,
    title: "Enterprise programme design",
    body: "We structure recurring creator, ambassador and field-agent programmes around clear responsibilities and review cycles.",
  },
];

// Home: "Who we work with".
export const audiences = [
  {
    icon: Building2,
    title: "Brands",
    art: "building",
    body: "One shared account of what the campaign bought and delivered.",
    cta: "Explore Services for Brands",
    href: "/for-brands",
  },
  {
    icon: Layers,
    title: "Agencies",
    art: "layers",
    body: "Creator sourcing, coordination and reporting for your client brief.",
    cta: "Explore Agency Support",
    href: "/for-agencies",
  },
  {
    icon: Sparkles,
    title: "Creators and performance partners",
    art: "camera",
    body: "Know the assignment, the review and what's needed for payment.",
    cta: "Explore Creator Opportunities",
    href: "/for-creators",
  },
  {
    icon: Landmark,
    title: "Enterprise teams",
    art: "users",
    body: "One brief, approval process and reporting standard across teams.",
    cta: "Discuss an Enterprise Programme",
    href: links.enterprise,
  },
];

// How It Works: the eight stages. The homepage timeline shows the titles only.
export const cycle = [
  {
    icon: FileSearch,
    title: "Brand brief",
    art: "brief",
    short: "Set the objective, the work and how success is measured.",
    body: "Tell us who you want to reach, what you want them to do and when. Together we set the objective, delivery requirements, review owners and measures of success.",
  },
  {
    icon: Users,
    title: "Creator matching",
    art: "match",
    short: "Shortlist partners by audience fit, style and channel.",
    body: "We consider audience fit, content style, channel and campaign requirements. You review the proposed partners and agree the terms and assignments before activation.",
  },
  {
    icon: Workflow,
    title: "Campaign execution",
    art: "megaphone",
    short: "Creators work from the brief; drafts go to the named approver.",
    body: "Creators work from the agreed brief. Drafts go to the named approver, changes are recorded and partners publish or activate on the agreed channels.",
  },
  {
    icon: Gauge,
    title: "Analytics verification",
    art: "link",
    short: "Check publication evidence and the available platform data.",
    body: "We check publication evidence and available platform or referral data. For a sign-up campaign, a creator's link may establish a click. Confirming a completed sign-up also requires a corresponding record from the destination.",
  },
  {
    icon: ClipboardCheck,
    title: "Invoice and approval",
    art: "receipt",
    short: "Agreed fees and the delivery record go forward for review.",
    body: "The agreed fees and delivery record go forward for review. If an item is missing or disputed, we identify it so the relevant team can resolve it.",
  },
  {
    icon: Wallet,
    title: "Partner payouts",
    art: "payout",
    short: "Payment follows approval, tied back to the partner and assignment.",
    body: "Once the required approvals and funding are in place, payment follows the agreed arrangement. The payout record ties the payment back to the partner and assignment.",
  },
  {
    icon: LineChart,
    title: "Performance review",
    art: "chart",
    short: "Compare results with the objective and explain any gaps.",
    body: "We compare results with the original objective and explain gaps in the evidence. Where sales value and cost data are available, we agree the basis for assessing return.",
  },
  {
    icon: RefreshCw,
    title: "Optimisation",
    art: "refresh",
    short: "Decide what to repeat, change or stop next round.",
    body: "Use the review to decide what to repeat, change or stop. That might mean a different partner mix, a clearer call to action or better tracking at the destination.",
  },
];

// Home: "Built for accountability", one tile per sentence of the approved paragraph.
export const accountability = [
  {
    icon: BadgeCheck,
    title: "Who is taking part",
    art: "shield",
    body: "Creator verification and know-your-customer checks.",
  },
  {
    icon: ShieldCheck,
    title: "What can run",
    art: "search",
    body: "Compliance and brand-safety reviews before anything goes live.",
  },
  {
    icon: Receipt,
    title: "A trail to follow",
    art: "receipt",
    body: "Payment records, tax-documentation support and reporting.",
  },
];

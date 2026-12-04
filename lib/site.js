// Central site configuration. Values marked TODO need confirmation from VGA.

// Treats a run of six or more zeros (e.g. +234 000 000 0000) as a placeholder, returning null.
function real(value) {
  return value && !/0{6,}/.test(value.replace(/\D/g, "")) ? value : null;
}

export const site = {
  name: "Value Grade Agency",
  shortName: "VGA",
  // Canonical origin. Set NEXT_PUBLIC_SITE_URL in production; Vercel's production domain is the fallback.
  url: (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "http://localhost:3000").replace(/\/$/, ""),
  description:
    "Plan creator, influencer and affiliate campaigns in Nigeria with clear briefs, verified delivery, performance reporting and organised partner payouts.",
  // Footer description (Website Handbook, Part 3).
  tagline: "We help brands and agencies in Nigeria run creator campaigns they can account for, from the first brief to the final report.",
  email: "hello@valuegradeagency.com",
  // TODO(VGA): add the real phone number and WhatsApp link. Placeholder values (all zeros) are
  // hidden everywhere on the site automatically, so nothing fake is ever published.
  phone: real("+234 000 000 0000"),
  whatsapp: real("https://wa.me/2340000000000"),
  address: "Lagos, Nigeria",
  city: "Lagos",
  timeZone: "Africa/Lagos",
  // TODO(VGA): add profile URLs (e.g. https://www.linkedin.com/company/value-grade-agency).
  // A link without a profile path is treated as a placeholder and not shown.
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "X", href: "https://x.com/" },
  ].filter((s) => /^https?:\/\/[^/]+\/[^/?#]+/.test(s.href)),
};

// External scheduler (Calendly, Cal.com, etc.). When it is not set, the Contact page booking
// section shows a callback form instead ("Request a Strategy Call").
export const schedulerUrl = process.env.NEXT_PUBLIC_BOOKING_URL || "";

// Button destinations (Website Handbook, Part 4 §3). `service` preselects a Service interest
// option on the Contact page form; the hash scrolls to the right section.
export const links = {
  booking: "/contact#booking",
  proposal: "/contact#proposal",
  enquiry: "/contact#enquiry",
  creatorEnquiry: "/contact?service=creator#enquiry",
  agencyBrief: "/contact?service=agency#proposal",
  enterprise: "/contact?service=enterprise#proposal",
  campaignRequirements: "/contact?service=compliance#proposal",
};

// Kept for existing imports.
export const bookingUrl = links.booking;
export const proposalUrl = links.proposal;

// Header navigation, in the same order on desktop and mobile. The three audience pages sit
// under one "Who We Work With" menu (same name as the footer group). `blurb` is approved copy
// from the homepage "Who we work with" section.
export const audienceNav = {
  label: "Who We Work With",
  items: [
    {
      href: "/for-brands",
      label: "For Brands",
      blurb: "Give your marketing, procurement and finance teams a shared account of what the campaign bought and what it delivered.",
      cta: "Explore Services for Brands",
    },
    {
      href: "/for-agencies",
      label: "For Agencies",
      blurb: "Add creator sourcing, coordination and reporting to a client brief, with the client relationship and sign-off route agreed at the start.",
      cta: "Explore Agency Support",
    },
    {
      href: "/for-creators",
      label: "For Creators",
      blurb: "Understand the assignment, how your work will be reviewed and what you need to submit for payment.",
      cta: "Explore Creator Opportunities",
    },
  ],
};

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  audienceNav,
  { href: "/how-it-works", label: "How It Works" },
  { href: "/compliance-and-trust", label: "Compliance and Trust" },
  { href: "/contact", label: "Contact" },
];

// Thin strip above the header. Not part of the approved copy, so it is off.
export const announcement = null;

// Footer link groups (Website Handbook, Part 4 §2). `cookieSettings` renders the button that
// reopens the cookie preference panel.
export const footerNav = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About" },
      { href: "/how-it-works", label: "How It Works" },
      { href: "/compliance-and-trust", label: "Compliance and Trust" },
    ],
  },
  {
    title: "Who we work with",
    links: [
      { href: "/for-brands", label: "For Brands" },
      { href: "/for-agencies", label: "For Agencies" },
      { href: "/for-creators", label: "For Creators" },
    ],
  },
  {
    title: "Get in touch",
    links: [
      { href: "/contact", label: "Contact" },
      { href: links.booking, label: "Book a Strategy Call" },
      { href: links.proposal, label: "Request a Proposal" },
    ],
  },
  {
    title: "Legal and privacy",
    links: [
      { href: "/privacy-policy", label: "Privacy Policy" },
      { href: "/cookie-policy", label: "Cookie Policy" },
      { cookieSettings: true, label: "Cookie Settings" },
      { href: "/terms-of-use", label: "Terms of Use" },
    ],
  },
];

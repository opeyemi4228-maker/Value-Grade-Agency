// Form options shared by the contact forms (client) and their API route (server).
// Wording from the Website Handbook, Part 4 §4.

export const SERVICE_OPTIONS = [
  "Creator campaign management",
  "Performance marketing and tracking",
  "Payout administration",
  "Compliance and brand safety",
  "Reporting and analytics",
  "Enterprise programme design",
  "Agency campaign support",
  "Creator or affiliate opportunity",
  "Other enquiry",
];

export const CREATOR_SERVICE = "Creator or affiliate opportunity";

// Short keys for links that preselect a service (?service=agency). `form` is the Contact page
// form that opens with it.
export const SERVICE_PRESETS = {
  campaigns: { service: "Creator campaign management", form: "proposal" },
  performance: { service: "Performance marketing and tracking", form: "proposal" },
  payouts: { service: "Payout administration", form: "proposal" },
  compliance: { service: "Compliance and brand safety", form: "proposal" },
  reporting: { service: "Reporting and analytics", form: "proposal" },
  enterprise: { service: "Enterprise programme design", form: "proposal" },
  agency: { service: "Agency campaign support", form: "proposal" },
  creator: { service: CREATOR_SERVICE, form: "enquiry" },
  other: { service: "Other enquiry", form: "enquiry" },
};

export const CAMPAIGN_OPTIONS = [
  "Product launch",
  "Awareness",
  "Acquisition or referrals",
  "Ambassador programme",
  "Field activation",
  "Other",
  "Still deciding",
];

export const CONTACT_METHODS = ["Email", "Phone"];

// Stored enquiry types, used by the admin dashboard. The Contact page forms map onto them:
// proposal form → proposal, callback form → call, enquiry form → general or creator.
export const INTENTS = ["proposal", "call", "general", "creator"];

// Visitor-facing validation messages (Website Handbook, Part 4 §4).
export const MESSAGES = {
  fullName: "Enter your full name.",
  emailMissing: "Enter your email address.",
  emailInvalid: "Check your email address. It should look like name@example.com.",
  phone: "Enter a phone number with its country code, or select Email.",
  message: "Add a short message so we know how to help.",
  several: "Please check the highlighted fields.",
  failed: "Your message could not be sent. Your entries are still here. Please try again.",
};

export const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;
// A phone number with its country code, e.g. +234 803 123 4567.
export const PHONE_RE = /^\+[\d\s()-]{7,20}$/;

// Shared by the browser (to show errors beside each field) and the API route.
export function enquiryErrors({ fullName, email, contactMethod, phone, message }) {
  const errors = {};
  if (!fullName) errors.fullName = MESSAGES.fullName;
  if (!email) errors.email = MESSAGES.emailMissing;
  else if (!EMAIL_RE.test(email)) errors.email = MESSAGES.emailInvalid;
  if ((contactMethod === "Phone" || phone) && !PHONE_RE.test(phone)) errors.phone = MESSAGES.phone;
  if (!message) errors.message = MESSAGES.message;
  return errors;
}

// Business and policy details for the Privacy Policy, Cookie Policy and Terms of Use
// (Website Handbook, Part 3). VGA must supply or approve every value before launch.
//
// A value left as null is shown on the page as a highlighted [placeholder], and
// `npm run check:production` lists it as a warning. Keep this file free of imports so
// scripts/check-production.mjs can read it directly.

export const legal = {
  // Who is responsible (Privacy Policy, Terms of Use).
  legalName: null, // Full registered legal name, e.g. "Value Grade Agency Limited"
  businessAddress: null, // Full business address
  privacyEmail: null, // Monitored privacy email address
  businessEmail: null, // Monitored business email address (Terms of Use concerns)
  dataProtectionOfficer: null, // Contact details, or "Not applicable" if VGA has no DPO

  // One effective date per policy, as shown on the page, e.g. "15 January 2027".
  effective: {
    privacy: null,
    cookies: null,
    terms: null,
  },

  // Privacy Policy: where information is processed. Name each active provider's processing
  // location; for transfers outside Nigeria give the destination, the transfer basis or
  // safeguard, and how a visitor can find out more.
  processingLocations: null,

  // Privacy Policy: retention periods, worded as they should appear.
  retention: {
    enquiries: null, // Period after the enquiry closes
    proposals: null, // Period after the last contact or decision on the proposal
    creators: null, // Period after review, including any agreed period for future briefs
    logs: null, // Period from collection
    marketing: null, // Period during subscription, and for withdrawal or suppression records
    privacyRequests: null, // Period after the request is resolved
  },

  // Privacy Policy: set to true once VGA confirms the website makes no solely automated
  // decisions with a legal or similarly significant effect. If any such process runs,
  // leave this false and replace the Automated decisions section text instead.
  noAutomatedDecisions: false,

  // Cookie Policy: BitLayerX completes the inventory in lib/cookies.js from the finished
  // website, then sets this to true.
  cookieInventoryVerified: false,
};

// Every required value that is still missing, as readable labels.
export function missingLegalDetails(l = legal) {
  const checks = [
    [l.legalName, "Full registered legal name"],
    [l.businessAddress, "Business address"],
    [l.privacyEmail, "Privacy email address"],
    [l.businessEmail, "Business email address"],
    [l.dataProtectionOfficer, "Data protection officer (or 'Not applicable')"],
    [l.effective.privacy, "Privacy Policy effective date"],
    [l.effective.cookies, "Cookie Policy effective date"],
    [l.effective.terms, "Terms of Use effective date"],
    [l.processingLocations, "Processing locations and transfers"],
    [l.retention.enquiries, "Retention: general enquiries"],
    [l.retention.proposals, "Retention: proposal and strategy-call records"],
    [l.retention.creators, "Retention: creator enquiries"],
    [l.retention.logs, "Retention: security and diagnostic logs"],
    [l.retention.marketing, "Retention: marketing subscriptions"],
    [l.retention.privacyRequests, "Retention: privacy requests"],
    [l.noAutomatedDecisions, "Automated decisions confirmation"],
    [l.cookieInventoryVerified, "Cookie inventory verified against the live site"],
  ];
  return checks.filter(([value]) => !value).map(([, label]) => label);
}

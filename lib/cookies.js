// Cookie and browser-storage inventory for the Cookie Policy and the cookie banner
// (Website Handbook, Part 3). Built from the code in this repository: BitLayerX must check it
// against the finished website and then set legal.cookieInventoryVerified in lib/legal.js.
// A null field is shown on the policy page as a [placeholder].

export const analyticsId = process.env.NEXT_PUBLIC_GA_ID || "";
export const turnstileEnabled = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

// The only optional category. It is offered only when Google Analytics is configured.
export const optionalCategories = analyticsId
  ? [
      {
        key: "analytics",
        title: "Audience measurement",
        provider: "Google Analytics",
        purpose: "measure which pages people visit and which campaign links bring them to the site",
      },
    ]
  : [];

export const hasOptionalTools = optionalCategories.length > 0;

export function cookieInventory() {
  return [
    {
      name: "vga-consent (browser storage)",
      owner: "Value Grade Agency",
      purpose: "Remembers the cookie choices you made, so the banner does not reappear on every visit.",
      category: "Necessary",
      duration: "Until you change your choice or clear your browser storage",
    },
    {
      name: "vga_splash_seen (browser storage)",
      owner: "Value Grade Agency",
      purpose: "Shows the opening animation only once per visit.",
      category: "Necessary",
      duration: "Browser session",
    },
    {
      name: "vga-help-dismissed (browser storage)",
      owner: "Value Grade Agency",
      purpose: "Remembers that you closed the help prompt during this visit.",
      category: "Necessary",
      duration: "Browser session",
    },
    turnstileEnabled && {
      name: "Cloudflare Turnstile",
      owner: "Cloudflare",
      purpose: "Protects the website forms against automated and fraudulent submissions.",
      category: "Necessary",
      duration: null,
    },
    {
      name: "vga_session",
      owner: "Value Grade Agency",
      purpose: "Keeps you signed in to the client portal. Set only when you log in.",
      category: "Necessary",
      duration: "30 days, or until you log out",
    },
    {
      name: "vga_admin",
      owner: "Value Grade Agency",
      purpose: "Keeps VGA staff signed in to the admin panel. Set only for staff who log in.",
      category: "Necessary",
      duration: "12 hours, or until log out",
    },
    analyticsId && {
      name: "_ga, _ga_<ID>",
      owner: "Google",
      purpose: "Distinguishes visitors and sessions so we can measure which pages people visit and which campaign links bring them to the site.",
      category: "Optional: audience measurement",
      duration: "2 years",
    },
  ].filter(Boolean);
}

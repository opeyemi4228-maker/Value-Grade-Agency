import { site } from "@/lib/site";

// Public, indexable pages only. Bump UPDATED when page content changes meaningfully.
const UPDATED = new Date("2026-12-04");
const routes = [
  ["", 1, "weekly"],
  ["/for-brands", 0.9, "monthly"],
  ["/for-agencies", 0.9, "monthly"],
  ["/for-creators", 0.9, "monthly"],
  ["/how-it-works", 0.8, "monthly"],
  ["/compliance-and-trust", 0.8, "monthly"],
  ["/about", 0.7, "monthly"],
  ["/contact", 0.7, "yearly"],
  ["/login", 0.3, "yearly"],
  ["/privacy-policy", 0.2, "yearly"],
  ["/cookie-policy", 0.2, "yearly"],
  ["/terms-of-use", 0.2, "yearly"],
];

export default function sitemap() {
  return routes.map(([path, priority, changeFrequency]) => ({
    url: `${site.url}${path}`,
    lastModified: UPDATED,
    changeFrequency,
    priority,
  }));
}

// Redirect targets taken from user input (?next=…) must stay on this site.
//
// Checking the raw string isn't enough: browsers strip tabs and newlines from URLs and treat "\" as
// "/", so "/\t/evil.com" or "/\\evil.com" become "//evil.com" (another site). Parsing the value the
// way a browser would and requiring the same origin closes those gaps.
const BASE = "http://local.invalid";

export function safeRedirect(value, fallback, prefix = "/") {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  try {
    const url = new URL(value, BASE);
    if (url.origin !== BASE) return fallback;
    const path = url.pathname + url.search + url.hash;
    const scoped = prefix === "/" || path === prefix || /^[/?#]/.test(path.slice(prefix.length));
    return path.startsWith(prefix) && scoped ? path : fallback;
  } catch {
    return fallback;
  }
}

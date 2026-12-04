import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

// In the App Router a layout and its page render in parallel, so a redirect in the layout does not
// stop the page from rendering and streaming its data. Every signed-in page must check for itself.

function pages(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return pages(full);
    return name === "page.jsx" || name === "page.js" ? [full] : [];
  });
}

// Pages that only redirect or 404 and render no data.
const NO_DATA = /^\s*(redirect|notFound)\(/m;

test("every admin page checks the admin session itself", () => {
  const missing = pages("app/admin/(panel)").filter((f) => {
    const src = readFileSync(f, "utf8");
    return !/await requireAdmin\(\)/.test(src) && !NO_DATA.test(src);
  });
  assert.deepEqual(missing, []);
});

test("every portal page checks the signed-in user itself", () => {
  const missing = pages("app/dashboard").filter((f) => {
    const src = readFileSync(f, "utf8");
    return !/await (requirePortal|requireUser)\(/.test(src) && !NO_DATA.test(src);
  });
  assert.deepEqual(missing, []);
});

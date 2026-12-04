// Test-only module resolution matching Next's: "@/..." points at the project root, and relative
// imports may omit ".js". Registered by tests/register.mjs.
const ROOT = new URL("../", import.meta.url);

export async function resolve(specifier, context, next) {
  if (/^next\/[^.]+$/.test(specifier)) specifier += ".js";
  if (specifier.startsWith("@/")) specifier = new URL(specifier.slice(2), ROOT).href;
  try {
    return await next(specifier, context);
  } catch (err) {
    if (!["ERR_MODULE_NOT_FOUND", "ERR_UNSUPPORTED_DIR_IMPORT"].includes(err.code) || !/^(\.|\/|file:)/.test(specifier)) throw err;
    for (const suffix of [".js", "/index.js"]) {
      try {
        return await next(specifier + suffix, context);
      } catch {}
    }
    throw err;
  }
}

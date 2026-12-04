// Run with deployment environment variables, before routing production traffic.
import { missingLegalDetails } from "../lib/legal.js";

const env = process.env;
const buildGate = process.argv.includes("--vercel-build");
if (buildGate && env.VERCEL_ENV !== "production") process.exit(0);
const errors = [];
for (const key of ["NEXT_PUBLIC_SITE_URL", "DATABASE_URL", "RESEND_API_KEY", "FORMS_TO_EMAIL", "FORMS_FROM_EMAIL", "ADMIN_PASSWORD", "ADMIN_SESSION_SECRET", "CRON_SECRET", "GRADE_BASE_URL", "GRADE_APP_ID", "GRADE_API_KEY"]) {
  if (!env[key]?.trim()) errors.push(`${key} is required`);
}
for (const key of ["NEXT_PUBLIC_SITE_URL", "GRADE_BASE_URL"]) {
  try {
    const url = new URL(env[key]);
    if (url.protocol !== "https:" || url.username || url.password || url.hostname === "localhost") throw new Error();
  } catch { errors.push(`${key} must be a public HTTPS URL without credentials`); }
}
try {
  if (!["postgres:", "postgresql:"].includes(new URL(env.DATABASE_URL).protocol)) throw new Error();
} catch { errors.push("DATABASE_URL must be a Postgres URL"); }
for (const [key, min] of [["ADMIN_PASSWORD", 12], ["ADMIN_SESSION_SECRET", 32], ["CRON_SECRET", 32]]) {
  if ((env[key]?.length || 0) < min) errors.push(`${key} must contain at least ${min} characters`);
}
if (env.ENABLE_DEMO_LOGIN === "true") errors.push("ENABLE_DEMO_LOGIN must be disabled for live traffic");
if (env.DATABASE_SSL === "no-verify") errors.push("Database certificate verification must be enabled");
if (Boolean(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) !== Boolean(env.TURNSTILE_SECRET_KEY)) errors.push("Both Turnstile keys must be configured together");
if (env.DATABASE_POOL_MAX && (!/^\d+$/.test(env.DATABASE_POOL_MAX) || Number(env.DATABASE_POOL_MAX) < 1 || Number(env.DATABASE_POOL_MAX) > 20)) errors.push("DATABASE_POOL_MAX must be an integer from 1 to 20");
if (env.GRADE_IDEMPOTENCY_TTL_SECONDS && (!/^\d+$/.test(env.GRADE_IDEMPOTENCY_TTL_SECONDS) || Number(env.GRADE_IDEMPOTENCY_TTL_SECONDS) < 120)) errors.push("GRADE_IDEMPOTENCY_TTL_SECONDS must be a confirmed retention of at least 120 seconds");
// Policy details VGA still has to supply (lib/legal.js). A warning, not a failure: the policy
// pages show highlighted [placeholders] until each value is filled in.
const legalGaps = missingLegalDetails();
if (legalGaps.length) {
  console.warn(`Warning: the policy pages still show placeholders for:\n${legalGaps.map((g) => `- ${g}`).join("\n")}\nFill them in lib/legal.js once VGA approves the text.`);
}
if (!env.NEXT_PUBLIC_BOOKING_URL) console.warn("Warning: NEXT_PUBLIC_BOOKING_URL is not set, so Book a Strategy Call shows the callback form.");
if (errors.length) {
  console.error(`Production configuration failed:\n${errors.map((e) => `- ${e}`).join("\n")}`);
  process.exitCode = 1;
} else console.log("Production configuration passed. Verify live services and backups before launch.");

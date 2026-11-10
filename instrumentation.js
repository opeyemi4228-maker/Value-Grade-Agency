// Runs once when a server instance starts. In production it checks the configuration and logs a
// clear warning for anything missing, so a bad deploy shows up in the logs straight away instead
// of as a confusing failure later (a sign-up email that never arrives, an admin that can't log in).
export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  const env = process.env;
  const problems = [];

  if (!env.NEXT_PUBLIC_SITE_URL) problems.push("NEXT_PUBLIC_SITE_URL is not set: canonical URLs and email links fall back to the host's default domain.");
  if (!env.DATABASE_URL) problems.push("DATABASE_URL is not set: accounts and submissions use the embedded database, which does not persist on serverless hosting.");
  if (!env.RESEND_API_KEY || !env.FORMS_FROM_EMAIL || !env.FORMS_TO_EMAIL) problems.push("RESEND_API_KEY, FORMS_FROM_EMAIL and FORMS_TO_EMAIL are required: without them no form, verification or password-reset email is sent.");
  if (!env.ADMIN_PASSWORD) problems.push("ADMIN_PASSWORD is not set: /admin cannot be used.");
  else if (env.ADMIN_PASSWORD.length < 12) problems.push("ADMIN_PASSWORD is shorter than 12 characters. Use a long, random password.");
  if (env.ADMIN_PASSWORD && (!env.ADMIN_SESSION_SECRET || env.ADMIN_SESSION_SECRET.length < 32)) problems.push("ADMIN_SESSION_SECRET should be a random string of 32+ characters (openssl rand -hex 32).");
  if (!(env.GRADE_BASE_URL && env.GRADE_APP_ID && env.GRADE_API_KEY)) problems.push("Grade keys are not set: the client and creator portal is running in demo mode with sample data.");
  if (!env.VERCEL && !env.TRUSTED_IP_HEADER) problems.push("TRUSTED_IP_HEADER is not set: rate limits use the last x-forwarded-for entry, which is only trustworthy behind exactly one reverse proxy. Behind Cloudflare set it to cf-connecting-ip.");
  if (!env.CRON_SECRET) problems.push("CRON_SECRET is not set: the scheduled job (/api/cron/run) refuses every call, so email retries and payment checks only run as a fallback after normal traffic.");
  if (env.DATABASE_URL && !/pool|pgbouncer|-pooler/i.test(env.DATABASE_URL) && env.VERCEL) problems.push("DATABASE_URL doesn't look like a pooled connection string. On serverless hosting use the provider's pooled URL so connections aren't exhausted.");
  if (env.ENABLE_DEMO_LOGIN === "true") problems.push("ENABLE_DEMO_LOGIN=true: anyone can open the demo portal with the published demo credentials.");

  for (const p of problems) console.warn(`[config] ${p}`);
}

// One structured line per server error, with the digest people see on the error page,
// so a support report ("Reference: 12345") can be matched to the log entry.
export async function onRequestError(err, request, context) {
  const digest = typeof err === "object" && err !== null && "digest" in err ? String(err.digest) : undefined;
  console.error(
    JSON.stringify({
      level: "error",
      digest,
      message: err instanceof Error ? err.message : String(err),
      method: request.method,
      path: String(request.path).split("?")[0], // query strings can hold one-time email tokens
      route: context.routePath,
      kind: context.routeType,
    }),
  );
}

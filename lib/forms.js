// Server-only helpers shared by the form API routes.
import "server-only";

import { CAMPAIGN_OPTIONS, CONTACT_METHODS, CREATOR_SERVICE, EMAIL_RE, INTENTS, SERVICE_OPTIONS, enquiryErrors } from "./formOptions";
import { ipFrom } from "./ratelimit";
import { escapeHtml } from "./email";
import { sendOrQueue } from "./outbox";

export { rateLimited } from "./ratelimit";

export function clientIp(request) {
  return ipFrom(request.headers);
}

// Trimmed, length-capped text with control characters removed. Postgres rejects strings containing
// NUL (\u0000), so without this a crafted value turns into a server error. Single-line fields also
// lose line breaks, so a name can't smuggle extra lines into an email subject or a CSV row.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u2028\u2029]/g;
export function clean(value, max = 200, { multiline = false } = {}) {
  if (typeof value !== "string") return "";
  let v = value.replace(CONTROL, "");
  v = multiline ? v.replace(/\r\n?/g, "\n") : v.replace(/[\r\n\t]+/g, " ");
  return v.trim().slice(0, max);
}

/**
 * Read a small JSON object from a public form endpoint, or null.
 * Requiring application/json means a cross-site page can't post here with a plain HTML form
 * (browsers must send a CORS preflight for JSON, which this site doesn't answer), and the size
 * cap stops a huge body from being buffered and parsed.
 */
export async function readJsonBody(request, maxBytes = 32_000) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return null;
  if (Number(request.headers.get("content-length") || 0) > maxBytes) return null;
  try {
    // Stream with a running total, so a chunked body without content-length can't exceed the cap either.
    const reader = request.body?.getReader();
    if (!reader) return null;
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export function isEmail(value) {
  return EMAIL_RE.test(value);
}

// The Contact page sends `form` (proposal, enquiry or callback). Older clients send `intent`.
const FORM_INTENT = { proposal: "proposal", callback: "call" };

export function validateEnquiry(body) {
  const service = clean(body.service, 120);
  const intent = FORM_INTENT[body.form]
    || (body.form === "enquiry" ? (service === CREATOR_SERVICE ? "creator" : "general") : null)
    || (INTENTS.includes(body.intent) ? body.intent : "general");
  const data = {
    intent,
    fullName: clean(body.fullName, 120),
    company: clean(body.company, 160),
    role: clean(body.role, 120),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 40),
    service,
    campaignType: intent === "proposal" ? clean(body.campaignType, 120) : "",
    message: clean(body.message, 4000, { multiline: true }),
    contactMethod: clean(body.contactMethod, 20) || "Email",
    budget: intent === "proposal" ? clean(body.budget, 80) : "",
  };

  const errors = enquiryErrors(data);
  if (!CONTACT_METHODS.includes(data.contactMethod)) errors.contactMethod = "Choose Email or Phone.";
  if (data.service && !SERVICE_OPTIONS.includes(data.service)) errors.service = "Choose a service from the list.";
  if (data.campaignType && !CAMPAIGN_OPTIONS.includes(data.campaignType)) errors.campaignType = "Choose a campaign type from the list.";

  return { data, errors };
}

export function looksLikeBot(body) {
  if (body.company_website) return true; // honeypot
  const started = Number(body._t);
  return Number.isFinite(started) && started > 0 && Date.now() - started < 2500; // submitted implausibly fast
}

export async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token || typeof token !== "string") return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: String(token).slice(0, 2048), ...(ip !== "unknown" && { remoteip: ip }) }),
      signal: AbortSignal.timeout(8_000),
    });
    const data = await res.json();
    return Boolean(data.success);
  } catch {
    return false;
  }
}


export async function sendMail({ subject, fields, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.FORMS_TO_EMAIL;
  const from = process.env.FORMS_FROM_EMAIL;

  if (!apiKey || !to || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[forms] Email not configured. Would send "${subject}":`, fields);
      return true;
    }
    console.error("[forms] RESEND_API_KEY, FORMS_TO_EMAIL and FORMS_FROM_EMAIL must be set in production.");
    return false;
  }

  const rows = Object.entries(fields)
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#555;vertical-align:top">${escapeHtml(k)}</td><td style="padding:6px 12px;white-space:pre-wrap">${escapeHtml(v || "—")}</td></tr>`)
    .join("");
  const text = Object.entries(fields).map(([k, v]) => `${k}: ${v || "—"}`).join("\n");

  return sendOrQueue(
    {
      from,
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      reply_to: replyTo,
      subject: subject.replace(/[\r\n]+/g, " "),
      text,
      html: `<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows}</table>`,
    },
    "form notification",
  );
}

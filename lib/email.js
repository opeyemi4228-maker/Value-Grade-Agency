// Branded transactional emails to portal users (verification, password reset, account activated),
// sent through Resend. Without Resend in development, the email is printed to the terminal instead.
import "server-only";

import { sendOrQueue } from "./outbox";

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// The branded HTML every portal email uses. Exported so the admin can preview it.
export function userEmailHtml({ name, lead, button, url, note }) {
  const cta = button && url
    ? `<p><a href="${escapeHtml(url)}" style="display:inline-block;background:#FF6A00;color:#011C13;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${escapeHtml(button)}</a></p>`
    : "";
  return `<div style="font-family:Arial,sans-serif;font-size:15px;color:#002F1F;max-width:480px">
  <p style="font-weight:bold;letter-spacing:2px">VALUE GRADE AGENCY</p>
  <p>Hi ${escapeHtml(name || "there")},</p>
  <p>${escapeHtml(lead)}</p>
  ${cta}
  ${note ? `<p style="color:#557">${escapeHtml(note)}</p>` : ""}
  ${url ? `<p style="color:#557;font-size:12px">Or paste this link into your browser:<br>${escapeHtml(url)}</p>` : ""}
</div>`;
}

/**
 * @param {{ to: string, name?: string, subject: string, lead: string, button?: string, url?: string, note?: string }} email
 * @returns {Promise<boolean>} whether the email was accepted for delivery
 */
export async function sendUserEmail({ to, name, subject, lead, button, url, note }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.FORMS_FROM_EMAIL;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[email] Not configured. "${subject}" to ${to}${url ? `: ${url}` : ""}`);
      return true;
    }
    console.error("[email] RESEND_API_KEY and FORMS_FROM_EMAIL must be set in production.");
    return false;
  }

  const html = userEmailHtml({ name, lead, button, url, note });
  const text = [lead, button && url ? `${button}: ${url}` : url, note].filter(Boolean).join("\n\n");

  return sendOrQueue({ from, to: [to], subject, html, text }, subject);
}

// Single-use email tokens for verification and password reset, plus the emails that carry them.
import "server-only";

import { one, transaction } from "../db";
import { site } from "../site";
import { sendUserEmail } from "../email";
import { newToken, sha256 } from "./crypto";

const TTL = { verify: 48 * 3_600_000, reset: 60 * 60_000 };

export async function issueToken(userId, kind) {
  if (!Object.hasOwn(TTL, kind)) throw new Error("Invalid token kind");
  const token = newToken();
  await transaction(async (tx) => {
    await tx.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [userId]);
    await tx.query("UPDATE auth_tokens SET used_at = now() WHERE user_id = $1 AND kind = $2 AND used_at IS NULL", [userId, kind]);
    await tx.query("INSERT INTO auth_tokens (id_hash, user_id, kind, expires_at) VALUES ($1, $2, $3, $4)", [sha256(token), userId, kind, new Date(Date.now() + TTL[kind])]);
  });
  return token;
}

// Marks the token used and returns its user id, or null if invalid / expired / used.
export async function consumeToken(token, kind) {
  if (!token || typeof token !== "string" || token.length > 100) return null;
  const row = await one(
    `UPDATE auth_tokens SET used_at = now()
     WHERE id_hash = $1 AND kind = $2 AND used_at IS NULL AND expires_at > now()
     RETURNING user_id`,
    [sha256(token), kind],
  );
  return row?.user_id || null;
}

const COPY = {
  verify: {
    subject: "Confirm your email for Value Grade Agency",
    lead: "Confirm your email to finish setting up your Value Grade Agency account.",
    button: "Confirm email",
    note: "This link expires in 48 hours.",
    path: "/verify-email",
  },
  reset: {
    subject: "Reset your Value Grade Agency password",
    lead: "We received a request to reset your password. If it wasn't you, you can ignore this email.",
    button: "Reset password",
    note: "This link expires in 1 hour and can be used once.",
    path: "/reset-password",
  },
};

export async function sendTokenEmail({ to, name, kind, token }) {
  const c = COPY[kind];
  const url = `${site.url.replace(/\/$/, "")}${c.path}?token=${encodeURIComponent(token)}`;
  return sendUserEmail({ to, name, subject: c.subject, lead: c.lead, button: c.button, url, note: c.note });
}

import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const SESSION_HOURS = 12;

function secret() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || (process.env.NODE_ENV === "production" && (pw.length < 12 || (process.env.ADMIN_SESSION_SECRET?.length || 0) < 32))) return null;
  // A dedicated secret is preferred; deriving from the password still means
  // changing the password signs everyone out.
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET || "vga-admin").update(pw).digest("hex");
}

export const adminConfigured = () => Boolean(secret());

const sign = (payload, key) => createHmac("sha256", key).update(payload).digest("base64url");

function safeEqual(a, b) {
  const ha = createHash("sha256").update(String(a)).digest();
  const hb = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

// Pasted passwords often carry invisible extras (a trailing space or newline, a zero-width or
// non-breaking space from a chat app). Env values never contain them, so strip them before comparing.
const normalise = (s) => String(s).replace(/[​-‍⁠﻿]/g, "").replace(/ /g, " ").trim();

export function checkPassword(input) {
  const pw = process.env.ADMIN_PASSWORD;
  return adminConfigured() && safeEqual(normalise(input), normalise(pw));
}

export function createSessionToken() {
  const key = secret();
  if (!key) throw new Error("Admin credentials are not configured securely.");
  const exp = Date.now() + SESSION_HOURS * 3_600_000;
  // `sid` identifies this session so signing out can revoke it (see endSession).
  const payload = Buffer.from(JSON.stringify({ exp, sid: randomBytes(16).toString("base64url") })).toString("base64url");
  return { token: `${payload}.${sign(payload, key)}`, expires: new Date(exp) };
}

export function verifySessionToken(token) {
  const key = secret();
  if (!key || typeof token !== "string" || token.length > 1024 || token.split(".").length !== 2) return null;
  const [payload, sig] = token.split(".");
  if (!safeEqual(sig, sign(payload, key))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.exp > Date.now() && typeof data.sid === "string" ? data : null;
  } catch {
    return null;
  }
}


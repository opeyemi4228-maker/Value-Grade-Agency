// Admin sign-in: one shared password (ADMIN_PASSWORD) and a signed, HTTP-only session cookie.
// Every admin page, server action and admin API route calls requireAdmin() / isAdmin();
// proxy.js only does a fast "is there a cookie at all" redirect in front of that.
import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { one, query } from "../db";

export const SESSION_COOKIE = "vga_admin";
export { adminConfigured, checkPassword, createSessionToken, verifySessionToken } from "./session-token";
import { createSessionToken, verifySessionToken } from "./session-token";

const revokedKey = (sid) => `admin_revoked:${sid}`;

// Cached per request: the layout and the page both check.
export const getSession = cache(async () => {
  const data = verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!data) return null;
  // A signed-out cookie stays cryptographically valid until it expires, so check the revocation list.
  return (await one("SELECT 1 FROM kv WHERE key = $1", [revokedKey(data.sid)])) ? null : data;
});

export async function isAdmin() {
  return Boolean(await getSession());
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function startSession() {
  const { token, expires } = createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

// Deleting the cookie isn't enough: a copy (stolen, or on a shared computer) would keep working until
// it expired. Record the session as revoked until then; lib/db.js sweeps the expired entries.
export async function endSession() {
  const store = await cookies();
  const data = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (data) {
    await query("INSERT INTO kv (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING", [revokedKey(data.sid), JSON.stringify({ exp: data.exp })]);
  }
  store.delete(SESSION_COOKIE);
}

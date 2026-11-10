// Fixed-window rate limiting shared by every server instance (stored in the database), so limits
// hold on serverless hosting where each request may land on a fresh instance.
// If the database is unreachable it falls back to a per-instance in-memory counter rather than
// failing open completely or blocking real users.
import "server-only";

import { headers } from "next/headers";
import { query, sweepExpired } from "./db";

const memory = new Map();
function memoryLimited(key, limit, windowMs) {
  const now = Date.now();
  const recent = (memory.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  memory.set(key, recent);
  if (memory.size > 5000) memory.clear(); // never grow without bound
  return recent.length > limit;
}

/** True when `key` has been used more than `limit` times in the current `windowMs` window. */
export async function rateLimited(key, limit = 5, windowMs = 10 * 60_000) {
  sweepExpired();
  try {
    const rows = await query(
      `INSERT INTO rate_limits (key, hits, reset_at) VALUES ($1, 1, now() + $2 * interval '1 millisecond')
       ON CONFLICT (key) DO UPDATE SET
         hits     = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.hits + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at < now() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
       RETURNING hits`,
      [String(key).slice(0, 300), windowMs],
    );
    return rows[0].hits > limit;
  } catch (err) {
    console.error("[ratelimit] database unavailable, using memory", err.code || err.message);
    return memoryLimited(key, limit, windowMs);
  }
}

// IPv6 users typically control a whole /64, so rotating addresses inside it must not reset the limit.
function normaliseIp(ip) {
  const v = String(ip || "").trim().replace(/^\[|\]$/g, "").toLowerCase();
  if (!v) return "";
  if (v.includes(":") && !v.startsWith("::ffff:")) return `${v.split(":").slice(0, 4).join(":")}::/64`;
  return v.replace(/^::ffff:/, "");
}

// The visitor's IP, read only from a header the host itself sets. A header that merely *can* be set
// by a proxy (cf-connecting-ip, x-real-ip) is forgeable whenever that proxy isn't actually in front,
// which would let anyone dodge every rate limit by sending a new value with each request.
//  - TRUSTED_IP_HEADER names the header explicitly (e.g. cf-connecting-ip behind Cloudflare).
//  - On Vercel, x-real-ip is overwritten by the platform.
//  - Otherwise (self-hosting behind one reverse proxy) the proxy appends the real address to
//    x-forwarded-for, so the last entry is trusted and earlier, client-supplied ones are ignored.
export function ipFrom(h) {
  const trusted = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  let ip;
  if (trusted) ip = h.get(trusted)?.split(",").at(-1);
  else if (process.env.VERCEL) ip = h.get("x-real-ip") || h.get("x-vercel-forwarded-for")?.split(",")[0];
  else ip = h.get("x-forwarded-for")?.split(",").at(-1);
  return normaliseIp(ip) || "unknown";
}

/** IP of the current request, for server actions and server components. */
export async function requestIp() {
  return ipFrom(await headers());
}

import { createHash, timingSafeEqual } from "node:crypto";
import { runMaintenance } from "@/lib/maintenance";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Scheduled housekeeping: email retries, stuck-payment checks, expired sessions, activity pruning.
// Vercel Cron calls this with "Authorization: Bearer $CRON_SECRET" (see vercel.json). Any other
// scheduler (cron-job.org, GitHub Actions, UptimeRobot) can call it the same way.
function authorised(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production"; // open locally, closed in production
  const given = request.headers.get("authorization") || "";
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(`Bearer ${secret}`).digest();
  return timingSafeEqual(a, b);
}

export async function GET(request) {
  if (!authorised(request)) return Response.json({ error: "Unauthorised" }, { status: 401 });
  const started = Date.now();
  const results = await runMaintenance();
  console.info(JSON.stringify({ level: "info", job: "maintenance", ms: Date.now() - started, results }));
  return Response.json({ ok: true, ms: Date.now() - started, results }, { headers: { "Cache-Control": "no-store" } });
}

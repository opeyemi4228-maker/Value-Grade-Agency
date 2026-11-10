import { one } from "@/lib/db";

export const dynamic = "force-dynamic";

// Uptime check for monitors (UptimeRobot, Better Stack, Vercel checks): 200 when the app and its
// database respond, 503 otherwise. Reveals nothing about configuration.
export async function GET() {
  const started = Date.now();
  try {
    await one("SELECT 1 AS ok");
    return Response.json({ status: "ok", db: "ok", ms: Date.now() - started }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "degraded", db: "unreachable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

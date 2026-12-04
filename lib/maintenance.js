// Background housekeeping. Runs from the scheduled job (/api/cron/run) and, as a fallback when no
// scheduler is set up, opportunistically after normal requests (at most every 5 minutes per instance).
import "server-only";
import { withMaintenanceBudget } from "./maintenance-budget";

import { query } from "./db";
import { processOutbox } from "./outbox";
import { reconcileStuckPayments } from "./reconcile";
import { pruneActivity } from "./admin/store";

export async function runMaintenance() {
  return withMaintenanceBudget(run);
}

async function run() {
  const results = {};
  const step = async (name, fn) => {
    try {
      results[name] = await fn();
    } catch (err) {
      results[name] = { error: err.code || err.message };
      console.error(`[maintenance] ${name} failed`, err.code || err.message);
    }
  };
  await Promise.all([
    step("cleanup", async () => {
      const [s, t, r] = await Promise.all([
        query("DELETE FROM sessions WHERE expires_at < now() RETURNING 1"),
        query("DELETE FROM auth_tokens WHERE expires_at < now() - interval '1 day' RETURNING 1"),
        query("DELETE FROM rate_limits WHERE reset_at < now() RETURNING 1"),
      ]);
      return { sessions: s.length, tokens: t.length, rateLimits: r.length };
    }),
    step("emails", () => processOutbox()),
    step("payments", () => reconcileStuckPayments()),
    step("activity", () => pruneActivity()),
  ]);
  return results;
}

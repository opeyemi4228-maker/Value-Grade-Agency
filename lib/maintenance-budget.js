import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";

const budget = new AsyncLocalStorage();
// External work stops at 25s, leaving the 60s handler time to persist outcomes and release locks.
export function withMaintenanceBudget(fn, { timeoutMs = 25_000, now = Date.now } = {}) {
  return budget.run({ deadline: now() + timeoutMs, now }, fn);
}
export function maintenanceRemaining() {
  const current = budget.getStore();
  return current ? Math.max(0, current.deadline - current.now()) : Infinity;
}
export function canStartMaintenanceItem() { return maintenanceRemaining() > 1000; }
export function boundedTimeout(maxMs) {
  const remaining = maintenanceRemaining();
  if (remaining <= 0) throw new Error("Maintenance time budget exhausted");
  return Math.max(1, Math.floor(Math.min(maxMs, remaining)));
}

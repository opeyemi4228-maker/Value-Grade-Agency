import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
const valid = {
  NEXT_PUBLIC_SITE_URL: "https://vga.example", DATABASE_URL: "postgres://user:password@db.example/vga",
  RESEND_API_KEY: "test", FORMS_TO_EMAIL: "hello@vga.example", FORMS_FROM_EMAIL: "forms@vga.example",
  ADMIN_PASSWORD: "long-password-123", ADMIN_SESSION_SECRET: "a".repeat(32), CRON_SECRET: "b".repeat(32),
  GRADE_BASE_URL: "https://grade.example", GRADE_APP_ID: "app", GRADE_API_KEY: "test",
};
const run = (env) => spawnSync(process.execPath, ["scripts/check-production.mjs"], { env, encoding: "utf8" });
test("production configuration rejects absent settings and explicit demo access", () => {
  assert.equal(run({}).status, 1);
  assert.equal(run(valid).status, 0);
  assert.equal(run({ ...valid, ENABLE_DEMO_LOGIN: "true" }).status, 1);
  assert.equal(run({ ...valid, NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }).status, 1);
  assert.equal(run({ ...valid, DATABASE_SSL: "no-verify" }).status, 1);
});

test("Vercel production build gate blocks missing config while previews can build", () => {
 const gate = (env) => spawnSync(process.execPath, ["scripts/check-production.mjs", "--vercel-build"], { env, encoding: "utf8" });
 assert.equal(gate({VERCEL_ENV:"production"}).status,1);
 assert.equal(gate({...valid,VERCEL_ENV:"production"}).status,0);
 assert.equal(gate({VERCEL_ENV:"preview"}).status,0);
});

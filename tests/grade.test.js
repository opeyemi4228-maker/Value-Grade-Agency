import { test } from "node:test";
import assert from "node:assert/strict";
import { demoMode, quickPay, sendCampaignPayouts } from "../lib/grade/client.js";

test("production never silently uses mock payments", async () => {
  process.env.NODE_ENV = "production";
  delete process.env.ENABLE_DEMO_LOGIN;
  delete process.env.GRADE_BASE_URL;
  delete process.env.GRADE_APP_ID;
  delete process.env.GRADE_API_KEY;
  assert.equal(demoMode(), false);
  await assert.rejects(quickPay("creator", {}, "key"), { code: "NOT_CONFIGURED" });
  process.env.ENABLE_DEMO_LOGIN = "true";
  assert.equal(demoMode(), true);
});

test("malformed successful responses cannot confirm a payment", async () => {
  process.env.GRADE_BASE_URL = "https://grade.example";
  process.env.GRADE_APP_ID = "test";
  process.env.GRADE_API_KEY = "test";
  const original = globalThis.fetch;
  try {
    for (const body of ["not json", "null", "{}", '{"success":true}']) {
      globalThis.fetch = async () => new Response(body, { status: 200 });
      await assert.rejects(quickPay("creator", {}, "key"), { status: 502 });
    }
    globalThis.fetch = async () => Response.json({ payoutId: "paid-1" });
    assert.equal((await quickPay("creator", {}, "key")).payoutId, "paid-1");
  } finally { globalThis.fetch = original; }
});


test("incomplete bulk results remain uncertain for reconciliation", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ results: [] });
    await assert.rejects(sendCampaignPayouts([{ campaignCreatorRecordId: "one" }], "key"), { status: 502 });
  } finally { globalThis.fetch = original; }
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { freshDataDir } from "./helpers.js";

freshDataDir();
const store = await import("../lib/admin/store.js");
const { filterEnquiries } = await import("../lib/admin/query.js");
const { followState, parseTags } = await import("../lib/admin/lead.js");
const { buildPipeline } = await import("../lib/admin/metrics.js");

const form = (company) => ({ intent: "proposal", fullName: "Ada Obi", company, email: "ada@example.com", message: "Hello" });

test("a new enquiry starts with empty lead fields", async () => {
  const e = await store.addEnquiry(form("Harbour Bank"), { emailed: true });
  const got = await store.getEnquiry(e.id);
  assert.equal(got.owner, "");
  assert.equal(got.priority, "normal");
  assert.equal(got.followUpOn, "");
  assert.equal(got.dealValue, null);
  assert.deepEqual(got.tags, []);
});

test("lead fields save, round-trip and log one activity line", async () => {
  const e = await store.addEnquiry(form("Kola Foods"), { emailed: true });
  await store.updateEnquiryLead(e.id, { owner: "Tolu B.", priority: "high", followUpOn: "2026-12-10", dealValue: 2500000.5, dealCurrency: "NGN", tags: ["fmcg", "q1"] });
  const got = await store.getEnquiry(e.id);
  assert.equal(got.owner, "Tolu B.");
  assert.equal(got.priority, "high");
  assert.equal(got.followUpOn, "2026-12-10");
  assert.equal(got.dealValue, 2500000.5);
  assert.deepEqual(got.tags, ["fmcg", "q1"]);
  const { activity } = await store.getDb();
  assert.match(activity.find((a) => a.ref === e.id && a.type === "lead").text, /owner Tolu B\., priority High, follow-up 2026-12-10/);
  const { owners, tags } = await store.leadSuggestions();
  assert.ok(owners.includes("Tolu B."));
  assert.ok(tags.includes("fmcg"));
});

test("the database rejects an invalid priority", async () => {
  const e = await store.addEnquiry(form("Atlas Retail"), { emailed: true });
  await assert.rejects(store.updateEnquiryLead(e.id, { owner: "", priority: "huge", followUpOn: "", dealValue: null, dealCurrency: "NGN", tags: [] }));
});

test("contact edits change the details but keep the message", async () => {
  const e = await store.addEnquiry(form("Typo Ltd"), { emailed: true });
  await store.updateEnquiryContact(e.id, { fullName: "Ada Obi", company: "Typo Limited", email: "ada@typo.example", phone: "", role: "CMO" });
  const got = await store.getEnquiry(e.id);
  assert.equal(got.company, "Typo Limited");
  assert.equal(got.email, "ada@typo.example");
  assert.equal(got.message, "Hello");
});

test("bulk assign sets and clears owners", async () => {
  const a = await store.addEnquiry(form("One"), { emailed: true });
  const b = await store.addEnquiry(form("Two"), { emailed: true });
  assert.equal(await store.assignEnquiries([a.id, b.id], "Femi A."), 2);
  assert.equal((await store.getEnquiry(b.id)).owner, "Femi A.");
  await store.assignEnquiries([a.id], "");
  assert.equal((await store.getEnquiry(a.id)).owner, "");
});

test("due follow-ups show in the shell summary; converted ones don't", async () => {
  const due = await store.addEnquiry(form("Due Co"), { emailed: true });
  const done = await store.addEnquiry(form("Done Co"), { emailed: true });
  for (const id of [due.id, done.id]) await store.updateEnquiryLead(id, { owner: "", priority: "normal", followUpOn: "2026-12-01", dealValue: null, dealCurrency: "NGN", tags: [] });
  await store.setEnquiryStatus(done.id, "converted");
  const summary = await store.newEnquirySummary("2026-12-05");
  const ids = summary.due.map((e) => e.id);
  assert.ok(ids.includes(due.id));
  assert.ok(!ids.includes(done.id));
});

test("follow-up state, filters and sorting", () => {
  const today = "2026-12-05";
  const rows = [
    { id: "a", status: "contacted", createdAt: "2026-11-01T00:00:00Z", followUpOn: "2026-12-01", priority: "low", owner: "Tolu", tags: ["fmcg"], dealValue: 100, dealCurrency: "NGN" },
    { id: "b", status: "qualified", createdAt: "2026-11-02T00:00:00Z", followUpOn: "2026-12-05", priority: "urgent", owner: "", tags: [], dealValue: null, dealCurrency: "NGN" },
    { id: "c", status: "contacted", createdAt: "2026-11-03T00:00:00Z", followUpOn: "2026-12-09", priority: "normal", owner: "Femi", tags: [], dealValue: 900, dealCurrency: "NGN" },
    { id: "d", status: "converted", createdAt: "2026-11-04T00:00:00Z", followUpOn: "2026-11-20", priority: "high", owner: "Femi", tags: [], dealValue: 50, dealCurrency: "USD" },
  ];
  assert.equal(followState(rows[0], today), "overdue");
  assert.equal(followState(rows[1], today), "today");
  assert.equal(followState(rows[2], today), "upcoming");
  assert.equal(followState(rows[3], today), null);
  const ids = (p) => filterEnquiries(rows, p, today).map((e) => e.id);
  assert.deepEqual(ids({ follow: "due", sort: "followup" }), ["a", "b"]);
  assert.deepEqual(ids({ owner: "none" }), ["b"]);
  assert.deepEqual(ids({ tag: "fmcg" }), ["a"]);
  assert.deepEqual(ids({ sort: "priority" }), ["b", "d", "c", "a"]);
  assert.deepEqual(ids({ sort: "value" }), ["c", "a", "d", "b"]);
  assert.deepEqual(ids({ q: "femi" }), ["d", "c"]);
});

test("pipeline totals keep currencies apart", () => {
  const p = buildPipeline(
    [
      { status: "qualified", dealValue: 1000, dealCurrency: "NGN", owner: "Tolu", followUpOn: "2026-12-01" },
      { status: "contacted", dealValue: 20, dealCurrency: "USD", owner: "", followUpOn: "" },
      { status: "converted", dealValue: 500, dealCurrency: "NGN", owner: "Tolu", followUpOn: "" },
    ],
    new Date("2026-12-05T10:00:00Z"),
  );
  assert.deepEqual(p.openTotals, [{ currency: "NGN", value: 1000 }, { currency: "USD", value: 20 }]);
  assert.deepEqual(p.wonTotals, [{ currency: "NGN", value: 500 }]);
  assert.equal(p.unassigned, 1);
  assert.equal(p.dueCount, 1);
  assert.equal(p.noFollowUp, 1);
});

test("tags are cleaned, de-duplicated and capped", () => {
  assert.deepEqual(parseTags(" Fintech, Q1 Launch,fintech,, <b>x</b> "), ["fintech", "q1-launch", "bx/b"].map((t) => t.replace("/", "")));
  assert.equal(parseTags("a,b,c,d,e,f,g,h,i,j").length, 8);
});

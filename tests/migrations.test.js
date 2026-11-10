import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { freshDataDir } from "./helpers.js";

// A database from before migrations existed: admin data lives in one JSON document in kv.
const dir = freshDataDir();
const { PGlite } = await import("@electric-sql/pglite");
const old = new PGlite(path.join(dir, "pglite"));
await old.query("CREATE TABLE kv (key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())");
await old.query("INSERT INTO kv (key, value) VALUES ('admin_store', $1)", [
  JSON.stringify({
    version: 1,
    enquiries: [{ id: "e1", createdAt: "2026-10-01T10:00:00.000Z", updatedAt: "2026-10-02T10:00:00.000Z", status: "contacted", firstResponseAt: "2026-10-02T10:00:00.000Z", emailed: true, notes: [{ id: "n1", at: "2026-10-02T10:00:00.000Z", text: "Called" }], intent: "proposal", fullName: "Ada Obi", company: "Harbour Bank", email: "ada@example.com" }],
    subscribers: [{ id: "s1", email: "news@example.com", createdAt: "2026-10-03T10:00:00.000Z" }],
    activity: [{ id: "a1", at: "2026-10-01T10:00:00.000Z", type: "enquiry", text: "New proposal enquiry from Harbour Bank", ref: "e1" }],
  }),
]);
await old.close();

const { query } = await import("../lib/db.js");
const store = await import("../lib/admin/store.js");

test("old admin JSON is copied into tables and kept as a backup", async () => {
  const db = await store.getDb();
  assert.equal(db.enquiries.length, 1);
  const e = db.enquiries[0];
  assert.equal(e.company, "Harbour Bank");
  assert.equal(e.status, "contacted");
  assert.equal(e.notes[0].text, "Called");
  assert.equal(db.subscribers[0].email, "news@example.com");
  assert.equal(db.activity[0].ref, "e1");
  const kv = await query("SELECT key FROM kv ORDER BY key");
  assert.deepEqual(kv.map((r) => r.key), ["admin_store_backup_v1"]);
});

test("store writes work on the new tables", async () => {
  const e = await store.addEnquiry({ intent: "call", fullName: "Tobi K", email: "tobi@example.com" }, { emailed: true });
  await store.setEnquiryStatus(e.id, "qualified");
  await store.addEnquiryNote(e.id, "Follow up Friday");
  const got = await store.getEnquiry(e.id);
  assert.equal(got.status, "qualified");
  assert.ok(got.firstResponseAt);
  assert.equal(got.notes.length, 1);
  await store.deleteEnquiryNote(e.id, got.notes[0].id);
  assert.equal((await store.getEnquiry(e.id)).notes.length, 0);
  const summary = await store.newEnquirySummary();
  assert.equal(summary.counts.total, 0);
});

test("subscribing twice keeps one row", async () => {
  await store.addSubscriber("dup@example.com");
  await store.addSubscriber("dup@example.com");
  const rows = await query("SELECT count(*)::int AS n FROM subscribers WHERE email = 'dup@example.com'");
  assert.equal(rows[0].n, 1);
});

// Form submissions and the admin activity feed, stored in their own tables (migration 2).
// Each write touches one row, so concurrent submissions never wait on each other.
// The read API (getDb → { enquiries, subscribers, activity }) is unchanged for the admin pages.
import "server-only";

import { randomUUID } from "node:crypto";
import { one, query, transaction, usingEmbeddedDb } from "../db";
import { PRIORITIES } from "./lead";
import { sampleData } from "./sample";

export const STATUSES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "qualified", label: "Qualified" },
  { id: "converted", label: "Converted" },
  { id: "archived", label: "Archived" },
];
export const STATUS_IDS = STATUSES.map((s) => s.id);
const ACTIVITY_LIMIT = 200;

const iso = (d) => (d ? new Date(d).toISOString() : undefined);

function toEnquiry(r) {
  return {
    ...r.data,
    id: r.id,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
    status: r.status,
    firstResponseAt: iso(r.first_response_at),
    emailed: r.emailed,
    sample: r.sample || undefined,
    notes: r.notes || [],
    owner: r.owner || "",
    priority: r.priority || "normal",
    followUpOn: r.follow_up_on || "",
    dealValue: r.deal_value == null ? null : Number(r.deal_value),
    dealCurrency: r.deal_currency || "NGN",
    tags: r.tags || [],
  };
}

const toSubscriber = (r) => ({ id: r.id, email: r.email, createdAt: iso(r.created_at), unsubscribedAt: iso(r.unsubscribed_at), sample: r.sample || undefined });
const toActivity = (r) => ({ id: r.id, at: iso(r.at), type: r.type, text: r.text, ref: r.ref || undefined });

async function log(type, text, ref, run = query) {
  await run("INSERT INTO activity (id, type, text, ref) VALUES ($1, $2, $3, $4)", [randomUUID(), type, String(text).slice(0, 300), ref || null]);
}

// ---- Reads ---------------------------------------------------------------

export async function getDb() {
  const [enquiries, subscribers, activity] = await Promise.all([
    query("SELECT * FROM enquiries ORDER BY created_at DESC"),
    query("SELECT * FROM subscribers ORDER BY created_at DESC"),
    query("SELECT * FROM activity ORDER BY at DESC LIMIT $1", [ACTIVITY_LIMIT]),
  ]);
  return { enquiries: enquiries.map(toEnquiry), subscribers: subscribers.map(toSubscriber), activity: activity.map(toActivity) };
}

export async function getEnquiry(id) {
  const row = await one("SELECT * FROM enquiries WHERE id = $1", [String(id)]);
  return row ? toEnquiry(row) : null;
}

// Badge counts and the latest few new enquiries, for the admin shell (runs on every admin page).
// `today` is the Lagos date (YYYY-MM-DD) used to decide which follow-ups are due.
export async function newEnquirySummary(today, limit = 6) {
  const [counts, latest, due] = await Promise.all([
    query("SELECT count(*)::int AS total, count(*) FILTER (WHERE data->>'intent' = 'creator')::int AS creators FROM enquiries WHERE status = 'new'"),
    query("SELECT * FROM enquiries WHERE status = 'new' ORDER BY created_at DESC LIMIT $1", [limit]),
    query(
      `SELECT * FROM enquiries WHERE follow_up_on IS NOT NULL AND follow_up_on <= $1
         AND status NOT IN ('converted', 'archived') ORDER BY follow_up_on, created_at LIMIT 50`,
      [today],
    ),
  ]);
  const { total, creators } = counts[0];
  return { counts: { total, creators, brand: total - creators, due: due.length }, latest: latest.map(toEnquiry), due: due.slice(0, limit).map(toEnquiry) };
}

/** Owner names and tags already in use, to suggest in the lead form and filters. */
export async function leadSuggestions() {
  const [owners, tags] = await Promise.all([
    query("SELECT DISTINCT owner FROM enquiries WHERE owner IS NOT NULL AND owner <> '' ORDER BY owner LIMIT 50"),
    query("SELECT DISTINCT unnest(tags) AS tag FROM enquiries ORDER BY tag LIMIT 100"),
  ]);
  return { owners: owners.map((r) => r.owner), tags: tags.map((r) => r.tag) };
}

export async function storageStatus() {
  try {
    await one("SELECT 1 AS ok");
    return { writable: true, file: usingEmbeddedDb() ? "Embedded database (./data/pglite)" : "Postgres (DATABASE_URL)" };
  } catch (err) {
    return { writable: false, file: usingEmbeddedDb() ? "Embedded database" : "Postgres", error: err.code || err.message };
  }
}

// ---- Writes from the public forms ------------------------------------------

export async function addEnquiry(data, { emailed }) {
  const id = randomUUID();
  const now = new Date().toISOString();
  // Only the form data goes in `data`; bookkeeping fields have their own columns.
  const { id: _i, createdAt: _c, updatedAt: _u, status: _s, notes: _n, ...rest } = data;
  await transaction(async (tx) => {
    await tx.query("INSERT INTO enquiries (id, created_at, updated_at, status, emailed, data) VALUES ($1, $2, $2, 'new', $3, $4)", [id, now, Boolean(emailed), JSON.stringify(rest)]);
    await log("enquiry", `New ${data.intent} enquiry from ${data.company || data.fullName}`, id, tx.query);
  });
  return { ...rest, id, createdAt: now, updatedAt: now, status: "new", emailed: Boolean(emailed), notes: [] };
}

export async function addSubscriber(email) {
  return transaction(async (tx) => {
    const existing = (await tx.query("SELECT * FROM subscribers WHERE email = $1 FOR UPDATE", [email])).rows[0];
    if (existing) {
      if (existing.unsubscribed_at) {
        await tx.query("UPDATE subscribers SET unsubscribed_at = NULL WHERE id = $1", [existing.id]);
        await log("subscriber", `${email} re-subscribed`, null, tx.query);
      }
      return toSubscriber({ ...existing, unsubscribed_at: null });
    }
    const row = (await tx.query("INSERT INTO subscribers (id, email, created_at) VALUES ($1, $2, now()) ON CONFLICT (email) DO NOTHING RETURNING *", [randomUUID(), email])).rows[0];
    if (row) await log("subscriber", `${email} joined the newsletter`, null, tx.query);
    return row ? toSubscriber(row) : null;
  });
}

// ---- Writes from the admin ---------------------------------------------------

/** Add a line to the admin activity feed (sign-ins, account changes, payments and so on). */
export async function recordActivity(type, text, ref) {
  await log(type, text, ref);
}

export async function setEnquiryStatus(id, status) {
  if (!STATUS_IDS.includes(status)) throw new Error("Unknown status");
  return transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM enquiries WHERE id = $1 FOR UPDATE", [String(id)])).rows[0];
    if (!row || row.status === status) return row ? toEnquiry(row) : null;
    const updated = (
      await tx.query(
        `UPDATE enquiries SET status = $2, updated_at = now(),
           first_response_at = CASE WHEN $2 <> 'new' AND first_response_at IS NULL THEN now() ELSE first_response_at END
         WHERE id = $1 RETURNING *`,
        [row.id, status],
      )
    ).rows[0];
    const from = STATUSES.find((s) => s.id === row.status)?.label;
    const e = toEnquiry(updated);
    await log("status", `${e.company || e.fullName}: ${from} → ${STATUSES.find((s) => s.id === status).label}`, e.id, tx.query);
    return e;
  });
}

const priorityLabel = (id) => PRIORITIES.find((p) => p.id === id)?.label || id;
const nameOf = (data) => data.company || data.fullName;

/** Save the lead fields. Logs one activity line listing what changed. */
export async function updateEnquiryLead(id, { owner, priority, followUpOn, dealValue, dealCurrency, tags }) {
  return transaction(async (tx) => {
    const row = (await tx.query("SELECT * FROM enquiries WHERE id = $1 FOR UPDATE", [String(id)])).rows[0];
    if (!row) return null;
    const before = toEnquiry(row);
    const updated = (
      await tx.query(
        `UPDATE enquiries SET owner = $2, priority = $3, follow_up_on = $4, deal_value = $5, deal_currency = $6, tags = $7, updated_at = now()
         WHERE id = $1 RETURNING *`,
        [row.id, owner || null, priority, followUpOn || null, dealValue, dealCurrency, tags],
      )
    ).rows[0];
    const after = toEnquiry(updated);
    const changes = [];
    if (before.owner !== after.owner) changes.push(after.owner ? `owner ${after.owner}` : "owner cleared");
    if (before.priority !== after.priority) changes.push(`priority ${priorityLabel(after.priority)}`);
    if (before.followUpOn !== after.followUpOn) changes.push(after.followUpOn ? `follow-up ${after.followUpOn}` : "follow-up cleared");
    if (before.dealValue !== after.dealValue || before.dealCurrency !== after.dealCurrency) changes.push(after.dealValue == null ? "deal value cleared" : "deal value updated");
    if (before.tags.join() !== after.tags.join()) changes.push("tags updated");
    if (changes.length) await log("lead", `${nameOf(row.data)}: ${changes.join(", ")}`, row.id, tx.query);
    return after;
  });
}

/** Correct the contact details a visitor typed into the form. The original message is never changed. */
export async function updateEnquiryContact(id, fields) {
  return transaction(async (tx) => {
    const row = (await tx.query("UPDATE enquiries SET data = data || $2::jsonb, updated_at = now() WHERE id = $1 RETURNING *", [String(id), JSON.stringify(fields)])).rows[0];
    if (!row) return null;
    await log("lead", `Contact details edited for ${nameOf(row.data)}`, row.id, tx.query);
    return toEnquiry(row);
  });
}

/** Assign several enquiries to one owner (empty string = unassign). */
export async function assignEnquiries(ids, owner) {
  const rows = await query("UPDATE enquiries SET owner = $2, updated_at = now() WHERE id = ANY($1::text[]) RETURNING id", [ids.map(String), owner || null]);
  if (rows.length) await log("lead", owner ? `${rows.length} ${rows.length === 1 ? "enquiry" : "enquiries"} assigned to ${owner}` : `${rows.length} ${rows.length === 1 ? "enquiry" : "enquiries"} unassigned`);
  return rows.length;
}

export async function addEnquiryNote(id, text) {
  const note = { id: randomUUID(), at: new Date().toISOString(), text };
  return transaction(async (tx) => {
    const row = (await tx.query("UPDATE enquiries SET notes = notes || $2::jsonb, updated_at = now() WHERE id = $1 RETURNING data", [String(id), JSON.stringify([note])])).rows[0];
    if (!row) return null;
    await log("note", `Note added to ${row.data.company || row.data.fullName}`, String(id), tx.query);
    return note;
  });
}

export async function deleteEnquiryNote(id, noteId) {
  await query(
    `UPDATE enquiries SET notes = COALESCE((SELECT jsonb_agg(n) FROM jsonb_array_elements(notes) n WHERE n->>'id' <> $2), '[]'::jsonb)
     WHERE id = $1`,
    [String(id), String(noteId)],
  );
}

export async function deleteEnquiry(id) {
  await transaction(async (tx) => {
    const row = (await tx.query("DELETE FROM enquiries WHERE id = $1 RETURNING data", [String(id)])).rows[0];
    if (row) await log("delete", `Deleted enquiry from ${row.data.company || row.data.fullName}`, null, tx.query);
  });
}

export async function removeSubscriber(id) {
  await transaction(async (tx) => {
    const row = (await tx.query("DELETE FROM subscribers WHERE id = $1 RETURNING email", [String(id)])).rows[0];
    if (row) await log("delete", `Removed subscriber ${row.email}`, null, tx.query);
  });
}

export async function loadSampleData() {
  const { enquiries, subscribers } = sampleData();
  await transaction(async (tx) => {
    await tx.query("DELETE FROM enquiries WHERE sample");
    await tx.query("DELETE FROM subscribers WHERE sample");
    for (const e of enquiries) {
      const { id, createdAt, updatedAt, status, firstResponseAt, emailed, notes, sample: _s, owner, priority, followUpOn, dealValue, dealCurrency, tags, ...data } = e;
      await tx.query(
        `INSERT INTO enquiries (id, created_at, updated_at, status, first_response_at, emailed, sample, data, notes, owner, priority, follow_up_on, deal_value, deal_currency, tags)
         VALUES ($1, $2, $3, $4, $5, $6, true, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          id, createdAt, updatedAt || createdAt, status, firstResponseAt || null, Boolean(emailed), JSON.stringify(data), JSON.stringify(notes || []),
          owner || null, priority || "normal", followUpOn || null, dealValue ?? null, dealCurrency || "NGN", tags || [],
        ],
      );
    }
    for (const s of subscribers) {
      await tx.query("INSERT INTO subscribers (id, email, created_at, unsubscribed_at, sample) VALUES ($1, $2, $3, $4, true) ON CONFLICT (email) DO NOTHING", [s.id, s.email, s.createdAt, s.unsubscribedAt || null]);
    }
    await log("system", `Loaded sample data (${enquiries.length} enquiries, ${subscribers.length} subscribers)`, null, tx.query);
  });
}

export async function clearSampleData() {
  await transaction(async (tx) => {
    const e = await tx.query("DELETE FROM enquiries WHERE sample RETURNING id");
    const s = await tx.query("DELETE FROM subscribers WHERE sample RETURNING id");
    const ids = e.rows.map((r) => r.id);
    if (ids.length) await tx.query("DELETE FROM activity WHERE ref = ANY($1::text[])", [ids]);
    await log("system", `Removed ${ids.length + s.rows.length} sample records`, null, tx.query);
  });
}

// Keep the activity feed bounded (called by the cleanup job).
export async function pruneActivity(keep = 5000) {
  await query("DELETE FROM activity WHERE id IN (SELECT id FROM activity ORDER BY at DESC OFFSET $1)", [keep]);
}

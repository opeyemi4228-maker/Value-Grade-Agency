// Database access for accounts, sessions, payments and the admin data.
//
// Production: Postgres via DATABASE_URL (e.g. Neon / Vercel Postgres; use the pooled URL).
// Local development without DATABASE_URL: an embedded Postgres (PGlite) stored in ./data/pglite,
// so the site runs with zero setup.
//
// Schema changes are versioned migrations (lib/migrations.js). They run once each, in order, the
// first time a server instance connects, under an advisory lock so concurrent cold starts don't race.
// Add a change by appending a new migration; never edit one that has shipped.
import "server-only";

import path from "node:path";
import { MIGRATIONS } from "./migrations";

const connectError = (err) => /timeout exceeded when trying to connect|connection timeout|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/i.test(`${err?.code} ${err?.message}`);
const droppedError = (err) => /ECONNRESET|EPIPE|Connection terminated unexpectedly|Client has encountered a connection error/i.test(`${err?.code} ${err?.message} ${err?.cause?.message}`);
const isRead = (text) => /^\s*(SELECT|WITH\s[\s\S]*\bSELECT\b(?![\s\S]*\b(INSERT|UPDATE|DELETE)\b))/i.test(text) && !/\bFOR\s+UPDATE\b/i.test(text);
const retryable = (err, text) => connectError(err) || (droppedError(err) && isRead(text));

async function connect() {
  if (process.env.DATABASE_URL) {
    const { Pool } = await import("pg");
    const url = new URL(process.env.DATABASE_URL);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    // pg connection-string SSL options otherwise override the explicit verification policy.
    for (const key of ["sslmode", "sslcert", "sslkey", "sslrootcert"]) url.searchParams.delete(key);
    const pool = new Pool({
      connectionString: url.toString(),
      // Serverless Postgres (Neon) can take several seconds to wake from suspend.
      connectionTimeoutMillis: 15000,
      // Drop idle sockets before the host or a NAT silently closes them (seen as ECONNRESET).
      idleTimeoutMillis: 10000,
      keepAlive: true,
      statement_timeout: 15000,
      max: Number(process.env.DATABASE_POOL_MAX || 5),
      // Managed hosts (Neon, Vercel Postgres, Supabase) present valid certificates, so verify them.
      // DATABASE_SSL=no-verify is an escape hatch for providers with self-signed certificates.
      ssl: local && process.env.NODE_ENV !== "production"
        ? false
        : { rejectUnauthorized: process.env.DATABASE_SSL !== "no-verify" },
    });
    pool.on("error", (err) => console.error("[db] idle connection error", err.code || "unknown"));
    return {
      // One retry on a dropped connection. Errors while connecting happen before the statement is
      // sent, so any statement can be retried; a reset mid-statement is only retried for reads,
      // because a write may already have committed.
      async query(text, params) {
        try {
          return await pool.query(text, params);
        } catch (err) {
          if (!retryable(err, text)) throw err;
          console.warn("[db] connection dropped, retrying once:", err.code || err.message);
          return pool.query(text, params);
        }
      },
      async transaction(fn) {
        let client;
        try {
          client = await pool.connect();
        } catch (err) {
          if (!connectError(err)) throw err;
          console.warn("[db] connect failed, retrying once:", err.code || err.message);
          client = await pool.connect();
        }
        try {
          await client.query("BEGIN");
          const out = await fn({ query: (t, p) => client.query(t, p) });
          await client.query("COMMIT");
          return out;
        } catch (err) {
          await client.query("ROLLBACK").catch(() => {});
          throw err;
        } finally {
          client.release();
        }
      },
    };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL must be set in production.");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = path.join(process.env.ADMIN_DATA_DIR || path.join(process.cwd(), "data"), "pglite");
  if (process.env.NODE_ENV === "production") {
    console.warn("[db] DATABASE_URL is not set: using the embedded database in", dir, "(single server only, not for serverless hosting).");
  }
  const lite = new PGlite(dir);
  await lite.waitReady;
  return {
    query: (text, params) => lite.query(text, params),
    transaction: (fn) => lite.transaction((tx) => fn({ query: (t, p) => tx.query(t, p) })),
  };
}

const LOCK_ID = 7_274_311; // arbitrary, constant: "VGA migrations"

async function migrate(db) {
  await db.transaction(async (tx) => {
    await tx.query("SELECT pg_advisory_xact_lock($1)", [LOCK_ID]);
    await tx.query("CREATE TABLE IF NOT EXISTS schema_migrations (id integer PRIMARY KEY, name text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())");
  });
  const done = new Set((await db.query("SELECT id FROM schema_migrations")).rows.map((r) => r.id));
  const pending = MIGRATIONS.filter((m) => !done.has(m.id));
  for (const m of pending) {
    await db.transaction(async (tx) => {
      await tx.query("SELECT pg_advisory_xact_lock($1)", [LOCK_ID]);
      // Another instance may have applied it while we waited for the lock.
      if ((await tx.query("SELECT 1 FROM schema_migrations WHERE id = $1", [m.id])).rows.length) return;
      for (const stmt of statements(m.sql || "")) await tx.query(stmt);
      if (m.run) await m.run(tx);
      await tx.query("INSERT INTO schema_migrations (id, name) VALUES ($1, $2)", [m.id, m.name]);
      console.info(`[db] applied migration ${m.id}: ${m.name}`);
    });
  }
  return db;
}

// Split a SQL script into statements (no semicolons inside our statements or comments).
const statements = (sql) => sql.split(";").map((s) => s.replace(/--.*$/gm, "").trim()).filter(Boolean);

// One connection per server instance (it survives dev hot-reloads). Migrations are re-checked
// when the list grows, so a new migration applies in development without a restart.
const LATEST = MIGRATIONS.at(-1).id;
function getDb() {
  const g = globalThis;
  if (!g.__vgaConn && g.__vgaDb) g.__vgaConn = g.__vgaDb; // a server started before migrations existed
  if (!g.__vgaConn) g.__vgaConn = connect().catch((err) => { g.__vgaConn = undefined; throw err; });
  if (!g.__vgaDb || g.__vgaMigrated !== LATEST) {
    g.__vgaMigrated = LATEST;
    g.__vgaDb = g.__vgaConn.then(migrate).catch((err) => { g.__vgaDb = undefined; g.__vgaMigrated = undefined; throw err; });
  }
  return g.__vgaDb;
}

export async function query(text, params = []) {
  const db = await getDb();
  const res = await db.query(text, params);
  return res.rows;
}

export async function one(text, params = []) {
  return (await query(text, params))[0] || null;
}

export async function transaction(fn) {
  const db = await getDb();
  return db.transaction(fn);
}

export const usingEmbeddedDb = () => !process.env.DATABASE_URL;

// Housekeeping fallback for hosts without a scheduler: after a normal request (via next/server's
// after()), run lib/maintenance.js at most every 5 minutes per server instance. With the cron job
// configured (see vercel.json and /api/cron/run) this rarely has anything left to do.
let lastSweep = 0;
export function sweepExpired() {
  if (Date.now() - lastSweep < 5 * 60_000) return;
  lastSweep = Date.now();
  const run = () => import("./maintenance").then((m) => m.runMaintenance()).catch((err) => console.error("[db] maintenance failed", err.code || err.message));
  import("next/server")
    .then(({ after }) => after(run))
    .catch(run); // outside a request scope: just run it
}

// Versioned database migrations, applied in order by lib/db.js. Each runs once, in a transaction.
// To change the schema, APPEND a migration with the next id. Never edit or reorder shipped ones.
// Statements are split on ";", so don't put semicolons inside comments or string literals in `sql`.
import { readFile } from "node:fs/promises";
import path from "node:path";

export const MIGRATIONS = [
  {
    id: 1,
    name: "accounts, sessions, rate limits, workspace permissions, ledger, payments",
    // Written with IF NOT EXISTS so databases created before migrations existed pass through unchanged.
    sql: `
CREATE TABLE IF NOT EXISTS users (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email           text NOT NULL UNIQUE,
  password_hash   text NOT NULL,
  name            text NOT NULL,
  company         text,
  type            text NOT NULL CHECK (type IN ('client', 'creator')),
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'disabled')),
  grade_email     text,
  email_verified_at timestamptz,
  last_login_at   timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS client_campaigns (
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  campaign_id text NOT NULL,
  PRIMARY KEY (user_id, campaign_id)
);

CREATE TABLE IF NOT EXISTS sessions (
  id_hash     text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);

CREATE TABLE IF NOT EXISTS auth_tokens (
  id_hash     text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('verify', 'reset')),
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auth_tokens_user_idx ON auth_tokens(user_id);

CREATE TABLE IF NOT EXISTS kv (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key         text PRIMARY KEY,
  hits        integer NOT NULL,
  reset_at    timestamptz NOT NULL
);

-- Workspace permissions, set by VGA in /admin → Portal accounts.
-- is_staff: a VGA team member who can see and act on every campaign.
ALTER TABLE users ADD COLUMN IF NOT EXISTS can_edit boolean NOT NULL DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS can_pay  boolean NOT NULL DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_staff boolean NOT NULL DEFAULT false;

-- Per-client balance. Grade has one agency wallet shared by every client, so each client may only
-- spend what VGA has credited to them here. Balance = SUM(amount_cents) (credits +, debits -).
-- A payment debits first (a hold) and is credited back if Grade rejects or fails it.
CREATE TABLE IF NOT EXISTS ledger_entries (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_cents  bigint NOT NULL,
  currency      text NOT NULL DEFAULT 'USD',
  kind          text NOT NULL CHECK (kind IN ('credit', 'debit', 'release', 'adjustment')),
  note          text,
  payment_id    uuid,
  created_by    text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ledger_user_idx ON ledger_entries(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS topup_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_cents  bigint NOT NULL CHECK (amount_cents > 0),
  currency      text NOT NULL DEFAULT 'USD',
  note          text,
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'credited', 'declined')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  decided_at    timestamptz
);
CREATE INDEX IF NOT EXISTS topup_status_idx ON topup_requests(status, created_at DESC);

-- Every payment sent from the portal, saved with its idempotency key BEFORE Grade is called,
-- so a timeout can be retried with the same key without paying twice.
CREATE TABLE IF NOT EXISTS payments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind             text NOT NULL CHECK (kind IN ('quick_pay', 'campaign_payout')),
  campaign_id      text NOT NULL,
  ccr_id           text NOT NULL,
  creator_name     text,
  amount_cents     bigint NOT NULL,
  currency         text NOT NULL,
  description      text,
  idempotency_key  text NOT NULL UNIQUE,
  request          jsonb NOT NULL,
  status           text NOT NULL DEFAULT 'sending' CHECK (status IN ('sending', 'paid', 'pending_approval', 'failed', 'unknown')),
  grade_ref        text,
  invoice_id       text,
  error            text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payments_user_idx ON payments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS payments_campaign_idx ON payments(campaign_id);
`,
  },
  {
    id: 2,
    name: "admin data in tables (enquiries, subscribers, activity)",
    // Replaces the single JSON document in kv (every form submission locked and rewrote all of it).
    sql: `
CREATE TABLE IF NOT EXISTS enquiries (
  id                 text PRIMARY KEY,
  created_at         timestamptz NOT NULL,
  updated_at         timestamptz NOT NULL,
  status             text NOT NULL DEFAULT 'new',
  first_response_at  timestamptz,
  emailed            boolean NOT NULL DEFAULT false,
  sample             boolean NOT NULL DEFAULT false,
  data               jsonb NOT NULL,
  notes              jsonb NOT NULL DEFAULT '[]'::jsonb
);
CREATE INDEX IF NOT EXISTS enquiries_created_idx ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_status_idx ON enquiries(status);

CREATE TABLE IF NOT EXISTS subscribers (
  id               text PRIMARY KEY,
  email            text NOT NULL UNIQUE,
  created_at       timestamptz NOT NULL,
  unsubscribed_at  timestamptz,
  sample           boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS subscribers_created_idx ON subscribers(created_at DESC);

CREATE TABLE IF NOT EXISTS activity (
  id    text PRIMARY KEY,
  at    timestamptz NOT NULL DEFAULT now(),
  type  text NOT NULL,
  text  text NOT NULL,
  ref   text
);
CREATE INDEX IF NOT EXISTS activity_at_idx ON activity(at DESC)
`,
    async run(tx) {
      // Copy the old JSON document (or the even older ./data/vga-admin.json file) into the tables.
      const row = (await tx.query("SELECT value FROM kv WHERE key = 'admin_store'")).rows[0];
      let store = row?.value;
      if (!store) {
        try {
          const dir = process.env.ADMIN_DATA_DIR || path.join(process.cwd(), "data");
          store = JSON.parse(await readFile(path.join(dir, "vga-admin.json"), "utf8"));
        } catch {
          return; // nothing to import
        }
      }
      const now = new Date().toISOString();
      for (const e of store.enquiries || []) {
        const { id, createdAt, updatedAt, status, firstResponseAt, emailed, sample, notes, ...data } = e;
        await tx.query(
          `INSERT INTO enquiries (id, created_at, updated_at, status, first_response_at, emailed, sample, data, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (id) DO NOTHING`,
          [String(id), createdAt || now, updatedAt || createdAt || now, status || "new", firstResponseAt || null, Boolean(emailed), Boolean(sample), JSON.stringify(data), JSON.stringify(notes || [])],
        );
      }
      for (const s of store.subscribers || []) {
        await tx.query(
          "INSERT INTO subscribers (id, email, created_at, unsubscribed_at, sample) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING",
          [String(s.id), s.email, s.createdAt || now, s.unsubscribedAt || null, Boolean(s.sample)],
        );
      }
      for (const a of store.activity || []) {
        await tx.query("INSERT INTO activity (id, at, type, text, ref) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING", [String(a.id), a.at || now, a.type || "system", String(a.text || ""), a.ref || null]);
      }
      // Keep the original document as a backup under a new key, out of the way.
      if (row) await tx.query("UPDATE kv SET key = 'admin_store_backup_v1' WHERE key = 'admin_store'");
    },
  },
  {
    id: 3,
    name: "email outbox and cleanup indexes",
    sql: `
CREATE TABLE IF NOT EXISTS email_outbox (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payload       jsonb NOT NULL,
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts      integer NOT NULL DEFAULT 0,
  next_attempt  timestamptz NOT NULL DEFAULT now(),
  last_error    text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  sent_at       timestamptz
);
CREATE INDEX IF NOT EXISTS email_outbox_due_idx ON email_outbox(next_attempt) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS auth_tokens_expires_idx ON auth_tokens(expires_at);
CREATE INDEX IF NOT EXISTS rate_limits_reset_idx ON rate_limits(reset_at)
`,
  },
  {
    id: 4,
    name: "enquiry lead fields (owner, priority, follow-up, deal value, tags)",
    sql: `
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS owner text;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'));
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS follow_up_on text CHECK (follow_up_on IS NULL OR follow_up_on ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$');
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS deal_value numeric(16, 2) CHECK (deal_value IS NULL OR deal_value >= 0);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS deal_currency text NOT NULL DEFAULT 'NGN' CHECK (deal_currency IN ('NGN', 'USD'));
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
CREATE INDEX IF NOT EXISTS enquiries_follow_up_idx ON enquiries(follow_up_on) WHERE follow_up_on IS NOT NULL
`,
  },
];

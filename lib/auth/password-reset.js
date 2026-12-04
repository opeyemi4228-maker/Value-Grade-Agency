import "server-only";
import { transaction } from "../db";
import { sha256 } from "./crypto";

export async function applyPasswordReset(token, passwordHash) {
  if (typeof token !== "string" || !token || token.length > 100) return null;
  return transaction(async (tx) => {
    // Lock the user first, matching token issuance, so separate valid links cannot race.
    const result = await tx.query(`SELECT u.id FROM users u JOIN auth_tokens t ON t.user_id = u.id
      WHERE t.id_hash = $1 AND t.kind = 'reset' AND t.used_at IS NULL
      AND t.expires_at > now() AND u.status <> 'disabled' FOR UPDATE OF u`, [sha256(token)]);
    const id = result.rows[0]?.id;
    if (!id) return null;
    const used = await tx.query(`UPDATE auth_tokens SET used_at = now() WHERE id_hash = $1
      AND used_at IS NULL AND expires_at > now() RETURNING user_id`, [sha256(token)]);
    if (!used.rows.length) return null;
    await tx.query("UPDATE users SET password_hash = $2, email_verified_at = COALESCE(email_verified_at, now()), updated_at = now() WHERE id = $1", [id, passwordHash]);
    await tx.query("DELETE FROM sessions WHERE user_id = $1", [id]);
    await tx.query("UPDATE auth_tokens SET used_at = now() WHERE user_id = $1 AND kind = 'reset' AND used_at IS NULL", [id]);
    return id;
  });
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { freshDataDir } from "./helpers.js";
freshDataDir();
const { one, query } = await import("../lib/db.js");
const { applyPasswordReset } = await import("../lib/auth/password-reset.js");
const { sha256 } = await import("../lib/auth/crypto.js");
async function setup(email, token) {
 const user = await one("INSERT INTO users (email,password_hash,name,type,status) VALUES ($1,'old','Test','client','active') RETURNING id", [email]);
 await query("INSERT INTO auth_tokens (id_hash,user_id,kind,expires_at) VALUES ($1,$2,'reset',now()+interval '1 hour')", [sha256(token),user.id]);
 await query("INSERT INTO sessions (id_hash,user_id,expires_at) VALUES ($1,$2,now()+interval '1 day')", [sha256(email),user.id]);
 return user;
}
test("reset commits password and session revocation and can only run once", async () => {
 const user=await setup('reset@example.com','valid');
 const results=await Promise.all([applyPasswordReset('valid','new'),applyPasswordReset('valid','other')]);
 assert.equal(results.filter(Boolean).length,1);
 assert.equal((await one('SELECT password_hash FROM users WHERE id=$1',[user.id])).password_hash,'new');
 assert.equal((await query('SELECT * FROM sessions WHERE user_id=$1',[user.id])).length,0);
});
test("failed password update rolls back token consumption and session revocation", async () => {
 const user=await setup('rollback@example.com','rollback');
 await assert.rejects(applyPasswordReset('rollback',null));
 assert.equal((await one('SELECT used_at FROM auth_tokens WHERE id_hash=$1',[sha256('rollback')])).used_at,null);
 assert.equal((await query('SELECT * FROM sessions WHERE user_id=$1',[user.id])).length,1);
 assert.equal(await applyPasswordReset('rollback','new'),user.id);
});
test("disabled users cannot reset credentials", async () => {
 const user=await setup('disabled@example.com','disabled');
 await query("UPDATE users SET status='disabled' WHERE id=$1",[user.id]);
 assert.equal(await applyPasswordReset('disabled','new'),null);
});

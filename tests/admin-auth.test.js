import { test } from "node:test";
import assert from "node:assert/strict";
import { adminConfigured, checkPassword, createSessionToken, verifySessionToken } from "../lib/admin/session-token.js";

test("rotating either admin credential revokes existing cookies", () => {
  process.env.ADMIN_PASSWORD = "old-password-12345";
  process.env.ADMIN_SESSION_SECRET = "a".repeat(32);
  const { token } = createSessionToken();
  assert.ok(verifySessionToken(token));
  process.env.ADMIN_PASSWORD = "new-password-12345";
  assert.equal(verifySessionToken(token), null);
  const next = createSessionToken();
  process.env.ADMIN_SESSION_SECRET = "b".repeat(32);
  assert.equal(verifySessionToken(next.token), null);
});


test("production admin authentication refuses weak configuration", () => {
 const before=process.env.NODE_ENV;
 process.env.NODE_ENV="production";
 process.env.ADMIN_PASSWORD="short";
 process.env.ADMIN_SESSION_SECRET="a".repeat(32);
 assert.equal(adminConfigured(),false);
 assert.equal(checkPassword("short"),false);
 assert.throws(createSessionToken);
 process.env.NODE_ENV=before || "test";
});

// Each test file runs in its own process (node --test), so each gets a fresh embedded database.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export function freshDataDir() {
  const dir = mkdtempSync(path.join(tmpdir(), "vga-test-"));
  process.env.ADMIN_DATA_DIR = dir;
  delete process.env.DATABASE_URL;
  return dir;
}

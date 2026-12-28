// `naive process` with the records on Postgres looks for no business folder: the key says which business it is
// (../signed-in.ts). The database named here does not exist, so nothing needs a Postgres.
//   node packages/naive/src/interfaces/tests/process-on-postgres-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const NAIVE = fileURLToPath(new URL("../cli/naive.ts", import.meta.url));
/** `naive process` typed in an empty folder, with these values in the environment. */
const typed = (env: Readonly<Record<string, string>>) => {
  const cwd = mkdtempSync(join(tmpdir(), "naive-no-folder-"));
  try { return spawnSync(process.execPath, [NAIVE, "process"], { cwd, encoding: "utf8", env: { ...process.env, NAIVE_DATABASE_URL: "", ...env } }); }
  finally { rmSync(cwd, { recursive: true, force: true }); }
};

test("without a database it asks for a business folder", () => {
  const r = typed({});
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no venture here/);
});

test("with a database it goes to the database, and names no folder", () => {
  const r = typed({ NAIVE_DATABASE_URL: "postgres://naive_app@127.0.0.1:1/none", NAIVE_KEY: "test-key" });
  assert.notEqual(r.status, 0);
  assert.doesNotMatch(r.stdout + r.stderr, /no venture here/);
  assert.match(r.stderr, /cannot reach its records/);
});

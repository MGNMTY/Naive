// The schema catalog's test tries a new record schema in a copy, never in the folder every other step reads. Steps run side by
// side, and one that lists the folder while a schema is there for a moment fails when it opens it.
//   node packages/naive/src/records/schema-catalog-probe-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { watch } from "node:fs";
import { join } from "node:path";
import { SCHEMA_DIR } from "./schema-catalog-check.ts";

const root = join(import.meta.dirname, "../../../.."), PROBE = "wire-schema-check-probe.schema.json";
test("the test of the schema catalog puts no schema into the real records folder", async () => {
  const seen: string[] = [], eye = watch(join(root, SCHEMA_DIR), (_kind, name) => { if (name === PROBE) seen.push(name); });
  try {
    // Without this, node's test runner takes the program for a test file of its own and leaves its result out of the exit code.
    const { NODE_TEST_CONTEXT: _outer, ...env } = process.env;
    const [status] = await once(spawn(process.execPath, [join(root, SCHEMA_DIR, "schema-catalog-check-test.ts")], { cwd: root, env, stdio: "ignore" }), "exit");
    assert.equal(status, 0, "the test of the schema catalog passes");
    await new Promise((done) => { setTimeout(done, 100); });
  } finally { eye.close(); }
  assert.deepEqual(seen, []);
});

// A branch that main has moved past is not blamed for the record schemas main changed since (B1 R5, EE-409): a schema the
// branch left alone is read as main has it now, and one it changed is still held to main's copy.
//   node packages/naive/src/records/schema-catalog-behind-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { runPromise } from "../core/effect/run.ts";
import { runSchemaCatalogCheck, SCHEMA_DIR } from "./schema-catalog-check.ts";

const schema = (...required: string[]) => JSON.stringify({ type: "object", properties: Object.fromEntries(["id", ...required].map((p) => [p, { type: "string" }])), required: ["id", ...required] });

/** A branch cut from a main that held two record types. Main then dropped a field one of them had to have, added a type and took one away. */
function behind(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "schema-behind-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args: string[]) => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); };
  const write = (type: string, text: string) => writeFileSync(join(dir, SCHEMA_DIR, `${type}.schema.json`), text);
  const commit = () => { git("add", "-A"); git("commit", "-qm", "a change"); };
  git("init", "-q", "--initial-branch=main"); mkdirSync(join(dir, SCHEMA_DIR), { recursive: true });
  write("metric", schema("window")); write("goal", schema()); write("old", schema()); commit();
  git("branch", "work");
  write("metric", schema()); write("metric-reading", schema()); rmSync(join(dir, SCHEMA_DIR, "old.schema.json")); commit();
  git("switch", "-q", "work");
  return { write, commit, check: () => runPromise(runSchemaCatalogCheck(dir, "main")) };
}

test("what main changed, added and took away after the branch was made is no finding on the branch", async (t) => {
  const run = await behind(t).check();
  assert.deepEqual(run.errors, []);
  assert.equal(run.checked, 3, "every type main has is compared");
});
test("a breaking change the branch makes is a finding, before it is committed and after, whether main moved or not", async (t) => {
  const { write, commit, check } = behind(t);
  write("goal", schema("owner"));
  assert.match((await check()).errors.join(), /^goal: .*new, not listed/);
  commit();
  assert.match((await check()).errors.join(), /^goal: .*new, not listed/);
});
test("a schema both changed is held to main's copy", async (t) => {
  const { write, check } = behind(t);
  write("metric", schema("window", "unit"));
  assert.match((await check()).errors.join(), /^metric: .*new, not listed/);
});

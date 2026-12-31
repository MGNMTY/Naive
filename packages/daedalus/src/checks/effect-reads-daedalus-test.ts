// The Effect rule reads all of Daedalus's own code (EE-542, EE-359), so a new folder of it is never outside the rule.
//   node packages/daedalus/src/checks/effect-reads-daedalus-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { checkPractices, loadResearch } from "../research/check-practices.ts";
import { isEntry, SCOPE, sourceFiles } from "./check-effect-foundation.ts";

const repository = fileURLToPath(new URL("../../../../", import.meta.url));

test("a file of any folder of Daedalus is read, a new folder included", () => {
  for (const file of ["packages/daedalus/src/method/run.ts", "packages/daedalus/src/a-new-folder/a.ts", "packages/daedalus/src/a.ts", "packages/daedalus/scripts/a.ts"])
    assert.ok(SCOPE.some((s) => file.startsWith(`${s}/`)), file);
});

test("the walk of this repository reaches folders the rule left out before", async () => {
  const read = new Set(await Effect.runPromise(sourceFiles(repository).pipe(Effect.provide(NodeFs))));
  for (const file of ["consumer-readiness/check.ts", "done/cli.ts", "groundwork/run-use.ts", "method/run.ts", "migrations/cli.ts", "research/check-practices.ts", "testing/runner.ts"])
    assert.ok(read.has(`packages/daedalus/src/${file}`), file);
});

test("the quick check runs the rule for a change to any folder the rule reads", () => {
  const copy = /const effectScope = (\[.*\]);/.exec(readFileSync(join(repository, "packages/daedalus/scripts/quick-check.ts"), "utf8"));
  assert.deepEqual(JSON.parse(copy?.[1] ?? "[]"), SCOPE);
});

test("of Daedalus's own folders only a command line counts as an entry point", () => {
  for (const file of ["done/cli.ts", "migrations/cli.ts", "testing/cli.ts", "ports/cli.ts"]) assert.ok(isEntry(`packages/daedalus/src/${file}`), file);
  for (const file of ["done/prove.ts", "migrations/registry.ts", "testing/runner.ts", "method/run.ts"]) assert.ok(!isEntry(`packages/daedalus/src/${file}`), file);
});

test("a view's research is what its module exports, and a module that does not load is named", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "research-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const good = join(dir, "good.practices.mjs"), bad = join(dir, "bad.practices.mjs");
  writeFileSync(good, 'export const research = { view: "a", family: "b", sources: [], practices: [] };\n');
  writeFileSync(bad, 'throw new Error("it broke");\n');
  assert.equal((await Effect.runPromise(loadResearch(good))).view, "a");
  const failed = await Effect.runPromise(Effect.flip(loadResearch(bad)));
  assert.equal(failed._tag, "CannotRun"); assert.match(failed.message, /bad\.practices\.mjs: it broke/);
});

test("the practices check still answers for this repository: every view has its research or is on the list of those that owe it", async () => {
  const r = await Effect.runPromise(checkPractices().pipe(Effect.provide(NodeFs)));
  assert.ok(r.views > 0); assert.deepEqual(r.findings, []);
});

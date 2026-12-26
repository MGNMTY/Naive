// Recorded runs (runs.ts): how a run ended, when it still speaks for the code, and the recorder on a real repository.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { Files } from "../../kernel/src/ports/fs.ts";
import { runProcess } from "../../kernel/src/ports/process.ts";
import { runPromise } from "../../kernel/src/ports/run.ts";
import { endedOf, git, isCurrent, treeNow, type Run } from "./runs.ts";

const out = (status: number | null, stdout = "", stderr = "") => ({ status, stdout, stderr });

test("a run ends as its exit and its tests say, and never passes when no test did", () => {
  assert.equal(endedOf(out(0, "pass  a rule\n")).ended, "passed");
  assert.equal(endedOf(out(0, "# tests 2\n# pass 2\n# fail 0\n# skipped 0\n")).ended, "passed");
  assert.equal(endedOf(out(1, "# tests 2\n# pass 1\n# fail 1\n")).ended, "failed");
  const none = endedOf(out(0, "# tests 0\n# pass 0\n# fail 0\n# skipped 0\n"));
  assert.equal(none.ended, "empty", "a name pattern that matches no test exits 0");
  assert.equal(endedOf(out(0, "# tests 3\n# pass 0\n# fail 0\n# skipped 3\n")).ended, "empty", "every test skipped");
  assert.equal(endedOf(out(null)).ended, "failed", "a signal killed it");
});

test("a failed run says why, in its own words", () => {
  assert.deepEqual(endedOf(out(1, "pass  one\nFAIL  two: got 3\n")).said, ["FAIL  two: got 3"]);
  assert.ok(endedOf(out(1, "", "")).said[0]!.includes("exited 1"));
  assert.ok(endedOf(out(null)).said[0]!.includes("killed"));
});

const run: Run = { command: ["node", "a-test.ts"], commit: "c", tree: "t", at: "2026-12-25T00:00:00.000Z", ms: 1, ended: "passed", said: [], files: ["src/a.ts", "a-test.ts"], dirs: ["cases"] };
const known = (d: string) => ["", "src", "cases"].includes(d);

test("a run speaks for the code until something it read changes", () => {
  assert.equal(isCurrent(run, [], known), true);
  assert.equal(isCurrent(run, ["src/other.ts"], known), true);
  assert.equal(isCurrent(run, ["src/a.ts"], known), false, "a file it loaded");
  assert.equal(isCurrent(run, ["cases/new.json"], known), false, "a new file in a folder it listed");
  assert.equal(isCurrent(run, ["package-lock.json"], known), false, "the packages it ran with");
});

test("an edit of the same size in the same second is still a change", () => runPromise(Effect.gen(function* () {
  const fs = yield* Files;
  const root = yield* fs.makeTempDirectory("runs-tree-");
  const touch = (path: string, tenth: number) => runProcess({ feature: "runs-test", command: "touch", args: ["-d", `2026-01-01T00:00:00.${tenth}`, path], cwd: root });
  yield* Effect.gen(function* () {
    yield* git(root, ["init", "-q"]);
    // git would also see the edit by the time the file itself was touched, when that second has passed.
    yield* git(root, ["config", "core.trustctime", "false"]);
    yield* fs.writeText(join(root, "a.ts"), "sent");
    yield* touch("a.ts", 1);
    yield* git(root, ["add", "a.ts"]);
    yield* touch(".git/index", 5);
    const before = yield* treeNow(root);
    yield* fs.writeText(join(root, "a.ts"), "lost");
    yield* touch("a.ts", 7);
    assert.notEqual(yield* treeNow(root), before);
  }).pipe(Effect.ensuring(Effect.ignore(fs.remove(root))));
})));

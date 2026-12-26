// The tests and checks nothing runs (unrun.ts), on small made-up repositories: what counts as run, and what only looks it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RULES } from "../rules/registry.ts";
import { unrun, type Tree } from "./unrun.ts";

const tree = (code: Record<string, string>, more: Partial<Tree> = {}): Tree => ({ code: new Map(Object.entries(code)), steps: ["node all-test.ts"], scripts: [], rules: [], entries: [], cases: [], ...more });
const files = (t: Tree) => unrun(t).map((u) => u.file);

test("a test or a check that nothing starts is named", () => {
  assert.deepEqual(files(tree({ "all-test.ts": "", "lost-test.ts": "", "check-lost.ts": "", "helper.ts": "" })), ["check-lost.ts", "lost-test.ts"]);
});

test("a test runs when a step, a workflow, an import or a corpus case on this repository starts it", () => {
  const code = { "all-test.ts": "import \"./part-test.ts\";", "part-test.ts": "", "ci-test.ts": "", "check-tried.ts": "" };
  const entries = [{ id: "a:tried", file: "check-tried.ts", about: "", run: { _tag: "command" as const, argv: ["node", "check-tried.ts"] as const } }];
  const good = { id: "good", check: "a:tried", source: { _tag: "seed" as const }, about: "", expect: "pass" as const };
  assert.deepEqual(files(tree(code, { scripts: ["run: node ci-test.ts"], entries, cases: [good] })), []);
  // A case that changes the repository first says nothing about the repository.
  assert.deepEqual(files(tree(code, { scripts: ["run: node ci-test.ts"], entries, cases: [{ ...good, edits: [{ remove: "x" }] }] })), ["check-tried.ts"]);
});

test("a check a test starts by its name runs, and one that is only spoken of does not", () => {
  const t = (text: string) => files(tree({ "all-test.ts": text, "src/check-ready.ts": "" }));
  assert.deepEqual(t("run(\"check-ready.ts\", [dir])"), []);
  assert.deepEqual(t("spawn(\"node\", join(repo, \"src/check-ready.ts\"))"), []);
  assert.deepEqual(t("result[0].check === \"src/check-ready.ts\""), []);
  assert.deepEqual(t("// see src/check-ready.ts"), ["src/check-ready.ts"]);
  assert.deepEqual(t("const TOLD = { \"src/check-ready.ts\": plain(\"no term is decided\") };"), ["src/check-ready.ts"]);
  assert.deepEqual(t("import type { Ready } from \"./src/check-ready.ts\";"), ["src/check-ready.ts"]);
});

test("a rule whose command runs another file is named", () => {
  const rule = RULES.find((r) => r.run._tag === "command" && r.run.argv.includes(r.file))!;
  assert.deepEqual(unrun(tree({}, { rules: [rule] })), []);
  assert.deepEqual(unrun(tree({}, { rules: [{ ...rule, file: "elsewhere.ts" }] })), [{ file: rule.id, why: "runs something else" }]);
});

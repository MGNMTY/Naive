// A test has to fail before the code only for a bug a cheap test shows, which a build says in its spec's `bug` (EE-778). The
// test of any other build may come in one commit with its code. What stays for both: a build that is no plan lists a
// test, the test passes at the head, it is locked from the commit its record names, and a correction can't empty one that
// failed there as agreed. The check runs on real repositories.
//   node packages/daedalus/scripts/preflight-bug-first-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PREFLIGHT = fileURLToPath(new URL("./preflight.ts", import.meta.url));
const TEST = "src/add-test.mjs", RECORD = "docs/master/daedalus/builds/b1.json";
const asserts = (sum: number) => `import assert from "node:assert/strict";\nimport { add } from "./add.mjs";\nassert.equal(add(2, 3), ${sum});\n`;
const body = (text: string) => ({ "src/add.mjs": `export const add = (a, b) => ${text};\n` });
const WRONG = body("a - b"), RIGHT = body("a + b"), BUG = { bug: "add takes the second number away" };

/** A branch whose first commit is the one its record names. `then` is what the branch holds after it, and `corrected` a locked file it corrects. */
function change(t: TestContext, first: Record<string, string>, spec: object, then: Record<string, string> = {}, later: object = spec, corrected?: string) {
  const dir = mkdtempSync(join(tmpdir(), "bug-first-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...a: string[]) => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", ...a], { cwd: dir, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  const commit = (files: Record<string, string>) => { for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text); } git("add", "-A"); git("commit", "-qm", "c"); return git("rev-parse", "HEAD"); };
  const record = (skeleton: string, more: object) => ({ [RECORD]: JSON.stringify({ id: "b1", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", buy_or_build: { explored: [{ name: "a library", where: "its page", outcome: "a test" }], decided: "build", decided_by: "EE-1" }, outside: [], spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST], frozen: [], agreed_by: "EE-1", ...more, skeleton } }) });
  git("init", "-q", "--initial-branch=main");
  commit({
    ...WRONG, "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n", "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }), "docs/decisions/EE-2.json": JSON.stringify({ status: "in-force" }),
    "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-29", lines: [{ paths: "src/**", verdict: "add", why: "a test" }] }), "docs/master/no-spec-builds.json": JSON.stringify({ about: "none", builds: [] }),
  });
  git("switch", "-qc", "work");
  const skeleton = commit({ ...first, ...record("", spec) });
  if (corrected === undefined) commit({ ...then, ...record(skeleton, later) });
  else commit(record(skeleton, { ...later, corrections: [{ file: corrected, at: commit(then), what: "another sum, as agreed", agreed_by: "EE-2" }] }));
  const r = spawnSync(process.execPath, [PREFLIGHT, "--root", dir, "--base", "main", "--head", "work", "--json"], { encoding: "utf8" });
  assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
  return { merges: r.status === 0, failing: (JSON.parse(r.stdout) as { failing: string[] }).failing };
}
const merges = { merges: true, failing: [] }, stopped = (...failing: string[]) => ({ merges: false, failing });

test("a build that is no bug merges with its test and its code in one commit", (t) => {
  assert.deepEqual(change(t, { ...RIGHT, [TEST]: asserts(5) }, {}), merges);
});
test("a bug merges when its test failed before the repair, and stops when it never did", (t) => {
  assert.deepEqual(change(t, { [TEST]: asserts(5) }, BUG, RIGHT), merges);
  assert.deepEqual(change(t, { ...RIGHT, [TEST]: asserts(5) }, BUG), stopped(`test/${TEST}`));
});
test("a build that says it repairs a bug can't take that back after the commit its record names", (t) => {
  assert.deepEqual(change(t, { ...RIGHT, [TEST]: asserts(5) }, BUG, {}, {}), stopped("spec-hash/b1"));
});
test("a build with no test stops, a bug or not", (t) => {
  for (const spec of [{}, BUG]) assert.deepEqual(change(t, RIGHT, { ...spec, acceptance: [] }), stopped("spec/b1/acceptance"));
});
test("a test that fails at the head stops, a bug or not", (t) => {
  for (const spec of [{}, BUG]) assert.deepEqual(change(t, { [TEST]: asserts(5) }, spec), stopped(`test/${TEST}`));
});
test("a test loosened after the commit the record names stops, a bug or not", (t) => {
  for (const spec of [{}, BUG]) assert.deepEqual(change(t, { [TEST]: asserts(5) }, spec, { [TEST]: asserts(-1) }), stopped("frozen/b1"));
});
test("a correction can't empty a test that failed as it was agreed, also when it corrects a file the test reads", (t) => {
  const WANT = "src/want.mjs", want = (sum: number) => ({ [WANT]: `export const want = ${sum};\n` });
  const reads = 'import assert from "node:assert/strict";\nimport { add } from "./add.mjs";\nimport { want } from "./want.mjs";\nassert.equal(add(2, 3), want);\n';
  for (const spec of [{ frozen: [WANT] }, { frozen: [WANT], ...BUG }]) {
    assert.deepEqual(change(t, { [TEST]: reads, ...want(5) }, spec, want(-1), spec, WANT), stopped(`test/${TEST}`));
    assert.deepEqual(change(t, { [TEST]: reads, ...want(5) }, spec, { ...body("a * b"), ...want(6) }, spec, WANT), merges);
  }
});
test("a build that is no bug merges with a corrected test that passed as it was agreed", (t) => {
  assert.deepEqual(change(t, { ...RIGHT, [TEST]: asserts(5) }, {}, { [TEST]: `${asserts(5)}assert.equal(add(0, 0), 0);\n` }, {}, TEST), merges);
});

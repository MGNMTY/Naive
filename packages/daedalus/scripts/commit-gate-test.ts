// Code needs a rule before it is committed, and a test that holds a rule has to run it before it lands (EE-787). The checks
// run on real repositories, with git's own hook. The order of events is docs/master/daedalus/models/commit-gate/CommitGate.tla.
//   node packages/daedalus/scripts/commit-gate-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { changedFunctions, changedLines, cutsIn, owes } from "../src/testing/diff-coverage.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url)), PREFLIGHT = join(ROOT, "packages/daedalus/scripts/preflight.ts"), HOOKS = "packages/daedalus/scripts/ship/hooks";
const CODE = "packages/x/sum.mjs", TEST = "packages/x/sum-test.mjs", OLD = "packages/x/old-test.mjs", RECORD = "docs/master/daedalus/builds/b1.json", LINE = "docs/master/five-step/e1.json";
const sum = { [CODE]: "export const add = (a, b) => a + b;\n" };
const loads = 'import "./sum.mjs";\n', calls = 'import assert from "node:assert/strict";\nimport { add } from "./sum.mjs";\nassert.equal(add(2, 3), 5);\n';
const inAChild = 'import assert from "node:assert/strict";\nimport { spawnSync } from "node:child_process";\nconst r = spawnSync(process.execPath, ["-e", "import(\'./packages/x/sum.mjs\').then((m) => process.exit(m.add(2, 3)))"]);\nassert.equal(r.status, 5);\n';
const RULE = { source: "X-1", case: "two numbers are added", test: TEST };

class Desk {
  readonly dir = mkdtempSync(join(tmpdir(), "commit-gate-"));
  constructor(t: TestContext, main: Record<string, string> = {}) {
    t.after(() => rmSync(this.dir, { recursive: true, force: true }));
    this.git("init", "-q", "--initial-branch=main");
    this.write({
      "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n", "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }),
      "docs/master/no-spec-builds.json": JSON.stringify({ about: "none", builds: [] }), ...main,
    });
    this.commit(); this.mainIs("HEAD"); this.git("switch", "-qc", "work");
    // The hook as npm install sets it, and beside it a preflight that hands its words to the real one, about this repository.
    this.write({
      [`${HOOKS}/pre-commit`]: readFileSync(join(ROOT, HOOKS, "pre-commit"), "utf8"), ".git/info/exclude": "packages/daedalus/\n",
      "packages/daedalus/scripts/preflight.ts": `import { spawnSync } from "node:child_process";\nprocess.exit(spawnSync(process.execPath, [${JSON.stringify(PREFLIGHT)}, ...process.argv.slice(2), "--root", ${JSON.stringify(this.dir)}], { stdio: "inherit" }).status ?? 1);\n`,
    });
    chmodSync(join(this.dir, HOOKS, "pre-commit"), 0o755); this.git("config", "core.hooksPath", HOOKS);
  }
  tried(...a: string[]) { return spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", ...a], { cwd: this.dir, encoding: "utf8" }); }
  git(...a: string[]): string { const r = this.tried(...a); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); }
  write(files: Record<string, string>): void { for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(this.dir, p)), { recursive: true }); writeFileSync(join(this.dir, p), text); } }
  mainIs(ref: string): void { this.git("update-ref", "refs/remotes/origin/main", ref); }
  commit(...a: string[]): string { this.git("add", "-A"); this.git("commit", "-qm", "c", ...a); return this.git("rev-parse", "HEAD"); }
  /** What git says to a commit of everything that changed. */
  asks(files: Record<string, string>): { readonly taken: boolean; readonly said: string } {
    this.write(files); this.git("add", "-A");
    const r = this.tried("commit", "-qm", "c");
    return { taken: r.status === 0, said: r.stderr };
  }
}
const line = (paths = "packages/x/**") => ({ [LINE]: JSON.stringify({ id: "e1", date: "2026-12-30", lines: [{ paths, verdict: "add", why: "a test" }] }) });
const record = (more: object = {}, spec: object = {}) => ({ [RECORD]: JSON.stringify({ id: "b1", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", buy_or_build: { explored: [{ name: "a test", where: "a test", outcome: "a test" }], decided: "build", decided_by: "EE-1" }, outside: [], ...more, spec: { version: 1, kinds: [], effect: [], edge_cases: [RULE], acceptance: [TEST], skeleton: "", frozen: [], agreed_by: "EE-1", ...spec } }) });

/** Whether a finished change may land, and what stops it. */
function lands(t: TestContext, files: Record<string, string>, more: object = {}, spec: object = {}, main: Record<string, string> = {}) {
  const d = new Desk(t, main);
  d.write({ ...line(), ...files, ...record(more, spec) });
  const skeleton = d.commit(); d.write(record(more, { ...spec, skeleton })); d.commit();
  const r = spawnSync(process.execPath, [PREFLIGHT, "--root", d.dir, "--json"], { encoding: "utf8" });
  assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
  const { failing, held = [] } = JSON.parse(r.stdout) as { failing: string[]; held?: { fn: { name: string }; rules: string[] }[] };
  return { lands: r.status === 0, failing, held: held.map((h) => `${h.fn.name}: ${h.rules.join("; ")}`) };
}
const ADD = `ran/${CODE}:1 add`, landed = { lands: true, failing: [], held: ["add: X-1: two numbers are added"] }, stopped = { lands: false, failing: [ADD], held: [] };

test("git refuses a commit of code that no build record covers, and takes it once one does", (t) => {
  const d = new Desk(t);
  const first = d.asks(sum);
  assert.equal(first.taken, false);
  assert.match(first.said, /no build record[\s\S]*Not committed \(EE-787\)/);
  assert.deepEqual(d.asks({ ...line("packages/y/**"), ...record() }).said.match(/ {2}path\/\S+/g), [`  path/${CODE}`], "a record whose plan names another folder does not cover it");
  assert.equal(d.asks(line()).taken, true);
});
test("a commit needs no test yet, because a test may come later in the same change (EE-778)", (t) => {
  assert.equal(new Desk(t).asks({ ...sum, ...line(), ...record() }).taken, true);
});
test("a record that names no design and gives no reason holds the commit back", (t) => {
  const r = new Desk(t).asks({ ...sum, ...line(), ...record({ no_design: undefined }) });
  assert.equal(r.taken, false);
  assert.match(r.said, /spec\/b1\/design/);
});
test("a commit of documents alone needs no record", (t) => {
  assert.equal(new Desk(t).asks({ "docs/notes.md": "words\n" }).taken, true);
});
test("only what is staged is judged, and not what is only edited", (t) => {
  const d = new Desk(t);
  d.write({ ...sum, "docs/notes.md": "words\n" }); d.git("add", "docs/notes.md");
  assert.equal(d.tried("commit", "-qm", "c").status, 0);
  assert.equal(d.tried("commit", "-qam", "c", "--allow-empty").status, 0, "an untracked file is in no commit");
  d.git("add", CODE);
  assert.equal(d.tried("commit", "-qm", "c").status, 1);
});
test("joining main asks nothing about the code main brings, also after a clash", (t) => {
  const d = new Desk(t, { "docs/a.md": "one\n" });
  d.git("switch", "-q", "main"); d.write({ ...sum, "docs/a.md": "two\n" }); d.git("add", "-A"); d.git("commit", "-q", "--no-verify", "-m", "main moves"); d.mainIs("main");
  d.git("switch", "-q", "work"); assert.equal(d.asks({ "docs/a.md": "three\n" }).taken, true);
  assert.notEqual(d.tried("merge", "origin/main").status, 0);
  assert.equal(d.asks({ "docs/a.md": "both\n" }).taken, true);
});
test("with no main to compare with, the commit is refused and the reason is given", (t) => {
  const d = new Desk(t); d.git("update-ref", "-d", "refs/remotes/origin/main"); d.git("branch", "-qD", "main");
  const r = d.asks(sum);
  assert.equal(r.taken, false);
  assert.match(r.said, /origin\/main/);
});
test("a change lands when a test that holds a rule ran each function it adds, and the rule is named", (t) => {
  assert.deepEqual(lands(t, { ...sum, [TEST]: calls }), landed);
});
test("a function that ran only in a process the test started counts as run", (t) => {
  assert.deepEqual(lands(t, { ...sum, [TEST]: inAChild }), landed);
});
test("a test that only loads the file has not run the function", (t) => {
  assert.deepEqual(lands(t, { ...sum, [TEST]: loads }), stopped);
});
test("a file no test loads stops the change", (t) => {
  assert.deepEqual(lands(t, { ...sum, [TEST]: "\n" }), stopped);
});
test("a test that no rule of the build names does not count, though it ran the function", (t) => {
  assert.deepEqual(lands(t, { ...sum, [TEST]: calls }, {}, { edge_cases: [] }), stopped);
});
test("a test main already has counts once the record says which rule it holds, and not before", (t) => {
  const main = { [OLD]: calls };
  assert.deepEqual(lands(t, { ...sum, [TEST]: loads }, {}, {}, main), stopped);
  assert.deepEqual(lands(t, { ...sum, [TEST]: loads }, { already_held: [{ source: "X-2", case: "sums are right", test: OLD }] }, {}, main), { ...landed, held: ["add: X-2: sums are right"] });
});
test("a test that fails holds nothing", (t) => {
  assert.deepEqual(lands(t, { ...sum, [TEST]: loads, [OLD]: `${calls}process.exit(1);\n` }, { already_held: [{ source: "X-2", case: "sums are right", test: OLD }] }), stopped);
});
test("a function edited only by taking lines out owes a test like any other edit", (t) => {
  const main = { [CODE]: "export const add = (a, b) => {\n  if (a < 0) throw new Error(\"negative\");\n  return a + b;\n};\n" }, less = { [CODE]: "export const add = (a, b) => {\n  return a + b;\n};\n" };
  assert.deepEqual(lands(t, { ...less, [TEST]: loads }, {}, {}, main), stopped);
  assert.deepEqual(lands(t, { ...less, [TEST]: calls }, {}, {}, main), landed);
});

test("a changed line belongs to the innermost function around it, or to the one that begins on it", () => {
  const text = [
    "// a comment", "export const LIMIT = 3;", "export type T = string;", "export const one = (a: number) => a + 1;", "export const whole = Effect.fn(\"whole\")(function* () {",
    "  yield* 1;", "  each(() => {", "    work();", "  });", "});", "class A {", "  constructor() { work(); }", "}", "export function last() {", "  // why", "", "}",
  ].join("\n");
  const names = (...lines: number[]) => changedFunctions("a.ts", text, lines).map((f) => f.name);
  assert.deepEqual(names(1, 2, 3), []);
  assert.deepEqual(names(4), ["one"]);
  assert.deepEqual(names(5), ["whole"]);
  assert.deepEqual(names(6), ["whole"]);
  assert.deepEqual(names(8), ["a function with no name"]);
  assert.deepEqual(names(12), ["the constructor of A"]);
  assert.deepEqual(names(15, 16), []);
  assert.deepEqual(names(14, 4), ["one", "last"]);
});
test("the changed lines are read from git's own difference, a line that looks like a header included", () => {
  const diff = ["diff --git a/packages/a.ts b/packages/a.ts", "--- a/packages/a.ts", "+++ b/packages/a.ts", "@@ -1 +1,2 @@", "-x", "+++ b/packages/no.ts", "+y", "@@ -9,2 +10,0 @@", "-gone", "-gone",
    "diff --git a/packages/b.ts b/packages/b.ts", "+++ b/packages/b.ts", "@@ -0,0 +4 @@", "+z"].join("\n");
  assert.deepEqual([...changedLines(diff)], [["packages/a.ts", [1, 2]], ["packages/b.ts", [4]]]);
});
test("code taken out belongs to the innermost function that begins before it and ends after it", () => {
  const text = ["export function a() {", "  work();", "}", "export function b() {", "  each(() => {", "    work();", "  });", "}"].join("\n");
  const names = (before: number, after = before + 1) => changedFunctions("a.ts", text, [], [{ before, after }]).map((f) => f.name);
  assert.deepEqual([names(1), names(2), names(1, 3)], [["a"], ["a"], ["a"]]);
  assert.deepEqual([names(4), names(7)], [["b"], ["b"]]);
  assert.deepEqual([names(5), names(6)], [["a function with no name"], ["a function with no name"]]);
  assert.deepEqual([names(0), names(3), names(8)], [[], [], []], "a function taken out whole leaves nothing to run");
});
test("a place where code went is read from git's own difference, and a comment that went is none", () => {
  const file = (name: string, ...hunks: string[]) => [`diff --git a/${name} b/${name}`, `--- a/${name}`, `+++ b/${name}`, ...hunks];
  const diff = [...file("packages/a.ts", "@@ -9,2 +8,0 @@ f", "-  guard();", "-", "@@ -20 +18 @@", "-  guard();", "+  // no guard", "@@ -30 +28 @@", "-  old();", "+  now();", "@@ -40 +38,0 @@", "-  // why"),
    ...file("packages/b.ts", "@@ -4 +3,0 @@", "-diff --git a/no.ts b/no.ts"), "diff --git a/packages/c.ts b/packages/c.ts", "--- a/packages/c.ts", "+++ /dev/null", "@@ -1 +0,0 @@", "-x"].join("\n");
  assert.deepEqual([...cutsIn(diff)], [["packages/a.ts", [{ before: 8, after: 9 }, { before: 17, after: 19 }]], ["packages/b.ts", [{ before: 3, after: 4 }]]]);
});
test("our own code owes a test, and a test, a use, a design and a document do not", () => {
  assert.deepEqual(["packages/a/b.ts", "scripts/c.mjs", "packages/a/b-test.ts", "packages/a/b.use.ts", "packages/a/b.design.ts", "packages/a/c-for-tests.ts", "docs/a.ts", "packages/a/README.md", "packages/a/t.d.ts"].filter(owes), ["packages/a/b.ts", "scripts/c.mjs"]);
});

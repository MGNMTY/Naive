// What a build is planned by may arrive in the pull request that builds it (EE-777): the view it realizes, the five-step
// line over its code, and the decision it cites. The build still has a record, and what a person agreed stays locked. On
// real repositories: main and a change are commits in a temporary folder, and the check is `preflight.ts`, the one main
// requires, in a process of its own. A change merges when it exits 0.
//   node packages/daedalus/scripts/preflight-plan-with-code-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { GATES, type Change } from "./ship/before-push.ts";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const VIEW = "docs/master/D11-build-readiness/README.md", FIVE = "docs/master/five-step/e1.json", DECISION = "docs/decisions/EE-1.json";
const RECORD = "docs/master/daedalus/builds/b2.json", TEST = "src/add-test.mjs";
type Files = Record<string, string>;
const view = (fold = "verified by Torian"): Files => ({ [VIEW]: `| Fold pass | ${fold} |\n` });
const plan = (paths = "src/**"): Files => ({ [FIVE]: JSON.stringify({ id: "e1", date: "2026-12-29", lines: [{ paths, verdict: "add", why: "a test" }] }) });
const decision = (status = "in-force"): Files => ({ [DECISION]: JSON.stringify({ status }) });
const PLANNED: Files = { ...view(), ...plan(), ...decision() };

/** main with `onMain`, and a branch from it that holds a build with `brought`, its test locked at the skeleton. */
function pull(t: TestContext, onMain: Files, brought: Files, more: { readonly record?: boolean; readonly last?: Files } = {}) {
  const root = mkdtempSync(join(tmpdir(), "plan-with-code-")); t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args: string[]): string => {
    const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`); return r.stdout.trim();
  };
  const commit = (files: Files): string => {
    for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
    git("add", "--all"); git("commit", "--quiet", "--message", Object.keys(files).join(", ")); return git("rev-parse", "HEAD");
  };
  const record = (skeleton: string): Files => more.record === false ? {} : { [RECORD]: JSON.stringify({ id: "b2", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", buy_or_build: { explored: [{ name: "a library", where: "its page", outcome: "a test" }], decided: "build", decided_by: "EE-1" }, outside: [],
    spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST], skeleton, frozen: [TEST], agreed_by: "cmsg_1" } }) };
  const asserts = 'import assert from "node:assert/strict";\nimport { add } from "./add.mjs";\nassert.equal(add(2, 3), 5);\n';
  git("init", "--quiet", "--initial-branch=main");
  commit({ "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: [] }), ...onMain });
  git("switch", "--quiet", "--create", "work");
  const skeleton = commit({ ...brought, "src/add.mjs": "export const add = () => undefined;\n", [TEST]: asserts, ...record("") });
  commit({ "src/add.mjs": "export const add = (a, b) => a + b;\n", ...record(skeleton), ...more.last });
  const check = (base = "main", head = "work", ...args: string[]) => {
    const r = spawnSync(process.execPath, [PREFLIGHT, "--root", root, "--base", base, "--head", head, ...args, "--json"], { encoding: "utf8" });
    assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
    const { state, failing } = JSON.parse(r.stdout) as { state: string; failing: string[] };
    return { merges: r.status === 0, state, failing };
  };
  return { git, commit, check };
}
const READY = { merges: true, state: "ready", failing: [] };

test("a build whose view, five-step line and decision all arrive with its code merges", (t) => {
  assert.deepEqual(pull(t, {}, PLANNED).check(), READY);
});
test("each of the three may arrive with the code while the others are on main", (t) => {
  for (const part of [view(), plan(), decision()]) {
    const rest = Object.fromEntries(Object.entries(PLANNED).filter(([path]) => !(path in part)));
    assert.deepEqual(pull(t, rest, part).check(), READY, Object.keys(part).join());
  }
});
test("the merge queue's squash of it merges too", (t) => {
  const { git, commit, check } = pull(t, {}, PLANNED), proof = git("rev-parse", "work"), base = git("rev-parse", "main");
  git("switch", "--quiet", "main"); git("merge", "--quiet", "--squash", "work"); const head = commit({ "notes.txt": "" });
  git("switch", "--quiet", "--create", "queue", base); git("merge", "--quiet", "--squash", "work"); git("commit", "--quiet", "--message", "squash");
  assert.notEqual(git("rev-parse", "HEAD"), head);
  assert.deepEqual(check(base, "queue", "--proof-head", proof), READY);
});
test("a part that is neither on main nor in the change still stops it, and is named", (t) => {
  for (const [path, name] of [[VIEW, "view/D11"], [FIVE, "five-step/e1"], [DECISION, "decision/EE-1"]] as const) {
    const r = pull(t, {}, Object.fromEntries(Object.entries(PLANNED).filter(([p]) => p !== path))).check();
    assert.equal(r.merges, false); assert.ok(r.failing.includes(name), `${path}: ${r.failing.join(", ")}`);
  }
});
test("what the change makes of a part counts, and not what main still says", (t) => {
  for (const [part, name] of [[view("new 2026-12-29"), "view/D11"], [plan("other/**"), "path/src/add.mjs"], [decision("proposed"), "decision/EE-1"]] as const) {
    const r = pull(t, PLANNED, part).check();
    assert.equal(r.merges, false); assert.ok(r.failing.includes(name), `${name}: ${r.failing.join(", ")}`);
  }
});
test("a part main changed after the branch was made is read as main has it now", (t) => {
  const { git, commit, check } = pull(t, { ...view(), ...plan() }, {});
  assert.deepEqual(check().failing, ["decision/EE-1"]);
  git("switch", "--quiet", "main"); commit(decision());
  assert.deepEqual(check(), READY);
  commit(decision("superseded"));
  assert.deepEqual(check().failing, ["decision/EE-1"]);
});
test("code with its whole plan and no build record still stops", (t) => {
  assert.deepEqual(pull(t, {}, PLANNED, { record: false }).check(), { merges: false, state: "unplanned", failing: ["build-record"] });
});
test("a locked test that is loosened still stops, with the plan in the change or on main", (t) => {
  for (const [onMain, brought] of [[{}, PLANNED], [PLANNED, {}]] as const) {
    const r = pull(t, onMain, brought, { last: { [TEST]: 'import "./add.mjs";\n', "src/add.mjs": "export const add = (a, b) => a - b;\n" } }).check();
    assert.equal(r.merges, false); assert.ok(r.failing.includes("frozen/b2"), r.failing.join(", "));
  }
});
test("nothing asks how a pull request relates to the other open ones, on GitHub or before a push", () => {
  const change: Change = { root: ".", repo: "o/r", base: "origin/main", head: "HEAD", branch: "work", body: "body.md", pr: 1, docsOnly: false, openBuild: true, builds: ["b2"] };
  for (const c of [change, { ...change, pr: null, docsOnly: true }]) assert.deepEqual(GATES.filter((g) => g.command(c)?.some((w) => /catch-up/.test(w))).map((g) => g.name), []);
  assert.doesNotMatch(readFileSync(new URL("../../../.github/workflows/preflight.yml", import.meta.url), "utf8"), /--catch-up/);
});

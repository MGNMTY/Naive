// The preflight (D11 gates 5 and 6): what a person agreed is what merges. An acceptance test is frozen whether or not the
// spec's frozen list names it, and a spec that named a skeleton changes only under a new agreement. On real repositories:
// main and a change are commits in a temporary folder, and the check is `preflight.ts`, the one main requires, in a process
// of its own. A change merges when it exits 0.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });

type Files = Record<string, string>;
function repository(): { git: (...args: string[]) => string; commit: (files: Files) => string; check: (head: string) => { merges: boolean; state: string; failing: string[] } } {
  const root = mkdtempSync(join(tmpdir(), "build-rules-"));
  folders.push(root);
  const git = (...args: string[]): string => {
    const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };
  git("init", "--quiet", "--initial-branch=main");
  return {
    git,
    commit: (files) => {
      for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
      git("add", "--all");
      git("commit", "--quiet", "--message", Object.keys(files).join(", "));
      return git("rev-parse", "HEAD");
    },
    check: (head) => {
      const r = spawnSync(process.execPath, [PREFLIGHT, "--root", root, "--base", "main", "--head", head, "--json"], { encoding: "utf8" });
      assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
      const { state, failing } = JSON.parse(r.stdout) as { state: string; failing: string[] };
      return { merges: r.status === 0, state, failing };
    },
  };
}
const VIEW = "docs/master/D11-build-readiness/README.md", FIVE = "docs/master/five-step/e1.json", DECISION = "docs/decisions/EE-1.json", NO_SPEC = "docs/master/no-spec-builds.json";
const readme = (fold: string): string => `| Fold pass | ${fold} |\n`;
const fiveStep = (...paths: string[]): string => JSON.stringify({ id: "e1", date: "2026-12-15", lines: paths.map((p) => ({ paths: p, verdict: "add", why: "a test" })) });
const decided = (status: string): string => JSON.stringify({ status });

function build(frozen: (test: string) => string[]) {
  const { git, commit, check } = repository();
  const TEST = "src/add-test.mjs", RECORD = "docs/master/daedalus/builds/b2.json";
  const asserts = (sum: number): string => `import assert from "node:assert/strict";\nimport { add } from "./add.mjs";\nassert.equal(add(2, 3), ${sum});\n`;
  const body = (text: string): Files => ({ "src/add.mjs": `export const add = (a, b) => ${text};\n` });
  const spec = { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST], skeleton: "", frozen: frozen(TEST), agreed_by: "EE-1" };
  const record = (over: Partial<Record<keyof typeof spec, unknown>>): Files => ({ [RECORD]: JSON.stringify({ id: "b2", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", spec: { ...spec, ...over } }) });
  commit({ [VIEW]: readme("verified by Torian"), [FIVE]: fiveStep("src/**"), [DECISION]: decided("in-force"), [NO_SPEC]: JSON.stringify({ about: "builds older than specs", builds: [] }) });
  git("switch", "--quiet", "--create", "skeleton");
  const skeleton = commit({ ...body("undefined"), [TEST]: asserts(5), ...record({}) });
  commit(record({ skeleton }));
  return { git, commit, check, TEST, asserts, body, record, skeleton };
}

test("MergedMeetsSpec: a builder who weakens an acceptance test does not merge, also when the spec's frozen list leaves that test out", () => {
  const { git, commit, check, TEST, asserts, body } = build(() => []);
  git("switch", "--quiet", "--create", "weakened");
  commit({ ...body("a - b"), [TEST]: asserts(-1) });
  const r = check("weakened");
  assert.equal(r.merges, false);
  assert.ok(r.failing.includes("frozen/b2"), r.failing.join(", "));
});
test("MergedMeetsSpec: a builder who amends the spec, weakens its test and calls that commit the skeleton does not merge on the old agreement", () => {
  const { git, commit, check, TEST, asserts, body, record } = build((t) => [t]);
  git("switch", "--quiet", "--create", "own-skeleton");
  const own = commit({ [TEST]: asserts(-1), ...record({ edge_cases: [{ source: "mine", case: "subtract", test: TEST }] }) });
  commit({ ...body("a - b"), ...record({ skeleton: own, edge_cases: [{ source: "mine", case: "subtract", test: TEST }] }) });
  const r = check("own-skeleton");
  assert.equal(r.merges, false);
  assert.ok(r.failing.includes("agreed/b2"), r.failing.join(", "));
});
test("a builder who fills the body and leaves the test alone merges, also when the frozen list leaves that test out", () => {
  const { git, commit, check, body } = build(() => []);
  git("switch", "--quiet", "--create", "filled");
  commit(body("a + b"));
  assert.deepEqual(check("filled"), { merges: true, state: "ready", failing: [] });
});
test("a spec amended under a new agreement, with its own skeleton, merges", () => {
  const { git, commit, check, TEST, asserts, body, record } = build((t) => [t]);
  git("switch", "--quiet", "--create", "agreed-again");
  const agreed = { edge_cases: [{ source: "EE-1", case: "subtract", test: TEST }], agreed_by: "cmsg_2" };
  const recut = commit({ [TEST]: asserts(-1), ...record(agreed) });
  commit({ ...body("a - b"), ...record({ ...agreed, skeleton: recut }) });
  assert.deepEqual(check("agreed-again"), { merges: true, state: "ready", failing: [] });
});
test("a spec amended on the old agreement and then put back is the agreed one, and merges", () => {
  const { git, commit, check, body, record } = build((t) => [t]);
  git("switch", "--quiet", "--create", "put-back");
  const recut = git("rev-parse", "HEAD");
  const original = readFileSync(join(git("rev-parse", "--show-toplevel"), "docs/master/daedalus/builds/b2.json"), "utf8");
  commit({ ...record({ frozen: [], skeleton: recut }) });
  commit({ ...body("a + b"), "docs/master/daedalus/builds/b2.json": original });
  assert.deepEqual(check("put-back"), { merges: true, state: "ready", failing: [] });
});

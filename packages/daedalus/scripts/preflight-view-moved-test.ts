// A view's folder may be renamed on main after a branch was made, or by the branch itself (EE-777): the preflight reads the
// view where it will stand once the change lands, and not in the folder one end still has. On a real repository.
//   node packages/daedalus/scripts/preflight-view-moved-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname, TEST = "src/add-test.mjs";
const VIEWS = "docs/master/D11-build-readiness", MOVED = "docs/master/D11-ready-to-build";

/** main with a verified view, and a branch that holds a build of it. */
function repo(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "view-moved-")); t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args: string[]): string => {
    const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`); return r.stdout.trim();
  };
  const commit = (files: Record<string, string>): string => {
    for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
    git("add", "--all"); git("commit", "--quiet", "--message", "work"); return git("rev-parse", "HEAD");
  };
  const record = (skeleton: string) => ({ "docs/master/daedalus/builds/b2.json": JSON.stringify({ id: "b2", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", buy_or_build: { explored: [{ name: "a library", where: "its page", outcome: "a test" }], decided: "build", decided_by: "EE-1" }, outside: [],
    spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST], skeleton, frozen: [TEST], agreed_by: "cmsg_1" } }) });
  git("init", "--quiet", "--initial-branch=main");
  commit({ "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: [] }), [`${VIEWS}/README.md`]: "| Fold pass | verified by Torian |\n",
    "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-29", lines: [{ paths: "src/**", verdict: "add", why: "a test" }, { paths: "docs/**", verdict: "add", why: "a test" }] }), "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }) });
  git("switch", "--quiet", "--create", "work");
  const skeleton = commit({ "src/add.mjs": "export const add = () => undefined;\n", [TEST]: 'import assert from "node:assert/strict";\nimport { add } from "./add.mjs";\nassert.equal(add(2, 3), 5);\n', ...record("") });
  commit({ "src/add.mjs": "export const add = (a, b) => a + b;\n", ...record(skeleton) });
  const move = (branch: string) => { git("switch", "--quiet", branch); git("mv", VIEWS, MOVED); git("commit", "--quiet", "--message", "move"); };
  const failing = (): string[] => {
    const r = spawnSync(process.execPath, [PREFLIGHT, "--root", root, "--base", "main", "--head", "work", "--json"], { encoding: "utf8" });
    assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
    return (JSON.parse(r.stdout) as { failing: string[] }).failing;
  };
  return { move, failing };
}

test("a view whose folder main renamed after the branch was made is found where main has it", (t) => {
  const { move, failing } = repo(t); move("main"); assert.deepEqual(failing(), []);
});
test("a view whose folder the branch renames is found where the branch puts it", (t) => {
  const { move, failing } = repo(t); move("work"); assert.deepEqual(failing(), []);
});

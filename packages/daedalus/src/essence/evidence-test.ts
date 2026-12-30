/**
 * What git shows of a build (EE-789), on a small repository with real commits: the code its own commits change, who
 * imports it, what describes it, which rules have no test, what is still a stub, and who built it. Then what GitHub says
 * beside the head's checks, and the judgement a person or a reviewer writes, which the builder may not.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { NodeProcessLive, ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import type { BuildRecord } from "../../scripts/preflight.ts";
import { JUDGED } from "./build-things.ts";
import { evidenceOf, foldersOf, importersOf, isPart, names } from "./evidence.ts";
import { judgementOf } from "./facts.ts";
import { alsoOnGitHub } from "./state.ts";

const record = { id: "one", realizes: ["D11"], five_step: "f", decisions: [], spec: { version: 1, kinds: [], effect: [], edge_cases: [{ source: "EE-1", case: "it adds", test: "packages/x/src/a-test.ts" }, { source: "EE-1", case: "it stops", test: "packages/x/src/gone-test.ts" }], acceptance: [], skeleton: "s", frozen: [], agreed_by: "EE-1" } } as unknown as BuildRecord;

const repository = (work: (root: string, git: (...args: readonly string[]) => void, put: (path: string, text: string) => void) => void): string => {
  const root = mkdtempSync(join(tmpdir(), "essence-evidence-"));
  const git = (...args: readonly string[]) => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); };
  const put = (path: string, text: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
  git("init", "-q", "-b", "main");
  put("docs/master/D11-build-readiness/README.md", "The part is packages/x/src/a.ts.");
  put("packages/y/src/user.ts", 'import { a } from "../../x/src/a.ts";\n');
  git("add", "-A"); git("commit", "-qm", "base"); git("tag", "base");
  work(root, git, put);
  return root;
};
const look = (root: string, alone: boolean, r: BuildRecord = record) => Effect.runPromise(evidenceOf(root, { base: "base", head: "HEAD", alone }, r, JSON.stringify(r.spec), "about it", [{ from: "B2", to: "D11" }, { from: "D11", to: "A1" }]).pipe(Effect.provide(NodeProcessLive)));

test("a build's own commits say what it changes and who built it, and the tree says who uses it, what describes it and what is lacking", async () => {
  const root = repository((_, git, put) => {
    put("docs/master/daedalus/builds/one.json", "{}");
    put("packages/x/README.md", "`src/a.ts` adds.");
    put("packages/x/src/a.ts", "export const a = 1;\n");
    put("packages/x/src/a-test.ts", 'import { a } from "./a.ts";\n');
    put("packages/x/src/b.ts", 'throw "not built (one)";\n');
    git("add", "-A"); git("commit", "-qm", "one\n\nClaim: one claude-code:builder");
    put("packages/z/src/c.ts", "export const c = 1;\n");
    git("add", "-A"); git("commit", "-qm", "two\n\nClaim: two claude-code:other");
  });
  try {
    const seen = await look(root, false);
    assert.deepEqual(seen.shown, { changes: ["packages/x/src/a.ts", "packages/x/src/b.ts"], undescribed: ["packages/x/src/b.ts"], unnamed: ["packages/x/src/b.ts"], neededBy: ["packages/y/src/user.ts"], reaches: ["B2"], untested: ["it stops"], stubs: ["packages/x/src/b.ts"], records: 1 });
    assert.deepEqual(seen.builders, ["claude-code:builder"]);
    assert.deepEqual((await look(root, true)).shown.changes, ["packages/x/src/a.ts", "packages/x/src/b.ts", "packages/z/src/c.ts"]);
    // A named failure that only a test still imports is no stub, and one a body fails with is.
    spawnSync("git", ["checkout", "-q", "-b", "named"], { cwd: root });
    const named = (body: string) => { writeFileSync(join(root, "packages/x/src/b.ts"), `export const notBuilt = () => "not built (one)";\n${body}`); spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "one\n\nClaim: one claude-code:builder"], { cwd: root }); };
    // Another part's own `notBuilt` has nothing to do with it.
    writeFileSync(join(root, "packages/y/src/user.ts"), 'import { a } from "../../x/src/a.ts";\nconst notBuilt = [a];\n');
    named("export const b = 1;\n");
    assert.deepEqual((await look(root, false)).shown.stubs, []);
    named("export const b = () => { throw notBuilt(); };\n");
    assert.deepEqual((await look(root, false)).shown.stubs, ["packages/x/src/b.ts"]);
    // What was judged is the specification and what the plan line says, so a changed rule makes another digest.
    const changed = { ...record, spec: { ...record.spec!, edge_cases: [] } };
    assert.notEqual((await look(root, false, changed)).digests[JUDGED[0]], seen.digests[JUDGED[0]]);
    assert.equal((await look(root, false, changed)).digests[JUDGED[3]], seen.digests[JUDGED[3]]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("a test, a design, a use and a fixture are no part of the system, and a relative import is followed to its file", () => {
  assert.deepEqual(["packages/x/a.ts", "packages/x/a-test.ts", "packages/x/a.design.ts", "packages/x/a.use.ts", "packages/x/test/b.ts", "test.ts", "docs/a.md"].filter(isPart), ["packages/x/a.ts"]);
  assert.deepEqual(["see packages/x.", "[x](../packages/x/README.md)", "`packages/x/`", "packages/x/a.ts", "packages/xy"].map((page) => names(page, "packages/x")), [true, true, true, false, false]);
  // A check is also named by its file's name alone, when that is no ordinary word.
  assert.deepEqual([["`check-inputs` holds it", "x/check-inputs.ts"], ["`recheck-inputs-now`", "x/check-inputs.ts"], ["an element", "x/element.ts"]].map(([page, path]) => names(page!, path!)), [true, false, false]);
  assert.deepEqual(foldersOf("packages/x/src/a.ts"), ["packages/x/src", "packages/x"]);
  assert.deepEqual(importersOf(['packages/y/b.ts:import { a } from "../x/a.ts";', 'packages/y/c.ts:import { a } from "../x/z.ts";', 'packages/x/a.ts:import "./a.ts";', 'packages/y/b-test.ts:import "../x/a.ts";'], ["packages/x/a.ts"]), ["packages/y/b.ts"]);
});

const ok = (value: unknown): Scripted => ({ status: 0, stdout: JSON.stringify(value), stderr: "" });
const pass = (name: string) => ({ name, conclusion: "success", started_at: "1" });
const comment = (body: string, n: number, who: object) => ({ body, html_url: `https://c/${n}`, author_association: "NONE", user: { login: "someone" }, ...who });
const github = (pull: object, comments: readonly object[], runs: Readonly<Record<string, readonly object[]>>) => Effect.runPromise(alsoOnGitHub("/r", "o/n", 7).pipe(Effect.provide(ProcessFake((spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (asked.endsWith("/pulls/7")) return ok({ merged: false, draft: false, mergeable: true, merge_commit_sha: "j01", body: "the text", head: { sha: "f00" }, ...pull });
  if (asked.includes("/issues/7/comments")) return ok(comments);
  const sha = /commits\/(\w+)\//.exec(asked)?.[1] ?? "";
  if (asked.includes("/check-runs")) return ok({ check_runs: runs[sha] ?? [] });
  return ok({ statuses: [{ context: "verifier", state: "success" }] });
}))));

test("the verifier's report is the last trusted comment on this head, and nobody else's comment counts as one", async () => {
  const bot = { user: { login: "github-actions[bot]" } }, green = { f00: ["test", "preflight", "docs-required"].map(pass) };
  const seen = await github({}, [comment("PASS f00\n- Checked", 1, bot), comment("PASS e00", 2, bot), comment("PASS f00", 3, {})], green);
  assert.deepEqual(seen, { report: "https://c/1", joins: true, checksWaited: [], testedJoined: false, body: "the text" });
  assert.equal((await github({}, [comment("PASS f00", 4, { author_association: "OWNER" }), comment("QUOTES PASS f00", 5, { author_association: "OWNER" })], green)).report, "https://c/4");
  assert.equal((await github({}, [], green)).report, null);
});

test("a draft and a clash do not join main, and only the tests on the joined commit say that it works there", async () => {
  assert.equal((await github({ draft: true }, [], {})).joins, false);
  assert.equal((await github({ mergeable: false }, [], {})).joins, false);
  assert.deepEqual((await github({}, [], { f00: [pass("preflight")] })).checksWaited, ["its check test", "its check docs-required"]);
  assert.equal((await github({ merged: true }, [], { j01: [pass("test")] })).testedJoined, true);
  assert.equal((await github({ merged: true }, [], { f00: [pass("test")] })).testedJoined, false);
});

test("a judgement is written with the digest it was made on, and the builder, a missing reason or an unknown item is refused", () => {
  const evidence = { builders: ["claude-code:builder"], digests: Object.fromEntries(JUDGED.map((item, i) => [item, `d${i}`])) as Record<typeof JUDGED[number], string> };
  const asked = { item: "2", by: "claude-code:reviewer", holds: "yes", because: "short and clear" };
  assert.deepEqual(judgementOf(asked, evidence, "now"), { item: JUDGED[1], by: "claude-code:reviewer", at: "now", of: "d1", holds: true, because: "short and clear" });
  assert.match(String(judgementOf({ ...asked, by: "claude-code:builder" }, evidence, "now")), /the builder does not judge its own build/);
  for (const [change, says] of [[{ item: "5" }, /from 1 to 4/], [{ item: undefined }, /from 1 to 4/], [{ by: " " }, /--by/], [{ holds: "maybe" }, /yes or no/], [{ because: "" }, /--because/]] as const) assert.match(String(judgementOf({ ...asked, ...change }, evidence, "now")), says);
});

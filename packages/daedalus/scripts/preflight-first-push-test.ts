// The preflight (D11 gate 5, EE-703): a build pushes its failing test alone, before any of its code. GitHub's log of pushes
// says so, with GitHub's own time. `preflight.ts --shown-first <number>` reads that log for a pull request's branch.
// Every case is a real repository and a process of its own. Only GitHub is stood in for: a `gh` on the PATH that prints
// the lines the two reads would print. The read of the real GitHub is tried in the pull request that adds this.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const RECORD = "docs/master/daedalus/builds/b2.json", TEST = "src/add-test.mjs", BODY = "src/add.mjs";
const EMPTY = "export const add = (a, b) => undefined;\n", BUILT = "export const add = (a, b) => a + b;\n";
const ASSERT = 'import { add } from "./add.mjs";\nif (add(2, 3) !== 5) process.exit(1);\n';
const MINUTE = 60, HOUR = 60 * MINUTE;
/** The minute of Torian's answer. The cases start an hour after it unless they say otherwise. */
const ANSWER = Date.parse("2026-12-28T08:19:00Z") / 1000, NOW = ANSWER + HOUR;
const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });

type Texts = Readonly<Record<string, string>>;
interface Over { readonly no_design?: string; readonly decisions?: readonly string[]; readonly code_came_first?: string; readonly written_after?: readonly object[] }
interface Line { readonly before: string; readonly after: string; readonly timestamp: string; readonly activity_type: string }

function repository(decisions: readonly string[] = ["EE-1", "EE-2", "EE-698", "EE-703"]) {
  const root = mkdtempSync(join(tmpdir(), "first-push-")), hub = mkdtempSync(join(tmpdir(), "first-push-hub-"));
  folders.push(root, hub);
  const git = (args: readonly string[], at = NOW): string => {
    const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", ...args], { cwd: root, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_DATE: `${at} +0000`, GIT_COMMITTER_DATE: `${at} +0000` } });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const commit = (at: number, texts: Texts): string => {
    for (const [path, text] of Object.entries(texts)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
    git(["add", "--all"]);
    git(["commit", "--quiet", "--allow-empty", "--message", Object.keys(texts).join(", ")], NOW + at);
    return git(["rev-parse", "HEAD"]);
  };
  const record = (skeleton: string, over: Over = {}): Texts => {
    const { written_after, ...top } = over;
    return { [RECORD]: JSON.stringify({ id: "b2", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", ...top,
      spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST], skeleton, frozen: [TEST], agreed_by: "cmsg_1", ...(written_after ? { written_after } : {}) } }) };
  };
  git(["init", "--quiet", "--initial-branch=main"]);
  commit(-48 * HOUR, {
    "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n",
    ...Object.fromEntries(decisions.map((id) => [`docs/decisions/${id}.json`, JSON.stringify({ status: "in-force", decision: id })])),
    "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-28", lines: [{ paths: "**", verdict: "add", why: "a test" }] }),
    "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: [] }),
  });
  git(["switch", "--quiet", "--create", "build"]);
  const log: Line[] = [];
  let fork = false, merged: string | null = null, down = false;
  /** Pushes the branch as it stands, `at` seconds after NOW by GitHub's clock. */
  const push = (at: number, activity_type = log.length ? "push" : "branch_creation", sha = git(["rev-parse", "HEAD"])): void => {
    log.push({ before: log.at(-1)?.after ?? "0".repeat(40), after: sha, timestamp: new Date((NOW + at) * 1000).toISOString(), activity_type });
  };
  const check = () => {
    const pull = { ref: "build", from: fork ? "somebody/copy" : "owner/name" };
    const out = { activity: [...log].reverse().map((l) => JSON.stringify(l)).join("\n"), pull: JSON.stringify(pull), closed: merged === null ? "" : JSON.stringify({ merged_at: merged }) };
    writeFileSync(join(hub, "gh"), `#!/usr/bin/env node
const out = ${JSON.stringify(out)}, path = process.argv.find((a) => a.startsWith("repos/")) ?? "";
if (${String(down)}) { console.error("HTTP 503"); process.exit(1); }
console.log(path.includes("/activity") ? out.activity : /\\/pulls\\/7$/.test(path) ? out.pull : out.closed);
`);
    chmodSync(join(hub, "gh"), 0o755);
    const r = spawnSync(process.execPath, [PREFLIGHT, "--root", root, "--shown-first", "7", "--repo", "owner/name", "--base", "main", "--head", "build"],
      { encoding: "utf8", env: { ...process.env, PATH: `${hub}${delimiter}${process.env.PATH}` } });
    return { status: r.status, text: r.stdout + r.stderr };
  };
  /** The failing test and the record, committed. */
  const first = (at = 0): string => commit(at, { [BODY]: EMPTY, [TEST]: ASSERT, ...record("") });
  return { git, commit, record, push, check, first, log,
    fromFork: () => { fork = true; }, mergedBefore: (at: number) => { merged = new Date((NOW + at) * 1000).toISOString(); }, gitHubDown: () => { down = true; } };
}
type Ran = { status: number | null; text: string };
const passes = (r: Ran, says: RegExp): void => { assert.equal(r.status, 0, r.text); assert.match(r.text, says); };
const refused = (r: Ran, says: RegExp): void => { assert.equal(r.status, 1, r.text); assert.match(r.text, /FAIL {2}first push: b2/); assert.match(r.text, says); };
const NOT_ASKED = /pass {2}first push: no build of this change is asked/;

test("the failing test is pushed alone, then the code: passes, and the push and its time are printed", () => {
  const b = repository();
  const s = b.first();
  b.push(MINUTE);
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(21 * MINUTE);
  passes(b.check(), new RegExp(`pass {2}first push: b2.*${s.slice(0, 9)}.*2026-12-28T09:20`));
});
test("an open build with its failing test on GitHub and no code yet: passes", () => {
  const b = repository();
  const s = b.first();
  b.push(MINUTE);
  b.commit(2 * MINUTE, b.record(s));
  b.push(3 * MINUTE);
  passes(b.check(), /pass {2}first push: b2/);
});
test("the failing test and the code go up in one push: refused", () => {
  const b = repository();
  const s = b.first();
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(21 * MINUTE);
  refused(b.check(), /one push/);
});
test("the code was pushed, and the branch was made again with the failing test first: refused, and the earlier push is named", () => {
  const b = repository();
  const early = b.commit(0, { [BODY]: BUILT });
  b.push(MINUTE);
  b.git(["reset", "--quiet", "--hard", "main"]);
  const s = b.first(30 * MINUTE);
  b.push(31 * MINUTE, "force_push");
  b.commit(60 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(61 * MINUTE);
  refused(b.check(), new RegExp(`${early.slice(0, 9)}.*before`));
});
test("the first commit was never pushed to this branch: refused", () => {
  const b = repository();
  b.commit(0, { "docs/note.md": "a note\n" });
  b.push(MINUTE);
  const s = b.first(2 * MINUTE);
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  refused(b.check(), /no push/);
});
test("main is merged in between, with a change to the same file: passes", () => {
  const b = repository();
  const s = b.first();
  b.push(MINUTE);
  b.git(["switch", "--quiet", "main"]);
  b.commit(2 * MINUTE, { "src/other.mjs": "export const other = 1;\n" });
  b.git(["switch", "--quiet", "build"]);
  b.git(["merge", "--quiet", "--no-edit", "main"]);
  b.push(3 * MINUTE);
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(21 * MINUTE);
  passes(b.check(), /pass {2}first push: b2/);
});
test("a branch that stands on another one, whose code touched the same file: passes", () => {
  const b = repository();
  b.commit(-HOUR, { [BODY]: "export const old = 1;\n" });
  b.push(-HOUR + MINUTE);
  const s = b.first();
  b.push(MINUTE);
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(21 * MINUTE);
  passes(b.check(), /pass {2}first push: b2/);
});
test("a branch name used before, whose earlier pull request is merged: its old pushes don't count", () => {
  const b = repository();
  b.commit(-3 * HOUR, { [BODY]: "export const add = 1;\n" });
  b.push(-3 * HOUR);
  b.mergedBefore(-2 * HOUR);
  b.git(["reset", "--quiet", "--hard", "main"]);
  const s = b.first();
  b.push(MINUTE, "force_push");
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(21 * MINUTE);
  passes(b.check(), /pass {2}first push: b2/);
});
test("a build begun before the answer is not asked", () => {
  const b = repository();
  const s = b.first(-2 * HOUR);
  b.commit(-HOUR - 10 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(0);
  passes(b.check(), NOT_ASKED);
});
test("older work that EE-698 covers, and a stricter test a decision allows, are not asked", () => {
  for (const over of [{ decisions: ["EE-1", "EE-698"], code_came_first: "The code stood in #1836 before." }, { written_after: [{ file: TEST, what: "asks for more", agreed_by: "EE-2" }] }] satisfies Over[]) {
    const b = repository();
    const s = b.first();
    b.commit(1, { [BODY]: BUILT, ...b.record(s, over) });
    b.push(MINUTE);
    passes(b.check(), NOT_ASKED);
  }
});
test("work begun before the answer whose commits were made again after it: passes only when its record says so, names EE-703 and it went up by 12:00Z that day", () => {
  const SAID = "a test. EE-703: this was begun at 08:05Z, and its commits were made again after 08:19Z.";
  const went = (over: Over, at: number): Ran => {
    const b = repository();
    const s = b.first();
    b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s, over) });
    b.push(at);
    return b.check();
  };
  const says = { decisions: ["EE-1", "EE-703"], no_design: SAID };
  const r = went(says, 21 * MINUTE);
  passes(r, /note {2}first push: b2/);
  assert.ok(r.text.includes(SAID), r.text);
  refused(went({ decisions: ["EE-1", "EE-703"] }, 21 * MINUTE), /one push/);
  refused(went({ no_design: SAID }, 21 * MINUTE), /does not name/);
  refused(went(says, 3 * HOUR), /after 2026-12-28T12:00Z/);
});
test("a main that does not hold EE-703 asks nothing", () => {
  const b = repository(["EE-1", "EE-2", "EE-698"]);
  const s = b.first();
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.push(21 * MINUTE);
  passes(b.check(), NOT_ASKED);
});
test("a pull request from a copy of the repository has no pushes here: refused with that reason", () => {
  const b = repository();
  const s = b.first();
  b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
  b.fromFork();
  refused(b.check(), /copy of the repository/);
});
test("GitHub can't be read, its log lacks the branch's beginning, or a push is gone: the check stops with exit code 2", () => {
  const built = () => {
    const b = repository();
    const s = b.first();
    b.push(MINUTE);
    b.commit(20 * MINUTE, { [BODY]: BUILT, ...b.record(s) });
    b.push(21 * MINUTE);
    return b;
  };
  const down = built(), cut = built(), gone = built();
  down.gitHubDown();
  cut.log.shift();
  gone.log.unshift({ before: "0".repeat(40), after: "1".repeat(40), timestamp: new Date((NOW - MINUTE) * 1000).toISOString(), activity_type: "branch_creation" });
  for (const b of [down, cut, gone]) { const r = b.check(); assert.equal(r.status, 2, r.text); }
});
test("the test went up alone and the code after it, but the commit the record names was made later beside the code and merged in: refused", () => {
  const b = repository();
  const alone = b.commit(0, { [BODY]: EMPTY, [TEST]: ASSERT });
  b.push(MINUTE);
  const code = b.commit(10 * MINUTE, { [BODY]: BUILT });
  b.push(11 * MINUTE);
  b.git(["switch", "--quiet", "--create", "aside", alone]);
  const s = b.commit(30 * MINUTE, b.record(""));
  b.git(["switch", "--quiet", "build"]);
  b.git(["merge", "--quiet", "--no-edit", "aside"]);
  b.commit(31 * MINUTE, b.record(s));
  b.push(32 * MINUTE);
  refused(b.check(), new RegExp(`${code.slice(0, 9)}.*before ${s.slice(0, 9)}`));
});

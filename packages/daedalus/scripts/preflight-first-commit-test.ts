// The preflight (D11 gate 5, EE-698): new work commits its failing test before its code. The preflight reads git for three
// signs that the first commit a record names was made after the code, and refuses such a build. Work whose code existed on
// 2026-12-28 at 04:38Z passes when its record names EE-698 and says openly how it was made.
// Every case is a real repository, and the check is `preflight.ts` in a process of its own.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const RECORD = "docs/master/daedalus/builds/b2.json", TEST = "src/add-test.mjs", BODY = "src/add.mjs";
const EMPTY = "export const add = (a, b) => undefined;\n", BUILT = "export const add = (a, b) => a + b;\n";
const ASSERT = 'import { add } from "./add.mjs";\nif (add(2, 3) !== 5) process.exit(1);\n';
const MINUTE = 60, HOUR = 60 * MINUTE;
/** The author's clock of the cases: a day before the moment EE-698 names. NEW is an hour after that moment. */
const MOMENT = Date.parse("2026-12-28T04:38:00Z") / 1000, NOW = MOMENT - 24 * HOUR, NEW = 25 * HOUR;
const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });

type Texts = Readonly<Record<string, string>>;
interface Over { readonly no_design?: string; readonly decisions?: readonly string[]; readonly code_came_first?: string; readonly written_after?: readonly object[] }

/** A repository whose main holds the decisions, EE-698 among them unless the case says not, and a branch for the build b2. */
function repository(decisions: readonly string[] = ["EE-1", "EE-2", "EE-698"]) {
  const root = mkdtempSync(join(tmpdir(), "first-commit-"));
  folders.push(root);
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
  commit(-60 * MINUTE, {
    "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n",
    ...Object.fromEntries(decisions.map((id) => [`docs/decisions/${id}.json`, JSON.stringify({ status: "in-force", decision: id })])),
    "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-26", lines: [{ paths: "**", verdict: "add", why: "a test" }] }),
    "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: [] }),
  });
  git(["switch", "--quiet", "--create", "build"]);
  const check = () => {
    const args = [PREFLIGHT, "--root", root, "--base", "main", "--head", "build"];
    const r = spawnSync(process.execPath, args, { encoding: "utf8" });
    return { merges: r.status === 0, text: r.stdout + r.stderr };
  };
  /** The build whose two commits were cut out of finished work: the same author's second. */
  const cut = (over: Over = {}, at = 0): string => {
    const skeleton = commit(at, { [BODY]: EMPTY, [TEST]: ASSERT, ...record("") });
    commit(at + 1, { [BODY]: BUILT, ...record(skeleton, over) });
    return skeleton;
  };
  return { git, commit, record, check, cut };
}
const refused = (r: { merges: boolean; text: string }, sign: RegExp): void => {
  assert.equal(r.merges, false, r.text);
  assert.match(r.text, /first commit: b2/);
  assert.match(r.text, sign);
};
const passes = (r: { merges: boolean; text: string }): void => assert.equal(r.merges, true, r.text);
const SAID = "a test. The code was written before the first commit was made; EE-698 allows this.", NAMES = ["EE-1", "EE-698"];

test("the failing test, then its code some minutes later: passes, and nothing is said", () => {
  const b = repository();
  const skeleton = b.commit(0, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.commit(5 * MINUTE, { [BODY]: BUILT, ...b.record(skeleton) });
  const r = b.check();
  passes(r);
  assert.doesNotMatch(r.text, /first commit: b2/);
});
test("both commits made in one go: refused", () => {
  const b = repository();
  b.cut();
  refused(b.check(), /1 s apart/);
});
test("finished code taken out for the first commit and put back: refused, and the file and commit are named", () => {
  const b = repository();
  const done = b.commit(0, { [BODY]: BUILT });
  const skeleton = b.commit(30 * MINUTE, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.commit(60 * MINUTE, { [BODY]: BUILT, ...b.record(skeleton) });
  const r = b.check();
  refused(r, /src\/add\.mjs/);
  assert.ok(r.text.includes(done.slice(0, 9)), r.text);
});
test("the first commit put beside finished code and merged with it: refused", () => {
  const b = repository();
  b.commit(0, { [BODY]: BUILT });
  b.git(["switch", "--quiet", "--create", "aside", "main"]);
  const skeleton = b.commit(30 * MINUTE, { [TEST]: ASSERT, ...b.record("") });
  b.git(["switch", "--quiet", "build"]);
  b.git(["merge", "--quiet", "--no-edit", "aside"]);
  b.commit(40 * MINUTE, b.record(skeleton));
  refused(b.check(), /beside/);
});
test("a branch that takes in main and another branch between its test and its code: passes", () => {
  const b = repository();
  const skeleton = b.commit(0, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.git(["switch", "--quiet", "--create", "other", "main"]);
  b.commit(MINUTE, { "src/other.mjs": "export const other = 1;\n" });
  b.git(["switch", "--quiet", "build"]);
  b.git(["merge", "--quiet", "--no-edit", "other"]);
  b.commit(5 * MINUTE, { [BODY]: BUILT, ...b.record(skeleton) });
  passes(b.check());
});
test("a line of the code tried, changed and taken back after the first commit: passes", () => {
  const b = repository();
  const skeleton = b.commit(0, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.commit(5 * MINUTE, { [BODY]: "export const add = (a, b) => a - b;\n" });
  b.commit(6 * MINUTE, { [BODY]: EMPTY });
  b.commit(9 * MINUTE, { [BODY]: BUILT, ...b.record(skeleton) });
  passes(b.check());
});
test("work from before the moment that names EE-698 and says it in no_design passes, and the reviewer reads the sentence", () => {
  const b = repository();
  b.cut({ decisions: NAMES, no_design: SAID });
  const r = b.check();
  passes(r);
  assert.ok(r.text.includes(SAID), r.text);
});
test("its record may say it in code_came_first instead", () => {
  const b = repository();
  b.cut({ decisions: NAMES, code_came_first: "The code already existed when the first commit was made." });
  passes(b.check());
});
test("work from before the moment that is silent, or says it without the decision, or names the decision without a word: refused", () => {
  for (const over of [{}, { no_design: SAID }, { decisions: NAMES }] satisfies Over[]) {
    const b = repository();
    b.cut(over);
    refused(b.check(), /says nothing|does not name/);
  }
});
test("a record that says it is read out also when git shows no sign", () => {
  const b = repository();
  const skeleton = b.commit(0, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.commit(5 * MINUTE, { [BODY]: BUILT, ...b.record(skeleton, { decisions: NAMES, no_design: SAID }) });
  const r = b.check();
  passes(r);
  assert.ok(r.text.includes(SAID), r.text);
});
test("a build that names EE-698 for another reason, and whose test came first, is asked nothing", () => {
  const b = repository();
  const skeleton = b.commit(NEW, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.commit(NEW + 5 * MINUTE, { [BODY]: BUILT, ...b.record(skeleton, { decisions: NAMES }) });
  const r = b.check();
  passes(r);
  assert.doesNotMatch(r.text, /first commit: b2/);
});
test("new work can't use EE-698, whatever its record says", () => {
  const b = repository();
  b.cut({ decisions: NAMES, no_design: SAID }, NEW);
  refused(b.check(), /after 2026-12-28/);
});
test("new work that says its code came first is refused also when git shows no sign", () => {
  const b = repository();
  const skeleton = b.commit(NEW, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.commit(NEW + 5 * MINUTE, { [BODY]: BUILT, ...b.record(skeleton, { decisions: NAMES, no_design: SAID }) });
  refused(b.check(), /after 2026-12-28/);
});
test("older work whose commits were made again names where the older code stands: passes, and the reviewer is told to look there", () => {
  for (const where of ["#1836", "b4008e943"]) {
    const b = repository();
    b.cut({ decisions: NAMES, code_came_first: `The code existed before, in ${where}, and both commits were made again.` }, NEW);
    const r = b.check();
    passes(r);
    assert.match(r.text, new RegExp(`reviewer .*${where}`));
  }
});
test("a stricter test that its record names under written_after, with a decision on main, is not refused here", () => {
  const b = repository();
  b.cut({ written_after: [{ file: TEST, what: "asks for more", agreed_by: "EE-2" }] });
  passes(b.check());
});
test("written_after with a decision main does not hold is refused", () => {
  const b = repository();
  b.cut({ written_after: [{ file: TEST, what: "asks for more", agreed_by: "EE-9" }] });
  refused(b.check(), /1 s apart/);
});
test("a main that does not hold EE-698 asks nothing", () => {
  const b = repository(["EE-1", "EE-2"]);
  b.cut();
  passes(b.check());
});
test("an open build that nobody has built yet: gate 6 still waits for its code, and nothing is said of its first commit", () => {
  const b = repository();
  const skeleton = b.commit(0, { [BODY]: EMPTY, [TEST]: ASSERT, ...b.record("") });
  b.commit(MINUTE, b.record(skeleton));
  const r = b.check();
  assert.match(r.text, /build b2: encoded/);
  assert.doesNotMatch(r.text, /first commit: b2/);
});
test("the failing test in one commit and the record in the next: the refusal says that both stand together in the commit `skeleton` names, and that finished code stays where it is", () => {
  const b = repository();
  const skeleton = b.commit(NEW, { [BODY]: EMPTY, [TEST]: ASSERT });
  b.commit(NEW + MINUTE, b.record(skeleton));
  b.commit(NEW + 5 * MINUTE, { [BODY]: BUILT });
  const r = b.check();
  assert.equal(r.merges, false, r.text);
  assert.match(r.text, /spec-hash\/b2/);
  assert.match(r.text, /the build record and its failing test stand together/);
  assert.match(r.text, /Don't take finished code out/);
});

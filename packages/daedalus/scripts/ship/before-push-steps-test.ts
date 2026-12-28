// Tests what before-push.ts asks of the scripts beside it: which steps it runs of those that read what changed, the flag of a
// build on hold, and the preflight's two gates that read a text and a commit GitHub does not hold yet, on their command line.
//   node packages/daedalus/scripts/ship/before-push-steps-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../../effect-base/src/run.ts";
import { DOCS_LABEL_BOT } from "../ci-paths.ts";
import { beforePush, GATES, installHook, keptAs, shortSteps, type Change, type Gate } from "./before-push.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url));

test("of the steps that read what changed, those of 15 seconds or less run here, and the others GitHub plans are counted", () => {
  const seconds = { named: 1, short: 15, long: 16, unread: 1, untouched: 1 };
  const all = (Object.keys(seconds) as (keyof typeof seconds)[]).map((name) => [name] as const);
  assert.deepEqual(shortSteps(all, new Set(["named", "short", "long", "unread"]), new Set(["named", "short", "long"]), new Set(["named"]), ([name]) => seconds[name]), { run: ["short"], left: 2 });
});

test("an open build on hold is asked for its claim the way the workflow asks", () => {
  const claims = GATES.find((g) => g.name === "the open build's claim");
  const change: Change = { root, repo: "o/r", base: "origin/main", head: "HEAD", branch: "work", body: "b.md", pr: 7, docsOnly: false, openBuild: true, builds: [] };
  assert.equal(claims?.command(change)?.includes("--hold"), false);
  assert.equal(claims?.command({ ...change, hold: true })?.includes("--hold"), true);
});

test("a pass is kept for the commit, for the commit and where main stands, or not at all", () => {
  const gate = (more: Partial<Gate>): Gate => ({ name: "g", settles: "test", live: false, command: () => null, ...more });
  assert.equal(keptAs(gate({}), "m1"), keptAs(gate({}), "m2"));
  assert.notEqual(keptAs(gate({ againstMain: true }), "m1"), keptAs(gate({ againstMain: true }), "m2"));
  assert.equal(keptAs(gate({ live: true }), "m1"), null);
});
test("every gate that asks GitHub or judges the text runs every time", () => {
  const live = GATES.filter((g) => g.live).map((g) => g.name);
  assert.deepEqual(live, ["open pull requests that overlap", "sentences taken out of a view", "the open build's claim", "the open build can be claimed", "decision ids", "documents beside the code"]);
});

const VIEW = "docs/master/D11-build-readiness/README.md";
/** A branch, not pushed, that takes a sentence out of a view while pull request 9 changes the same view. */
function desk(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "before-push-steps-")), repo = join(dir, "repo"), body = join(dir, "body.md");
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
  const commit = (path: string, text: string): string => {
    mkdirSync(dirname(join(repo, path)), { recursive: true }); writeFileSync(join(repo, path), text);
    git("add", "-A"); git("commit", "-q", "-m", path); return git("rev-parse", "HEAD");
  };
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(dir, "origin.git")]);
  mkdirSync(repo); git("init", "-q", "-b", "main"); git("config", "user.name", "t"); git("config", "user.email", "t@example.invalid"); git("remote", "add", "origin", join(dir, "origin.git"));
  commit("packages/daedalus/scripts/catch-up-excused.json", readFileSync(join(root, "packages/daedalus/scripts/catch-up-excused.json"), "utf8"));
  commit(VIEW, "# A view\n\nThe first sentence stays here.\n\nThe second sentence goes away.\n");
  git("push", "-q", "origin", "main"); git("fetch", "-q", "origin");
  git("checkout", "-q", "-b", "other"); const theirs = commit(VIEW, "# A view\n\nThe first sentence stays here.\n\nThe second sentence goes away.\n\nTheirs is new.\n"); git("push", "-q", "origin", "other");
  git("checkout", "-q", "-b", "work", "origin/main"); commit(VIEW, "# A view\n\nThe first sentence stays here.\n");
  const pull = { number: 9, sha: theirs, base: "main", author: "o", opened: "2026-12-28T00:00:00Z", body: "" };
  // It answers the listing of open pull requests, and knows none for a branch.
  writeFileSync(join(dir, "gh"), `#!/bin/sh\ncase "$*" in *head=*) exit 0;; esac\ncat <<'E'\n${JSON.stringify(pull)}\nE\n`); chmodSync(join(dir, "gh"), 0o755);
  const preflight = (gate: string, text: string) => {
    writeFileSync(body, text);
    const r = spawnSync(process.execPath, [join(root, "packages/daedalus/scripts/preflight.ts"), gate, "new", "--body", body, "--head", "HEAD", "--base", "origin/main", "--repo", "o/r", "--root", repo], { encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH}` } });
    return { status: r.status, said: `${r.stdout}${r.stderr}` };
  };
  // Points origin at the name GitHub has, and the program that answers for GitHub at this folder.
  const asGitHub = (answer = "") => {
    const url = "https://github.com/o/r", path = process.env.PATH;
    git("config", `url.${join(dir, "origin.git")}.insteadOf`, url); git("config", "remote.origin.url", url);
    if (answer !== "") writeFileSync(join(dir, "gh"), `#!/bin/sh\necho '${answer}'\n`);
    process.env.PATH = `${dir}:${path}`; t.after(() => { process.env.PATH = path; });
  };
  return { dir, repo, body, git, commit, preflight, asGitHub };
}
test("the overlaps are asked for on the command line before there is a pull request, and an answer in the text settles them", (t) => {
  const { preflight } = desk(t), open = preflight("--catch-up", "The work.\n");
  assert.equal(open.status, 1, open.said); assert.match(open.said, /#9 overlaps/);
  const settled = preflight("--catch-up", "## Caught up\n\n- #9 independent: it adds another sentence.\n");
  assert.equal(settled.status, 0, settled.said);
});
test("a sentence taken out of a view is asked for on the command line before there is a pull request", (t) => {
  const { preflight } = desk(t), open = preflight("--lost-sentences", "The work.\n");
  assert.equal(open.status, 1, open.said); assert.match(open.said, /second sentence/);
  const settled = preflight("--lost-sentences", '## Lost sentences\n\n- "The second sentence goes away." corrected: it was wrong.\n');
  assert.equal(settled.status, 0, settled.said);
});
test("what a gate said of one commit stays beside what it said of another", async (t) => {
  const d = desk(t); d.asGitHub();
  writeFileSync(d.body, "The work.\n");
  const gate: Gate = { name: "suite", settles: "test", live: false, evidence: "quick-check", command: (c) => ["sh", "-c", `echo said of ${c.head}; exit 1`] };
  const first = d.git("rev-parse", "HEAD"); await runPromise(beforePush(d.repo, { body: d.body }, [gate]));
  const second = d.commit("a.txt", "more\n"); await runPromise(beforePush(d.repo, { body: d.body }, [gate]));
  for (const head of [first, second]) {
    const file = join(d.repo, d.git("rev-parse", "--git-path", "daedalus/before-push"), "evidence", head, "quick-check.txt");
    assert.ok(existsSync(file)); assert.match(readFileSync(file, "utf8"), new RegExp(`said of ${head}`));
  }
});
test("a pull request in a stack is judged against the one below it", async (t) => {
  const d = desk(t); d.asGitHub(JSON.stringify({ number: 8, base: "other", draft: true, body: "", labels: [] }));
  writeFileSync(d.body, "The work.\n");
  const seen: string[] = [], gate: Gate = { name: "suite", settles: "test", live: true, command: (c) => { seen.push(c.base); return ["false"]; } };
  const apart = await runPromise(beforePush(d.repo, { body: d.body }, [gate]));
  assert.equal(apart.state === "refused" && apart.by, "tree"); assert.match(JSON.stringify(apart), /git merge origin\/other/);
  d.git("checkout", "-q", "-b", "above", "origin/other"); d.commit("b.txt", "above\n");
  const joined = await runPromise(beforePush(d.repo, { body: d.body }, [gate]));
  assert.equal(joined.state === "refused" && joined.by, "gates"); assert.deepEqual(seen, ["origin/other"]);
});
test("words quoted where nothing compares them stop the push, and a decision record's own quote does not", async (t) => {
  const d = desk(t), SHIP = "packages/daedalus/scripts/ship"; d.git("checkout", "-q", "main");
  for (const path of [`${SHIP}/verifier.md`, `${SHIP}/builds-history.sh`, `${SHIP}/quotes-left.sh`, ".github/workflows/verifier-agent.yml"]) d.commit(path, readFileSync(join(root, path), "utf8"));
  d.git("push", "-q", "origin", "main"); d.git("checkout", "-q", "-B", "work");
  d.commit("docs/decisions/EE-900.json", JSON.stringify({ id: "EE-900", why: 'Torian: "Yes." (cmsg_1)' })); d.asGitHub();
  const says = async (text: string, record: string) => {
    writeFileSync(d.body, text);
    const asks = await runPromise(beforePush(d.repo, { body: d.body }, []));
    assert.ok(asks.state === "needs a reader");
    writeFileSync(asks.answer, JSON.stringify({ checked: [{ claim: "c", evidence: "e" }], defects: [], unsettled: [], quoted: [{ record, message: "cmsg_1" }] }));
    return runPromise(beforePush(d.repo, { body: d.body }, []));
  };
  const wrong = await says("One.\n", "README.md");
  assert.equal(wrong.state === "refused" && wrong.by, "reader"); assert.match(JSON.stringify(wrong), /README\.md quotes cmsg_1/);
  assert.equal((await says("Two.\n", "EE-900")).state, "up");
});
const verb = (repo: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [join(root, "packages/daedalus/scripts/ship/before-push.ts"), ...args, "--root", repo], { encoding: "utf8" });
  return { status: r.status, said: `${r.stdout}${r.stderr}` };
};
test("the steps that read what changed: the short ones run, the longer ones are counted, and one that fails fails them all", (t) => {
  const d = desk(t);
  // As the quick check answers when package.json changes: the plan holds every step, and the list only what it runs.
  d.commit("packages/daedalus/scripts/quick-check.ts", `const has = (f) => process.argv.includes(f), list = has("--reads") ? ["named", "short", "long"] : ["named"];
console.log(has("--plan") ? JSON.stringify({ steps: ["named", "short", "long", "unread", "reworded"] }) : ["quick check:", ...list.map((s) => "  " + s)].join("\\n"));
`);
  d.git("checkout", "-q", "main"); d.commit("test.ts", '"named" "short" "long" "unread" "untouched" "changed words"\n'); d.git("push", "-q", "origin", "main"); d.git("checkout", "-q", "work"); d.git("merge", "-q", "--no-edit", "main");
  const suite = (exit: number) => d.commit("test.ts", `import { readFileSync } from "node:fs";
export const cheap = [["named"]], steps = [["short"], ["long"], ["unread"], ["reworded"], ["untouched"]], stepSeconds = ([name]) => (name === "long" ? 60 : 1);
if (process.argv[2] === "--plan") { console.log("ran " + JSON.parse(readFileSync(process.argv[3], "utf8")).steps.join()); process.exitCode = ${exit}; }
`);
  suite(0); const green = verb(d.repo, "also-read");
  assert.equal(green.status, 0, green.said); assert.match(green.said, /^ran short,reworded$/m); assert.match(green.said, /^2 other steps/m);
  suite(1); assert.equal(verb(d.repo, "also-read").status, 1);
});
test("the documents check runs the workflow's own shell on the text that is not on GitHub yet", (t) => {
  const d = desk(t), workflow = ".github/workflows/docs-required.yml"; d.git("checkout", "-q", "main");
  d.commit(workflow, readFileSync(join(root, workflow), "utf8")); d.git("push", "-q", "origin", "main"); d.git("checkout", "-q", "-B", "work");
  d.commit("packages/daedalus/src/checks/check-docs-claims.ts", 'if (process.argv[2] === "--code") console.log("a.ts");\n');
  writeFileSync(d.body, "The work.\n"); const owed = verb(d.repo, "docs-required", "--body", d.body);
  assert.equal(owed.status, 1, owed.said); assert.match(owed.said, /changes code but no docs/);
  writeFileSync(d.body, "No docs change: a local name.\n"); assert.equal(verb(d.repo, "docs-required", "--body", d.body).status, 0);
});
test("installing leaves hooks in git's own folder on", async (t) => {
  const d = desk(t), hook = join(d.repo, ".git/hooks/commit-msg"), set = () => spawnSync("git", ["config", "--get", "core.hooksPath"], { cwd: d.repo, encoding: "utf8" }).stdout.trim();
  mkdirSync(dirname(hook), { recursive: true }); writeFileSync(hook, "#!/bin/sh\n");
  await runPromise(installHook(d.repo)); assert.equal(set(), "");
  rmSync(hook); await runPromise(installHook(d.repo)); assert.equal(set(), "packages/daedalus/scripts/ship/hooks");
});
// before-push-test.ts holds the gates to the lines of the workflows that start a program with `node packages/`. A step that
// starts one another way would go past it unseen, so there is none, and the documents check has one step, which is run whole.
const unseen = (yaml: string): string[] => yaml.split("\n").map((l) => l.trim().replace(/^(- )?(run: )?/, ""))
  .filter((l) => !l.startsWith("#") && !l.startsWith("node packages/") && !/^npm ci( --ignore-scripts)?$/.test(l) && /(^|[\s;|&($"'])(node|bash|sh|npm|npx|python3?|tsx)\s+[\w./"$-]/.test(l));
test("no step of the preflight or the docs job starts a program in a way the comparison with the gates does not see", () => {
  const read = (name: string): string => readFileSync(join(root, ".github/workflows", name), "utf8");
  const suite = read("test.yml");
  assert.deepEqual(unseen(read("preflight.yml")), []);
  assert.deepEqual(unseen(suite.slice(suite.indexOf("\n  docs:\n"), suite.indexOf("\n  shard:\n"))), []);
  assert.equal(read("docs-required.yml").match(/^\s*(- )?run:/gm)?.length, 1);
  assert.deepEqual(unseen("- run: bash packages/a.sh\n  out=$(node packages/b.ts)\n  npm run lint\n  node packages/c.ts\n  - run: npm ci\n").length, 3);
});
test("a conflict that was committed and never settled is refused before anything runs", async (t) => {
  const d = desk(t); d.asGitHub(); writeFileSync(d.body, "The work.\n");
  d.commit("a.md", `${"<".repeat(7)} HEAD\nours\n${"=".repeat(7)}\ntheirs\n${">".repeat(7)} main\n`);
  const r = await runPromise(beforePush(d.repo, { body: d.body }, []));
  assert.equal(r.state === "refused" && r.by, "tree"); assert.match(JSON.stringify(r), /a\.md:1/);
});
test("the first reading of a branch is full, and the next covers what changed, the text and the last findings", async (t) => {
  const d = desk(t), SHIP = "packages/daedalus/scripts/ship"; d.git("checkout", "-q", "main");
  for (const path of [`${SHIP}/verifier.md`, `${SHIP}/builds-history.sh`, `${SHIP}/quotes-left.sh`, ".github/workflows/verifier-agent.yml"]) d.commit(path, readFileSync(join(root, path), "utf8"));
  d.git("push", "-q", "origin", "main"); d.git("checkout", "-q", "-B", "work"); d.commit("a.txt", "first work\n"); d.asGitHub();
  const gates: Gate[] = [{ name: "suite", settles: "test", live: false, command: () => ["true"] }];
  const go = (text: string) => { writeFileSync(d.body, text); return runPromise(beforePush(d.repo, { body: d.body }, gates)); };
  const asked = async (text: string) => { const r = await go(text); if (r.state !== "needs a reader") return assert.fail(JSON.stringify(r)); return { ...r, words: readFileSync(r.prompt, "utf8") }; };
  const answer = (at: string, defects: object[], checked: object[] = [{ claim: "c", evidence: "e" }]) => writeFileSync(at, JSON.stringify({ checked, defects, unsettled: [], quoted: [] }));
  const kept = join(d.repo, d.git("rev-parse", "--git-path", "daedalus/before-push")), since = () => readFileSync(join(kept, "evidence", d.git("rev-parse", "HEAD"), "since-last-reading.diff"), "utf8");
  const PART = /This one covers only three things/;

  const empty = await asked("Nothing read.\n"); assert.doesNotMatch(empty.words, PART);
  answer(empty.answer, [], []); assert.equal((await go("Nothing read.\n")).state, "refused");
  const first = await asked("One.\n"); assert.doesNotMatch(first.words, PART, "an answer that checked nothing is no reading");
  answer(first.answer, [{ where: "a.txt", problem: "it is wrong" }]); assert.equal((await go("One.\n")).state, "refused");

  d.git("checkout", "-q", "main"); d.commit("main.txt", "from main\n"); d.git("push", "-q", "origin", "main"); d.git("checkout", "-q", "work"); d.commit("b.txt", "the repair\n"); d.git("merge", "-q", "--no-edit", "main");
  const second = await asked("Two.\n"); assert.match(second.words, PART);
  assert.match(since(), /the repair/); assert.match(since(), /\+Two\./); assert.doesNotMatch(since(), /first work|from main/);
  assert.match(readFileSync(join(kept, "evidence", d.git("rev-parse", "HEAD"), "last-findings.txt"), "utf8"), /it is wrong/);

  d.git("commit", "-q", "--amend", "-m", "written again"); d.git("reset", "-q", "--soft", "main"); d.git("commit", "-q", "-m", "one commit");
  d.commit("c.txt", "more\n"); assert.doesNotMatch((await asked("Two.\n")).words, PART, "a branch that was rewritten is read whole");
});
test("other instructions on main make the next reading full", async (t) => {
  const d = desk(t), SHIP = "packages/daedalus/scripts/ship"; d.git("checkout", "-q", "main");
  for (const path of [`${SHIP}/verifier.md`, `${SHIP}/builds-history.sh`, `${SHIP}/quotes-left.sh`, ".github/workflows/verifier-agent.yml"]) d.commit(path, readFileSync(join(root, path), "utf8"));
  d.git("push", "-q", "origin", "main"); d.git("checkout", "-q", "-B", "work"); d.commit("a.txt", "work\n"); d.asGitHub(); writeFileSync(d.body, "One.\n");
  const go = () => runPromise(beforePush(d.repo, { body: d.body }, [])), one = await go(); assert.ok(one.state === "needs a reader");
  writeFileSync(one.answer, JSON.stringify({ checked: [{ claim: "c", evidence: "e" }], defects: [{ where: "a", problem: "p" }], unsettled: [], quoted: [] })); await go();
  d.git("checkout", "-q", "main"); d.commit(`${SHIP}/verifier.md`, "Read more.\n"); d.git("push", "-q", "origin", "main"); d.git("checkout", "-q", "work"); d.git("merge", "-q", "--no-edit", "main");
  const two = await go(); assert.ok(two.state === "needs a reader"); assert.doesNotMatch(readFileSync(two.prompt, "utf8"), /covers only/);
});
test("a docs-only label the bot put on does not make code a change of documents, and a person's does", async (t) => {
  const d = desk(t); d.asGitHub(); d.commit("a.ts", "export {};\n"); writeFileSync(d.body, "The work.\n");
  const seen = async (actor: string) => {
    writeFileSync(join(d.dir, "gh"), `#!/bin/sh\ncase "$*" in */events*) echo tchjhnsn; echo '${actor}';; *) echo '${JSON.stringify({ number: 8, base: "main", draft: true, body: "", labels: ["docs-only"] })}';; esac\n`);
    const got: boolean[] = []; await runPromise(beforePush(d.repo, { body: d.body }, [{ name: "suite", settles: "test", live: true, command: (c) => { got.push(c.docsOnly); return ["false"]; } }]));
    return got;
  };
  assert.deepEqual(await seen(DOCS_LABEL_BOT), [false]); assert.deepEqual(await seen("someone"), [true]);
});
test("a gate the change did not owe has not passed, so it runs once the change owes it", async (t) => {
  const d = desk(t); d.asGitHub(); writeFileSync(d.body, "The work.\n"); let owed = false;
  const go = () => runPromise(beforePush(d.repo, { body: d.body }, [{ name: "suite", settles: "test", live: false, command: () => (owed ? ["false"] : null) }, { name: "other", settles: "test", live: true, command: () => ["false"] }]));
  assert.doesNotMatch(JSON.stringify(await go()), /suite/); owed = true; assert.match(JSON.stringify(await go()), /suite/);
});

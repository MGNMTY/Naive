// After one full pass, a repeat of the push command runs only the quick checks and the reader (EE-779). On real
// repositories: the gates write down that they ran, and the quick check at the end is the real one.
//   node packages/daedalus/scripts/ship/before-push-repeat-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../../effect-base/src/run.ts";
import { beforePush, GATES, type Change, type Gate } from "./before-push.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url)), SHIP = "packages/daedalus/scripts/ship";
const MANY = Array.from({ length: 400 }, (_, i) => `line ${i}`).join("\n");

/** A branch `work` whose command runs three gates: one that a repeat leaves out, the quick check, and one more. */
function desk(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "before-push-repeat-")), repo = join(dir, "repo"), body = join(dir, "body.md"), path = process.env.PATH;
  t.after(() => { process.env.PATH = path; rmSync(dir, { recursive: true, force: true }); });
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const commit = (files: Readonly<Record<string, string>>): void => {
    for (const [at, text] of Object.entries(files)) { mkdirSync(dirname(join(repo, at)), { recursive: true }); writeFileSync(join(repo, at), text); }
    git("add", "-A"); git("commit", "-q", "-m", Object.keys(files).join(" "));
  };
  writeFileSync(join(dir, "gh"), `#!/bin/sh\ncat ${dir}/pull 2>/dev/null || true\n`); chmodSync(join(dir, "gh"), 0o755); process.env.PATH = `${dir}:${path}`;
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(dir, "origin.git")]);
  mkdirSync(repo); git("init", "-q", "-b", "main");
  for (const [k, v] of [["user.name", "t"], ["user.email", "t@example.invalid"], [`url.${join(dir, "origin.git")}.insteadOf`, "https://github.com/o/r"], ["remote.origin.url", "https://github.com/o/r"], ["remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*"]] as const) git("config", k, v);
  commit({ ...Object.fromEntries([`${SHIP}/verifier.md`, `${SHIP}/builds-history.sh`, `${SHIP}/quotes-left.sh`, ".github/workflows/verifier-agent.yml"].map((at) => [at, readFileSync(join(root, at), "utf8")])), "both.txt": "main\n" });
  git("push", "-q", "origin", "main"); git("checkout", "-q", "-b", "work"); commit({ "a.txt": "one\n", "b.txt": "one\n" });
  writeFileSync(body, "The work.\n");
  const red = join(dir, "red"), ran = join(dir, "ran");
  const said = (name: string, c: Change): string[] => ["bash", "-c", `echo "${name}${c.since === undefined || c.since === null ? "" : `: ${c.since.join(" ")}`}" >> ${ran}; test ! -e ${red}`];
  const gates: Gate[] = [
    { name: "long", settles: "test", live: false, command: (c) => (c.since === null ? said("long", c) : null) },
    { name: "quick", settles: "test", live: false, command: (c) => said("quick", c) },
  ];
  /** What ran, and how it ended. */
  const go = async () => {
    writeFileSync(ran, "");
    const r = await runPromise(beforePush(repo, { body }, gates));
    return { state: r.state, ran: readFileSync(ran, "utf8").split("\n").filter(Boolean).sort(), answer: r.state === "needs a reader" ? r.answer : "" };
  };
  const mainMoves = (files: Readonly<Record<string, string>>): void => {
    git("checkout", "-q", "--detach", "origin/main"); commit(files); git("push", "-q", "origin", "HEAD:main"); git("checkout", "-q", "work"); git("fetch", "-q", "origin");
  };
  /** The branch has a pull request that asks to join `base`. */
  const asks = (base: string): void => writeFileSync(join(dir, "pull"), JSON.stringify({ number: 1, base, draft: true, body: "", labels: [] }));
  return { git, commit, go, mainMoves, asks, red, repo };
}
const FULL = ["long", "quick"];

test("the first run is full, and a repeat after a small repair runs the quick checks on what was repaired", async (t) => {
  const { commit, go } = desk(t);
  assert.deepEqual((await go()).ran, FULL);
  commit({ "a.txt": "two\n" });
  const again = await go();
  assert.deepEqual(again.ran, ["quick: a.txt"]); assert.equal(again.state, "needs a reader");
});
test("the command run again on the commit of the full run goes on with it, and starts no gate again", async (t) => {
  const { go } = desk(t); await go(); assert.deepEqual((await go()).ran, []);
});
test("a full run that did not pass counts for nothing", async (t) => {
  const { commit, go, red } = desk(t);
  writeFileSync(red, ""); assert.equal((await go()).state, "refused"); rmSync(red);
  commit({ "a.txt": "two\n" }); assert.deepEqual((await go()).ran, FULL);
});
test("a clean join with main asks for no full run, and one with a clash does", async (t) => {
  const { git, commit, go, mainMoves, repo } = desk(t);
  commit({ "both.txt": "ours\n" }); await go();
  mainMoves({ "other.txt": "theirs\n" }); git("merge", "-q", "--no-edit", "origin/main");
  assert.deepEqual((await go()).ran, ["quick: "]);
  mainMoves({ "both.txt": "theirs\n" });
  spawnSync("git", ["merge", "-q", "--no-edit", "origin/main"], { cwd: repo });
  commit({ "both.txt": "ours and theirs\n" });
  assert.deepEqual((await go()).ran, FULL);
});
test("a file main took away and the branch changed is a clash, whichever side is kept", async (t) => {
  const { git, commit, go, mainMoves, repo } = desk(t);
  commit({ "both.txt": "ours\n" }); await go();
  mainMoves({ "both.txt": "" }); git("checkout", "-q", "--detach", "origin/main"); git("rm", "-q", "both.txt"); git("commit", "-q", "-m", "gone"); git("push", "-q", "origin", "HEAD:main"); git("checkout", "-q", "work"); git("fetch", "-q", "origin");
  spawnSync("git", ["merge", "-q", "--no-edit", "origin/main"], { cwd: repo }); git("add", "both.txt"); git("commit", "-q", "-m", "ours stays");
  assert.deepEqual((await go()).ran, FULL);
});
test("another base asks for a full run, also on a commit a repeat already passed", async (t) => {
  const { git, commit, go, asks } = desk(t);
  git("push", "-q", "origin", "origin/main:refs/heads/below"); await go();
  commit({ "a.txt": "two\n" }); assert.deepEqual((await go()).ran, ["quick: a.txt"]);
  asks("below"); assert.deepEqual((await go()).ran, FULL);
});
test("repairs add up from the last full run, and what is no longer small gets one", async (t) => {
  const { commit, go } = desk(t); await go();
  commit({ "a.txt": MANY.slice(0, 600) }); assert.deepEqual((await go()).ran, ["quick: a.txt"]);
  commit({ "b.txt": MANY.slice(0, 600) }); assert.deepEqual((await go()).ran, ["quick: a.txt b.txt"]);
  commit({ "c.txt": MANY }); assert.deepEqual((await go()).ran, FULL);
  commit({ "a.txt": "three\n" }); assert.deepEqual((await go()).ran, ["quick: a.txt"], "the count begins again at that full run");
  commit(Object.fromEntries(Array.from({ length: 11 }, (_, i) => [`f${i}.txt`, "x\n"]))); assert.deepEqual((await go()).ran, FULL, "eleven files");
});
test("a repair of what checks others gets a full run, and one of a test beside it does not", async (t) => {
  const { commit, go } = desk(t); await go();
  commit({ "packages/daedalus/scripts/some-test.ts": "x\n" }); assert.deepEqual((await go()).ran, ["quick: packages/daedalus/scripts/some-test.ts"]);
  for (const shared of ["test.ts", "packages/daedalus/scripts/some.ts", "packages/naive/src/checks/check-some.ts", "packages/naive/src/platform/check-some.ts", ".github/workflows/some.yml", "package.json", "tsconfig.strict.json", "packages/naive/lean/lakefile.toml", "src/called-otherwise.ts"]) {
    commit({ [shared]: shared === "test.ts" ? '["a check", "node", ["src/called-otherwise.ts"]]\n' : "x\n" }); assert.deepEqual((await go()).ran, FULL, shared);
  }
});
test("a branch that was written again gets a full run", async (t) => {
  const { git, commit, go } = desk(t); await go();
  git("reset", "-q", "--hard", "origin/main"); commit({ "a.txt": "one\n" });
  assert.deepEqual((await go()).ran, FULL);
});
test("the first run asks for the short steps and the whole quick check, and a repeat only for the quick check on the repaired files", () => {
  const change: Change = { root, repo: "o/r", base: "origin/main", head: "HEAD", branch: "work", body: "body.md", pr: 1, docsOnly: false, openBuild: false, builds: [], since: null };
  const words = (name: string, c: Change) => GATES.find((g) => g.name === name)?.command(c)?.join(" ") ?? null;
  assert.match(words("short steps that read what changed", change) ?? "", /also-read/); assert.doesNotMatch(words("the quick check", change) ?? "", /--among/);
  const again = { ...change, since: ["a.ts", "b.ts"] };
  assert.equal(words("short steps that read what changed", again), null); assert.match(words("the quick check", again) ?? "", /--among a\.ts b\.ts$/);
  const same = GATES.filter((g) => !["the quick check", "short steps that read what changed"].includes(g.name));
  assert.deepEqual(same.map((g) => g.command(again)), same.map((g) => g.command(change)), "every other gate runs as before");
});
test("the quick check looks at the files it is told, one that is back as it was too, and at no other", (t) => {
  const { git, commit, repo } = desk(t);
  // The real quick check over a small tree: two tests, each naming one file.
  for (const at of ["test.ts", "packages/daedalus/scripts", "packages/daedalus/src/testing", "packages/effect-base"]) cpSync(join(root, at), join(repo, at), { recursive: true });
  commit({ "docs/one.txt": "1\n" }); git("branch", "-q", "before");
  commit({ "packages/daedalus/scripts/ship/quotes.ts": "// one\n", "packages/daedalus/scripts/ship/branch-sweep.ts": "// two\n" });
  const list = (...more: string[]) => {
    const r = spawnSync("node", ["packages/daedalus/scripts/quick-check.ts", "--base", "before", "--list", ...more], { cwd: repo, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr); return r.stdout;
  };
  const steps = readFileSync(join(root, "test.ts"), "utf8"), named = (script: string) => new RegExp(`\\["([^"]+)", "node", \\["${SHIP}/${script}"\\]\\]`).exec(steps)?.[1] ?? assert.fail(script);
  const quotes = named("quotes-test.ts"), sweep = named("branch-sweep-test.ts");
  const all = list(), one = list("--among", `${SHIP}/quotes.ts`, "docs/one.txt");
  assert.ok(all.includes(quotes) && all.includes(sweep)); assert.ok(one.includes(quotes) && !one.includes(sweep));
  assert.match(list("--among"), /no file is named/);
  // Put back as the base has it, the file is still looked at: what was built on the change may stand on it.
  git("checkout", "-q", "before", "--", `${SHIP}/quotes.ts`); commit({ "docs/two.txt": "2\n" });
  assert.ok(!list().includes(quotes)); assert.ok(list("--among", `${SHIP}/quotes.ts`).includes(quotes));
});

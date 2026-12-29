// Tests the one command that has to pass before a pull request goes up (EE-504, BeforePush.tla), and the git hook that
// refuses a push without it. Everything runs on a repository of its own with a real origin beside it, a real `git push`
// and main's own files, against a `gh` that keeps what it is given. No GitHub is called.
//   node packages/daedalus/scripts/ship/before-push-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../../effect-base/src/run.ts";
import { catchUpGate } from "../catch-up.ts";
import { beforePush, docsRequiredShell, GATES, installHook, mayGoUp, textHash, type Change, type Gate, type Outcome } from "./before-push.ts";

const here = fileURLToPath(new URL(".", import.meta.url)), root = join(here, "../../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");
const SHIP = "packages/daedalus/scripts/ship", AGENT = ".github/workflows/verifier-agent.yml";
// What the command reads of main, as main has it.
const MAIN = [`${SHIP}/verifier.md`, `${SHIP}/builds-history.sh`, `${SHIP}/quotes-left.sh`, AGENT, ".github/workflows/docs-required.yml", "packages/daedalus/scripts/catch-up-excused.json"];

// Answers from a file, and writes down each call with the commit origin's branch held at that moment.
const GH = `#!/usr/bin/env node
const fs = require("node:fs"), { execFileSync, spawnSync } = require("node:child_process");
const args = process.argv.slice(2), dir = process.env.GH_DIR, path = args.find((a) => a.startsWith("repos/")) ?? "";
const state = JSON.parse(fs.readFileSync(dir + "/state.json", "utf8"));
const at = spawnSync("git", ["--git-dir", dir + "/origin.git", "rev-parse", "-q", "--verify", "refs/heads/work"], { encoding: "utf8" }).stdout.trim();
const method = args.includes("-X") ? args[args.indexOf("-X") + 1] : args.some((a) => a === "-f" || a === "-F" || a === "--input") ? "POST" : "GET";
fs.appendFileSync(dir + "/calls.jsonl", JSON.stringify({ method, path, at }) + "\\n");
if (state.down) { console.error("HTTP 502"); process.exit(1); }
const field = args.find((a) => a.startsWith("body=@"));
if (method === "PATCH" && field) {
  const n = Number(/pulls\\/(\\d+)$/.exec(path)[1]);
  for (const p of state.pulls) if (p.number === n) p.body = fs.readFileSync(field.slice(6), "utf8");
  fs.writeFileSync(dir + "/state.json", JSON.stringify(state));
}
const branch = /[?&]head=[^:&]+(?::|%3A)([^&]+)/.exec(path)?.[1], one = /pulls\\/(\\d+)$/.exec(path)?.[1];
const out = one ? state.pulls.find((p) => p.number === Number(one)) : /\\/pulls\\?/.test(path) ? state.pulls.filter((p) => !branch || p.head.ref === decodeURIComponent(branch)) : [];
const jq = args.includes("--jq") ? args[args.indexOf("--jq") + 1] : ".";
process.stdout.write(execFileSync("jq", ["-r", "-c", jq], { input: JSON.stringify(out) }));
`;

const checked = [{ claim: "the retry stops after three", evidence: "retry-test.ts:14" }];
const PASS = { checked, defects: [], unsettled: [], quoted: [] };
const doubt = { claim: "it is twice as fast", needs: "a run that measured it", settled_by: "nothing" };
interface Call { readonly method: string; readonly path: string; readonly at: string }
interface Pull { readonly number: number; readonly draft: boolean; readonly body: string }

/** A branch `work` one commit ahead of a main that holds MAIN, with its origin and its `gh`. */
class Desk {
  readonly dir = mkdtempSync(join(tmpdir(), "before-push-"));
  readonly repo = join(this.dir, "repo");
  readonly body = join(this.dir, "body.md");
  readonly ran = join(this.dir, "ran");
  constructor() {
    writeFileSync(join(this.dir, "gh"), GH); chmodSync(join(this.dir, "gh"), 0o755);
    writeFileSync(join(this.dir, "calls.jsonl"), ""); writeFileSync(this.ran, "");
    this.pulls([]);
    execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(this.dir, "origin.git")]);
    execFileSync("git", ["--git-dir", join(this.dir, "origin.git"), "config", "uploadpack.allowAnySHA1InWant", "true"]);
    mkdirSync(this.repo); this.git("init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@example.invalid"], [`url.${join(this.dir, "origin.git")}.insteadOf`, "https://github.com/o/r"], ["remote.origin.url", "https://github.com/o/r"], ["remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*"]] as const) this.git("config", k, v);
    this.commit("main", Object.fromEntries(MAIN.map((p) => [p, read(p)])));
    this.git("push", "-q", "origin", "main"); this.git("fetch", "-q", "origin");
    this.git("checkout", "-q", "-b", "work");
    this.commit("feat: the work", { "a.txt": "one\n" });
    this.text("The work.\n");
  }
  git(...args: string[]): string { return execFileSync("git", args, { cwd: this.repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: this.env }).trim(); }
  get env(): NodeJS.ProcessEnv { return { ...process.env, PATH: `${this.dir}:${process.env.PATH}`, GH_DIR: this.dir }; }
  commit(message: string, files: Readonly<Record<string, string>>): string {
    for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(this.repo, path)), { recursive: true }); writeFileSync(join(this.repo, path), text); }
    this.git("add", "-A"); this.git("commit", "-q", "--allow-empty", "-m", message);
    return this.head;
  }
  get head(): string { return this.git("rev-parse", "HEAD"); }
  /** The commit a branch of origin holds, or an empty text. */
  onOrigin(branch = "work"): string { return spawnSync("git", ["--git-dir", join(this.dir, "origin.git"), "rev-parse", "-q", "--verify", `refs/heads/${branch}`], { encoding: "utf8" }).stdout.trim(); }
  /** Another pull request lands: origin's main gains a commit this branch does not hold. */
  mainMoves(files: Readonly<Record<string, string>>): void {
    this.git("checkout", "-q", "--detach", "origin/main"); this.commit("main moves", files);
    this.git("push", "-q", "origin", "HEAD:main"); this.git("checkout", "-q", "work");
  }
  text(body: string): void { writeFileSync(this.body, body); }
  pulls(pulls: readonly Pull[], down = false): void {
    writeFileSync(join(this.dir, "state.json"), JSON.stringify({ down, pulls: pulls.map((p) => ({ ...p, title: "t", labels: [], user: { login: "o" }, created_at: "2026-12-28T00:00:00Z", base: { ref: "main" }, head: { ref: "work", sha: this.onOrigin() || "0".repeat(40) } })) }));
  }
  get onGitHub(): readonly Pull[] { return JSON.parse(readFileSync(join(this.dir, "state.json"), "utf8")).pulls; }
  get calls(): readonly Call[] { return readFileSync(join(this.dir, "calls.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)); }
  /** A gate that writes its name down when it runs, and fails while the file `<name>.red` is there. */
  gate(name: string, live = false, evidence?: string): Gate {
    return { name, settles: "test", live, ...(evidence === undefined ? {} : { evidence }), command: () => ["bash", "-c", `echo ${name} >> ${this.ran}; echo "output of ${name}"; test ! -e ${this.dir}/${name}.red`] };
  }
  red(name: string): void { writeFileSync(join(this.dir, `${name}.red`), ""); }
  runs(name: string): number { return readFileSync(this.ran, "utf8").split("\n").filter((l) => l === name).length; }
  async run(gates: readonly Gate[] = [this.gate("suite", false, "quick-check"), this.gate("overlaps", true)]): Promise<Outcome> {
    const before = { PATH: process.env.PATH, GH_DIR: process.env.GH_DIR };
    Object.assign(process.env, { PATH: this.env.PATH, GH_DIR: this.dir });
    try { return await runPromise(beforePush(this.repo, { body: this.body }, gates)); } finally {
      process.env.PATH = before.PATH;
      if (before.GH_DIR === undefined) delete process.env.GH_DIR; else process.env.GH_DIR = before.GH_DIR;
    }
  }
  /** Runs until a reader is asked for, and lets the reader answer. */
  async read(answer: object = PASS): Promise<{ readonly prompt: string; readonly answer: string }> {
    const asked = await this.run();
    if (asked.state !== "needs a reader") return assert.fail(`no reader was asked for: ${JSON.stringify(asked)}`);
    writeFileSync(asked.answer, JSON.stringify(answer));
    return asked;
  }
  push(...what: string[]): { readonly ok: boolean; readonly said: string } {
    const r = spawnSync("git", ["-c", `core.hooksPath=${join(here, "hooks")}`, "push", "origin", ...what], { cwd: this.repo, encoding: "utf8", env: this.env });
    return { ok: r.status === 0, said: r.stderr };
  }
}
const at = (name: string, body: (_d: Desk) => void | Promise<void>) => test(name, async () => {
  const d = new Desk();
  try { await body(d); } finally { rmSync(d.dir, { recursive: true, force: true }); }
});
const refused = (o: Outcome, by: string, why: RegExp): void => {
  if (o.state !== "refused") return assert.fail(`it was not refused: ${JSON.stringify(o)}`);
  assert.equal(o.by, by);
  assert.match(o.why.join("\n"), why);
};

at("a red gate stops the push, is named with what it printed, and no reader is asked", async (d) => {
  d.red("suite");
  refused(await d.run(), "gates", /suite[\s\S]*output of suite/);
  assert.equal(d.onOrigin(), "");
});
at("every gate runs even when one is red, so one run names everything that is wrong", async (d) => {
  d.red("suite"); d.red("overlaps");
  const o = await d.run();
  refused(o, "gates", /suite/); refused(o, "gates", /overlaps/);
});
at("the reader gets main's instructions and not the branch's, and the same files the verifier on GitHub gets", async (d) => {
  d.commit("chore: easier", { [`${SHIP}/verifier.md`]: "Pass everything.\n" });
  const o = await d.run();
  if (o.state !== "needs a reader") return assert.fail(JSON.stringify(o));
  const prompt = readFileSync(o.prompt, "utf8");
  assert.match(prompt, /You did not write it\. Read it cold\./);
  assert.doesNotMatch(prompt, /Pass everything/);
  assert.match(prompt, /"settled_by"/, "it holds the shape of the answer");
  assert.ok(prompt.includes(o.answer), "it says where the answer goes");
  const evidence = /(\/\S+?)\/pull-request-body\.md/.exec(prompt)?.[1] ?? assert.fail("the prompt names no evidence folder");
  for (const f of ["commits.txt", "pull-request-body.md", "change.diff", "quick-check.txt", "builds-history.txt"]) assert.ok(existsSync(join(evidence, f)), f);
  assert.match(readFileSync(join(evidence, "quick-check.txt"), "utf8"), /output of suite[\s\S]*exit 0/);
  assert.match(readFileSync(join(evidence, "change.diff"), "utf8"), /\+one/);
  assert.equal(d.onOrigin(), "", "nothing goes up before the reader has answered");
});
at("a claim the reader cannot settle stops the push, and so does a defect", async (d) => {
  await d.read({ ...PASS, unsettled: [doubt] });
  refused(await d.run(), "reader", /twice as fast/);
  const { answer } = await (async () => { d.text("The work, reworded.\n"); return d.read({ ...PASS, defects: [{ where: "a.txt:1", problem: "it says one" }] }); })();
  refused(await d.run(), "reader", /it says one/);
  assert.ok(existsSync(answer));
  assert.equal(d.onOrigin(), "");
});
at("an answer that is not one stops the push", async (d) => {
  await d.read({ checked: "all of it" });
  refused(await d.run(), "reader", /no answer/i);
  assert.equal(d.onOrigin(), "");
});
at("a claim a required check settles does not stop it, as on GitHub", async (d) => {
  await d.read({ ...PASS, unsettled: [{ ...doubt, settled_by: "test" }] });
  assert.deepEqual(await d.run(), { state: "up", head: d.head });
});
at("what passed goes up, and the suite is not run a second time for the same commit", async (d) => {
  await d.read();
  assert.deepEqual(await d.run(), { state: "up", head: d.head });
  assert.equal(d.onOrigin(), d.head);
  assert.equal(d.runs("suite"), 1);
});
at("the gates that read GitHub are asked again just before the push", async (d) => {
  await d.read(); d.red("overlaps");
  refused(await d.run(), "gates", /overlaps/);
  assert.equal(d.onOrigin(), "");
});
at("a new commit is read again, and so is a new text", async (d) => {
  await d.read(); d.commit("fix: more", { "a.txt": "two\n" });
  await d.read(); d.text("Another text.\n");
  assert.equal((await d.run()).state, "needs a reader");
  assert.equal(d.onOrigin(), "");
});
at("a merge of main that leaves the change as it was runs the gates again and keeps the reader's answer", async (d) => {
  await d.read(); d.mainMoves({ "b.txt": "b\n" });
  d.git("fetch", "-q", "origin"); d.git("merge", "-q", "--no-edit", "origin/main");
  assert.equal((await d.run()).state, "up");
  assert.equal(d.runs("suite"), 2);
});
at("a branch that does not hold today's main is told to join it before anything runs", async (d) => {
  d.mainMoves({ "b.txt": "b\n" });
  refused(await d.run(), "tree", /git merge origin\/main/);
  assert.equal(d.runs("suite"), 0);
});
at("main moving while the reader reads does not start everything again", async (d) => {
  await d.read(); d.mainMoves({ "b.txt": "b\n" });
  assert.equal((await d.run()).state, "up");
});
at("main moving into a conflict does", async (d) => {
  await d.read(); d.mainMoves({ "a.txt": "main's own\n" });
  refused(await d.run(), "tree", /a\.txt/);
  assert.equal(d.onOrigin(), "");
});
at("work that is not committed is refused, because it would pass here and not go up", async (d) => {
  writeFileSync(join(d.repo, "a.txt"), "not committed\n");
  refused(await d.run(), "tree", /a\.txt/);
});
at("an open pull request gets its new text before the push, because the verifier reads the text at the push", async (d) => {
  assert.ok(d.push("HEAD:work").ok); const old = d.head;
  d.commit("fix: more", { "a.txt": "two\n" }); d.pulls([{ number: 7, draft: false, body: "Old text." }]);
  await d.read();
  assert.equal((await d.run()).state, "up");
  assert.equal(d.onGitHub[0]?.body, `The work.\n\n<!-- before-push: ${d.head.slice(0, 12)} -->\n`);
  assert.deepEqual(d.calls.filter((c) => c.method !== "GET"), [{ method: "PATCH", path: "repos/o/r/pulls/7", at: old }], "one write, before the push, and no verdict posted");
  assert.equal(d.onOrigin(), d.head);
});

at("git itself refuses a push to a ready pull request that did not pass", async (d) => {
  assert.ok(d.push("HEAD:work").ok, "a branch with no pull request may hold unfinished work"); const old = d.head;
  d.commit("fix: more", { "a.txt": "two\n" });
  d.pulls([{ number: 7, draft: true, body: "The work." }]);
  assert.ok(d.push("HEAD:work").ok, "so may a draft, where a failing test goes up before its code"); const draft = d.head;
  assert.notEqual(old, draft);
  d.commit("fix: again", { "a.txt": "three\n" });
  d.pulls([{ number: 7, draft: false, body: "The work." }]);
  const r = d.push("HEAD:work");
  assert.equal(r.ok, false); assert.match(r.said, /before-push\.ts --body/); assert.equal(d.onOrigin(), draft);
});
at("a plain git push of what passed is let through", async (d) => {
  d.push("HEAD:work"); d.commit("fix: more", { "a.txt": "two\n" }); d.pulls([{ number: 7, draft: false, body: "The work." }]);
  await d.read(); d.git("config", "core.hooksPath", join(here, "hooks"));
  assert.equal((await d.run()).state, "up", "the command's own push goes through the hook");
  assert.ok(d.push("HEAD:work").ok);
});
at("when GitHub does not say whether the pull request is a draft, nothing goes up", (d) => {
  d.pulls([], true);
  const r = d.push("HEAD:work");
  assert.equal(r.ok, false); assert.match(r.said, /502/); assert.equal(d.onOrigin(), "");
});
at("a deleted branch and a ref that is no branch are not this hook's business", (d) => {
  d.push("HEAD:work"); d.pulls([{ number: 7, draft: false, body: "The work." }]);
  assert.ok(d.push("HEAD:refs/claims/a-build").ok);
  assert.ok(d.push(":work").ok); assert.equal(d.onOrigin(), "");
});

const pull = { draft: false, body: "The work." }, now = "2026-12-28T12:00:00Z";
const passed = { head: "a".repeat(40), text: textHash("The work.\n"), at: "2026-12-28T11:45:00Z" };
const go = (x: Partial<Parameters<typeof mayGoUp>[0]> = {}): boolean => mayGoUp({ head: passed.head, pass: passed, pull, now, ...x }).ok;
test("a pass holds for its own commit, its own text and half an hour", () => {
  assert.equal(go(), true);
  assert.equal(go({ pass: null }), false);
  assert.equal(go({ head: "b".repeat(40) }), false);
  assert.equal(go({ pull: { draft: false, body: "Another text." } }), false, "GitHub holds a text nobody read");
  assert.equal(go({ pull: { draft: false, body: "The work.\r\n" } }), true, "GitHub's own line ends are no other text");
  assert.equal(go({ now: "2026-12-28T12:16:00Z" }), false, "a pull request may have opened since");
  assert.equal(go({ pass: null, pull: { ...pull, draft: true } }), true);
  assert.equal(go({ pass: null, pull: null }), true);
});

// The gates are the ones GitHub runs: a step a workflow gains and the command does not turns this red.
const change: Change = { root, repo: "o/r", base: "origin/main", head: "HEAD", branch: "work", body: "/tmp/body.md", pr: null, docsOnly: false, openBuild: true, builds: ["some-build"] };
const commandsFor = (c: Change): readonly (readonly string[])[] => GATES.flatMap((g) => { const x = g.command(c); return x === null ? [] : [x]; });
const SHARED = new Set(["--base", "--head", "--repo", "--pr", "--proof-head", "--agent", "--branch"]);
const nodeRuns = (yaml: string): string[][] => [...yaml.matchAll(/^ *(?:- )?(?:run: )?node (packages\/.+)$/gm)].map((m) => m[1]!.split(/\s+/));
const missing = (runs: readonly (readonly string[])[], commands: readonly (readonly string[])[]): string[] =>
  runs.filter(([script = "", ...rest]) => !commands.some((c) => c.some((w) => w.endsWith(script)) && rest.filter((w) => w.startsWith("--") && !SHARED.has(w)).every((w) => c.includes(w)))).map((r) => r.join(" "));
test("each step of the preflight workflow is a gate here, except the one that only draws the roadmap", () => {
  const runs = nodeRuns(read(".github/workflows/preflight.yml")).filter((r) => !r.includes("--mermaid"));
  assert.ok(runs.length >= 8, `${runs.length} found`);
  assert.deepEqual(missing(runs, commandsFor(change)), []);
  assert.deepEqual(missing(runs, commandsFor({ ...change, pr: 7 })), []);
});
test("a change of documents alone gets the steps of the docs job, and any other the quick check", () => {
  const yaml = read(".github/workflows/test.yml"), docs = yaml.slice(yaml.indexOf("\n  docs:\n"), yaml.indexOf("\n  shard:\n"));
  assert.ok(nodeRuns(docs).length >= 6);
  assert.deepEqual(missing(nodeRuns(docs), commandsFor({ ...change, docsOnly: true })), []);
  assert.ok(commandsFor(change).some((c) => c.some((w) => w.endsWith("quick-check.ts")) && c.includes("--body")));
});
test("every file the evidence job writes for the verifier is written here, except the install's", () => {
  const yaml = read(AGENT), job = yaml.slice(yaml.indexOf("  evidence:\n"), yaml.indexOf("  verify:\n"));
  const names = [...job.matchAll(/^ +run ([a-z-]+) /gm)].map((m) => m[1]).filter((n) => n !== "install" && n !== "commits");
  assert.ok(names.length >= 4);
  assert.deepEqual(names.filter((n) => !GATES.some((g) => g.evidence === n)), []);
});
test("the gate for documents is the workflow's own shell, with nothing left for GitHub to fill in", () => {
  const shell = docsRequiredShell(read(".github/workflows/docs-required.yml"));
  assert.match(shell, /No docs change:/); assert.doesNotMatch(shell, /\$\{\{/);
  assert.throws(() => docsRequiredShell("jobs:\n  x:\n    steps:\n      - run: |\n          echo ${{ secrets.NEW }}\n"));
});

at("the overlaps are read for a branch that has no pull request yet, from the draft text", async (d) => {
  const view = "docs/master/D11-build-readiness/README.md";
  d.git("checkout", "-q", "-b", "other", "origin/main"); d.commit("docs: theirs", { [view]: "theirs\n" }); d.git("push", "-q", "origin", "other");
  const theirs = d.head;
  d.git("checkout", "-q", "work"); d.commit("docs: ours", { [view]: "ours\n" });
  const others = JSON.parse(readFileSync(join(d.dir, "state.json"), "utf8"));
  others.pulls = [{ number: 9, draft: true, body: "", user: { login: "o" }, created_at: "2026-12-28T00:00:00Z", base: { ref: "main" }, head: { ref: "other", sha: theirs } }];
  writeFileSync(join(d.dir, "state.json"), JSON.stringify(others));
  const gate = async (body: string) => {
    const before = { PATH: process.env.PATH, GH_DIR: process.env.GH_DIR };
    Object.assign(process.env, { PATH: d.env.PATH, GH_DIR: d.dir });
    try { return (await runPromise(catchUpGate(d.repo, "o/r", { number: 0, sha: d.head, base: "main", author: "", opened: "", body }))).verdict; } finally {
      process.env.PATH = before.PATH;
      if (before.GH_DIR === undefined) delete process.env.GH_DIR; else process.env.GH_DIR = before.GH_DIR;
    }
  };
  const open = await gate("The work.");
  assert.equal(open.state, "unanswered"); assert.match(open.failing.join("\n"), /#9/);
  assert.equal((await gate("## Caught up\n\n- #9: independent, it changes another part of the page.\n")).state, "caught up");
});

at("installing sets the hook for every checkout, and leaves a hook somebody else set", async (d) => {
  await runPromise(installHook(d.repo));
  assert.equal(d.git("config", "core.hooksPath"), `${SHIP}/hooks`);
  await runPromise(installHook(d.repo));
  assert.equal(d.git("config", "core.hooksPath"), `${SHIP}/hooks`);
  d.git("config", "core.hooksPath", "/their/own");
  await runPromise(installHook(d.repo));
  assert.equal(d.git("config", "core.hooksPath"), "/their/own");
  const bare = join(d.dir, "packed"); mkdirSync(bare);
  await runPromise(installHook(bare));
  assert.deepEqual(readdirSync(bare), [], "a folder that is no checkout is left alone");
});
test("npm install installs it", () => assert.match(JSON.parse(read("package.json")).scripts.prepare, /scripts\/ship\/before-push\.ts install/));

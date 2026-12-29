// Two things the push command does with a change that a reader has seen (EE-763). A later reading takes no explanation for a
// repair. And a pull request's text says which commits went up through the command, so how often it is used can be counted.
//   node packages/daedalus/scripts/ship/before-push-repairs-and-mark-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../../effect-base/src/run.ts";
import { beforePush, textHash } from "./before-push.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url)), SHIP = "packages/daedalus/scripts/ship";
/** A branch one commit ahead of main, and a `gh` that keeps the text of its pull request in a file. */
function desk(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "before-push-mark-")), repo = join(dir, "repo"), body = join(dir, "body.md"), pull = join(dir, "pull.json"), path = process.env.PATH;
  t.after(() => { process.env.PATH = path; rmSync(dir, { recursive: true, force: true }); });
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const commit = (files: Readonly<Record<string, string>>): string => {
    for (const [at, text] of Object.entries(files)) { mkdirSync(dirname(join(repo, at)), { recursive: true }); writeFileSync(join(repo, at), text); }
    git("add", "-A"); git("commit", "-q", "-m", "work"); return git("rev-parse", "HEAD");
  };
  writeFileSync(join(dir, "gh"), `#!/usr/bin/env node
const fs = require("node:fs"), args = process.argv.slice(2), field = args.find((a) => a.startsWith("body=@")), at = ${JSON.stringify(pull)};
if (args.includes("PATCH")) fs.writeFileSync(at, JSON.stringify({ ...JSON.parse(fs.readFileSync(at, "utf8")), body: fs.readFileSync(field.slice(6), "utf8") }));
else if (args.some((a) => a.includes("head=")) && fs.existsSync(at)) console.log(fs.readFileSync(at, "utf8"));
`);
  chmodSync(join(dir, "gh"), 0o755); process.env.PATH = `${dir}:${path}`;
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(dir, "origin.git")]);
  mkdirSync(repo); git("init", "-q", "-b", "main");
  for (const [k, v] of [["user.name", "t"], ["user.email", "t@example.invalid"], [`url.${join(dir, "origin.git")}.insteadOf`, "https://github.com/o/r"], ["remote.origin.url", "https://github.com/o/r"], ["remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*"]] as const) git("config", k, v);
  commit(Object.fromEntries([`${SHIP}/verifier.md`, `${SHIP}/builds-history.sh`, `${SHIP}/quotes-left.sh`, ".github/workflows/verifier-agent.yml"].map((p) => [p, readFileSync(join(root, p), "utf8")])));
  git("push", "-q", "origin", "main"); git("checkout", "-q", "-b", "work"); commit({ "a.txt": "one\n" });
  /** Runs the command. The reader it asks for answers with these defects, and the command is run again. */
  const go = async (defects: readonly object[] = []) => {
    const run = () => runPromise(beforePush(repo, { body }, [])), asked = await run();
    if (asked.state !== "needs a reader") return { words: "", end: asked };
    writeFileSync(asked.answer, JSON.stringify({ checked: [{ claim: "c", evidence: "e" }], defects, unsettled: [], quoted: [] }));
    return { words: readFileSync(asked.prompt, "utf8"), end: await run() };
  };
  return {
    commit, go, text: (words: string) => writeFileSync(body, words), file: () => readFileSync(body, "utf8"),
    opened: (words: string, draft = false) => writeFileSync(pull, JSON.stringify({ number: 7, base: "main", draft, body: words, labels: [] })),
    onGitHub: (): string => JSON.parse(readFileSync(pull, "utf8")).body,
  };
}
const short = (head: string): string => head.slice(0, 12);

test("a later reading is told that words which explain a fault repair nothing, and the first has nothing to repair", async (t) => {
  const d = desk(t), RULE = /Words that explain a fault, that admit nothing shows a claim, or that write down a result nobody can check here repair nothing/;
  d.text("The work.\n");
  const first = await d.go([{ where: "a.txt", problem: "it is wrong" }]);
  assert.equal(first.end.state, "refused"); assert.doesNotMatch(first.words, RULE);
  d.text("The work. It reads as wrong, and it is meant so.\n");
  assert.match((await d.go()).words, RULE);
});
test("a pull request's text names each commit that went up through the command, once", async (t) => {
  const d = desk(t); d.text("The work.\n"); d.opened("Old words.");
  const one = d.commit({ "a.txt": "two\n" });
  assert.equal((await d.go()).end.state, "up");
  assert.equal(d.onGitHub(), `The work.\n\n<!-- before-push: ${short(one)} -->\n`);
  assert.equal(d.file(), d.onGitHub(), "the file holds what GitHub holds");
  assert.equal((await d.go()).end.state, "up"); assert.equal(d.onGitHub(), d.file(), "the same commit again");
  const two = d.commit({ "a.txt": "three\n" }); d.text("The work, longer.\n");
  assert.equal((await d.go()).end.state, "up");
  assert.equal(d.onGitHub(), `The work, longer.\n\n<!-- before-push: ${short(one)} ${short(two)} -->\n`, "a file without the mark loses none of it");
});
test("a branch with no pull request gets the mark in its file, for the pull request opened from it", async (t) => {
  const d = desk(t), head = d.commit({ "a.txt": "two\n" }); d.text("The work.\n");
  assert.equal((await d.go()).end.state, "up");
  assert.equal(d.file(), `The work.\n\n<!-- before-push: ${short(head)} -->\n`);
});
test("nothing that was refused is marked", async (t) => {
  const d = desk(t); d.text("The work.\n"); d.opened("Old words.");
  assert.equal((await d.go([{ where: "a.txt", problem: "it is wrong" }])).end.state, "refused");
  assert.equal(d.file(), "The work.\n"); assert.equal(d.onGitHub(), "Old words.");
});
test("the mark makes no other text, and anything else written in its place does", () => {
  const plain = textHash("The work.\n\nMore.\n");
  assert.equal(textHash("The work.\n\nMore.\n\n<!-- before-push: 0123456789ab ba9876543210 -->\n"), plain);
  assert.equal(textHash("The work.\r\n\r\nMore.\r\n\r\n<!-- before-push: 0123456789ab -->\r\n\r\n---\r\n_Generated by [Claude Code](https://claude.ai/code)_"), plain);
  for (const other of ["<!-- before-push: it is safe -->", "<!-- 0123456789ab -->", "<!-- before-push: 0123456789ab --> and more"]) assert.notEqual(textHash(`The work.\n\nMore.\n\n${other}\n`), plain, other);
});

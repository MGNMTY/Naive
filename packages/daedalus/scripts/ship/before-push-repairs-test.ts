// What the push command tells a later reader about the faults of the reading before (EE-763): words that explain a fault are
// no repair of it.
//   node packages/daedalus/scripts/ship/before-push-repairs-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../../effect-base/src/run.ts";
import { beforePush } from "./before-push.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url)), SHIP = "packages/daedalus/scripts/ship";

test("a later reading is told that words which explain a fault repair nothing, and the first has nothing to repair", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "before-push-repairs-")), repo = join(dir, "repo"), body = join(dir, "body.md"), path = process.env.PATH;
  t.after(() => { process.env.PATH = path; rmSync(dir, { recursive: true, force: true }); });
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, stdio: ["ignore", "pipe", "pipe"] });
  const commit = (at: string, text: string): void => { mkdirSync(dirname(join(repo, at)), { recursive: true }); writeFileSync(join(repo, at), text); git("add", "-A"); git("commit", "-q", "-m", at); };
  // This `gh` knows no pull request of the branch.
  writeFileSync(join(dir, "gh"), "#!/bin/sh\nexit 0\n"); chmodSync(join(dir, "gh"), 0o755); process.env.PATH = `${dir}:${path}`;
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(dir, "origin.git")]);
  mkdirSync(repo); git("init", "-q", "-b", "main");
  for (const [k, v] of [["user.name", "t"], ["user.email", "t@example.invalid"], [`url.${join(dir, "origin.git")}.insteadOf`, "https://github.com/o/r"], ["remote.origin.url", "https://github.com/o/r"], ["remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*"]] as const) git("config", k, v);
  for (const at of [`${SHIP}/verifier.md`, `${SHIP}/builds-history.sh`, `${SHIP}/quotes-left.sh`, ".github/workflows/verifier-agent.yml"]) commit(at, readFileSync(join(root, at), "utf8"));
  git("push", "-q", "origin", "main"); git("checkout", "-q", "-b", "work"); commit("a.txt", "one\n");
  const go = (text: string) => { writeFileSync(body, text); return runPromise(beforePush(repo, { body }, [])); };
  const asked = async (text: string) => { const r = await go(text); if (r.state !== "needs a reader") return assert.fail(JSON.stringify(r)); return { answer: r.answer, words: readFileSync(r.prompt, "utf8") }; };
  const RULE = /Words that explain a fault, that admit nothing shows a claim, or that write down a result nobody can check here repair nothing while the claim still stands/;

  const first = await asked("The work.\n"); assert.doesNotMatch(first.words, RULE);
  writeFileSync(first.answer, JSON.stringify({ checked: [{ claim: "c", evidence: "e" }], defects: [{ where: "a.txt", problem: "it is wrong" }], unsettled: [], quoted: [] }));
  assert.equal((await go("The work.\n")).state, "refused");
  assert.match((await asked("The work. It reads as wrong, and it is meant so.\n")).words, RULE);
});

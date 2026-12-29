// What a pull request that stands on another branch changes (EE-485, docs/master/D11-build-readiness): its own change.
// When it has merged main and the branch below it has not, or holds an older main, git's difference from that branch
// holds everything main changed as well. The repository here is a real git remote, and no GitHub is asked.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { NodeProcessLive } from "../../effect-base/src/process.ts";
import { changesOf, type Change } from "./open-pulls.ts";

const root = mkdtempSync(join(tmpdir(), "open-pulls-stacked-"));
const hub = join(root, "hub"), here = join(root, "here");
const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" }).trim();
const commit = (files: Record<string, string>): string => {
  for (const [path, text] of Object.entries(files)) writeFileSync(join(hub, path), text);
  git(hub, "add", "-A"); git(hub, "commit", "-qm", "change");
  return git(hub, "rev-parse", "HEAD");
};
const on = (branch: string, from?: string): string => git(hub, "checkout", "-q", ...(from === undefined ? [branch] : ["-b", branch, from]));
const mergeMain = (): string => git(hub, "merge", "-q", "--no-edit", "main");
const ten = (first: string, last: string): string => [first, 2, 3, 4, 5, 6, 7, 8, 9, last].join("\n") + "\n";

const heads: Record<string, string> = {};
const own = async (branch: string, base = "lower"): Promise<readonly Change[]> => {
  const pull = { number: 1, sha: heads[branch]!, base, author: "a", opened: "2026-12-26T00:00:00Z", body: "" };
  return (await Effect.runPromise(changesOf(here, [pull]).pipe(Effect.provide(NodeProcessLive)))).get(1)!;
};

before(() => {
  mkdirSync(hub); git(hub, "init", "-qb", "main"); git(hub, "config", "uploadpack.allowAnySHA1InWant", "true");
  commit({ "view.md": "old\n", "both.md": ten("1", "10"), "below.md": "old\n", "gone.md": "x\n" });
  git(root, "clone", "-q", hub, "here");
  on("lower", "main"); commit({ "below.md": "changed below\n" });
  on("reverts", "lower"); heads.reverts = commit({ "below.md": "old\n" });
  on("main"); commit({ "view.md": "main\n", "both.md": ten("main", "10"), "new.md": "main\n" });
  // One that merged main while the branch below has not, and changed two files itself, one of them a file main changed.
  on("upper", "lower"); mergeMain(); heads.upper = commit({ "upper.md": "x\n", "both.md": ten("main", "upper") });
  // One on a branch that holds an older main than it does.
  on("middle", "lower"); mergeMain(); commit({ "middle.md": "x\n" });
  on("main"); commit({ "later.md": "main\n" }); git(hub, "rm", "-q", "gone.md"); git(hub, "commit", "-qm", "gone");
  on("top", "middle"); mergeMain(); heads.top = commit({ "top.md": "x\n" });
  heads.middle = git(hub, "rev-parse", "middle");
});
after(() => rmSync(root, { recursive: true, force: true }));

test("one that merged main while the branch below has not holds its own change and nothing main changed", async () => {
  assert.deepEqual(await own("upper"), [{ status: "changed", path: "both.md" }, { status: "added", path: "upper.md" }]);
});

test("one on a branch that holds an older main than it does holds its own change alone", async () => {
  assert.deepEqual(await own("top", "middle"), [{ status: "added", path: "top.md" }]);
});

test("one that puts back what the branch below changed still changes that file, though main reads the same", async () => {
  assert.deepEqual(await own("reverts"), [{ status: "changed", path: "below.md" }]);
});

test("one that asks to join main is read against main", async () => {
  assert.deepEqual((await own("upper", "main")).map((c) => c.path), ["below.md", "both.md", "upper.md"]);
});

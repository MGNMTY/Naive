// Nothing in the kit clears git's whole list of worktrees (EE-359). A kit that runs inside one of the canary's cases
// shares that list with the canary, and a `git worktree prune` removes a worktree whose folder is made and not yet
// locked, which is what another case's `git worktree add` looks like halfway.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer, Schema } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive } from "../../../effect-base/src/process.ts";
import { GitRepoPort, RealGitRepoPort } from "../ports/driven.ts";
import { Case, type CheckEntry } from "./case.ts";
import { runCase } from "./runner.ts";

const Live = Layer.mergeAll(NodeFs, NodeProcessLive);
const entry: CheckEntry = { id: "daedalus:x", file: "x.ts", about: "x", run: { _tag: "command", argv: ["git", "status"] } };
const edited = Schema.decodeUnknownSync(Case)({ id: "edited", check: entry.id, source: { _tag: "seed" }, about: "a", expect: "pass", edits: [{ write: "a.txt", text: "a" }] });

type Repository = { readonly root: string; readonly half: string; readonly git: (...args: string[]) => string };

/** Hands over a new repository with one commit, in which another case's worktree is half made. */
const beside = async (use: (r: Repository) => Promise<void>) => {
  const root = mkdtempSync(join(tmpdir(), "daedalus-worktree-list-"));
  const half = join(root, ".git/worktrees/half");
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@invalid", "-c", "maintenance.auto=false", ...args], { cwd: root, stdio: "pipe", encoding: "utf8" });
  try {
    git("init", "-q");
    git("commit", "-q", "--allow-empty", "-m", "start");
    mkdirSync(half, { recursive: true });
    await use({ root, half, git });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test("a case leaves a worktree that another runner has half made", () => beside(async ({ root, half }) => {
  const result = await Effect.runPromise(runCase(root, entry, edited).pipe(Effect.provide(Live)));
  assert.equal(result.outcome, "ok", result.observed.text);
  assert.ok(existsSync(half), "the case removed the worktree another runner was adding");
}));

test("a case whose own worktree lost its folder in an earlier run is added again", () => beside(async ({ root, git }) => {
  const dir = join(root, ".git/daedalus", edited.id);
  git("worktree", "add", "--quiet", "--detach", dir, "HEAD");
  rmSync(dir, { recursive: true });
  const result = await Effect.runPromise(runCase(root, entry, edited).pipe(Effect.provide(Live)));
  assert.equal(result.outcome, "ok", result.observed.text);
  assert.ok(!git("worktree", "list").includes(edited.id), "its worktree is gone from git's list afterwards");
}));

test("looking into a commit leaves a worktree that a runner has half made, and takes its own away", () => beside(async ({ root, half, git }) => {
  const seen = await Effect.runPromise(Effect.gen(function* () {
    const at = yield* GitRepoPort;
    return yield* at.withWorktree(root, "HEAD", (dir) => Effect.succeed({ dir, there: existsSync(join(dir, ".git")) }));
  }).pipe(Effect.provide(RealGitRepoPort.pipe(Layer.provideMerge(Live)))));
  assert.ok(seen.there);
  assert.ok(!existsSync(seen.dir));
  assert.ok(!git("worktree", "list").includes(seen.dir));
  assert.ok(existsSync(half), "the look removed the worktree a runner was adding");
}));

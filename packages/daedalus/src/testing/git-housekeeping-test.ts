// A case's commit must not start git's own housekeeping (EE-359). Since git 2.54 a commit starts `git maintenance` in the
// background, and that removes a worktree whose folder is made and not yet locked, which is what another case's
// `git worktree add` looks like halfway.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer, Schema } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive, Process, type ProcessRun } from "../../../effect-base/src/process.ts";
import { Case, type CheckEntry } from "./case.ts";
import { runCase } from "./runner.ts";

const entry: CheckEntry = { id: "daedalus:x", file: "x.ts", about: "x", run: { _tag: "command", argv: ["git", "status"] } };
const edited = Schema.decodeUnknownSync(Case)({ id: "edited", check: entry.id, source: { _tag: "seed" }, about: "a", expect: "pass", edits: [{ write: "a.txt", text: "a" }] });

/** Runs one case that commits an edit in a new repository with the real git. The moment before its commit, another case's worktree is half made. */
const run = async () => {
  const root = mkdtempSync(join(tmpdir(), "daedalus-housekeeping-"));
  const half = join(root, ".git/worktrees/half");
  const calls: ProcessRun[] = [];
  const watched = Layer.effect(Process, Effect.gen(function* () {
    const real = yield* Process;
    return {
      ...real,
      run: (spec: ProcessRun) => Effect.suspend(() => {
        calls.push(spec);
        if (spec.args?.includes("commit") === true) mkdirSync(half);
        return real.run(spec);
      }),
    };
  })).pipe(Layer.provide(NodeProcessLive));
  try {
    const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@invalid", "-c", "maintenance.auto=false", ...args], { cwd: root, stdio: "pipe" });
    git("init", "-q");
    git("commit", "-q", "--allow-empty", "-m", "start");
    const result = await Effect.runPromise(runCase(root, entry, edited).pipe(Effect.provide(Layer.mergeAll(NodeFs, watched))));
    // The housekeeping runs in the background, so it is given a moment to do its harm.
    await new Promise((done) => setTimeout(done, 1000));
    return { result, calls, kept: existsSync(half) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test("a case's commit leaves another case's half-made worktree alone, and no git call of the runner starts housekeeping", async () => {
  const { result, calls, kept } = await run();
  assert.equal(result.outcome, "ok", result.observed.text);
  assert.ok(kept, "the commit's housekeeping removed the worktree another case was adding");
  const own = calls.filter((s) => s.command === "git" && s.args?.includes("status") !== true);
  assert.ok(own.some((s) => s.args?.includes("commit") === true), "the case committed its edit");
  assert.deepEqual(own.filter((s) => s.args?.includes("maintenance.auto=false") !== true).map((s) => s.args?.join(" ")), []);
});

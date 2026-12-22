// The preflight on a merge group (D11, EE-339): the merge queue squashes, so a build's skeleton is an ancestor of the
// pull request's head, never of the group commit. The workflow passes the pull request's head as the proof, and the
// proof counts when its changes land in the group commit whole and unaltered, even if another queued pull request
// edited a different hunk of a shared file. Rebased branches whose skeleton SHA was rewritten also resolve safely.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../../effect-core/src/fs.ts";
import { runProcess } from "../../effect-core/src/process.ts";
import { runPromise } from "../../effect-core/src/run.ts";
import { lands, resolveSkeleton, type BuildSpec } from "./preflight.ts";

const root = new URL("../../..", import.meta.url).pathname;

const git = (repo: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args, cwd: repo }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))),
  );

/** main, a pull request with a skeleton and a body, and squashes onto newer main (whole, shared-file concurrent hunk, altered, dropped). */
const history = Effect.fn("preflight-merge-queue-test.history")(function* () {
  const fs = yield* VentureFs;
  const repo = yield* fs.makeTempDirectory("naive-queue-");
  const write = (path: string, text: string) => fs.writeText(join(repo, path), text);
  const commit = (message: string) => git(repo, "add", "-A").pipe(
    Effect.andThen(git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message)),
    Effect.andThen(git(repo, "rev-parse", "HEAD")),
  );
  const sharedBase = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`).join("\n") + "\n";
  yield* git(repo, "init", "-q", "-b", "main");
  yield* write("README.md", "a repository\n");
  yield* write("shared.txt", sharedBase);
  yield* commit("main");
  yield* git(repo, "checkout", "-q", "-b", "pr");
  yield* write("box.ts", "export const box = () => undefined;\n");
  const skeleton = yield* commit("skeleton");
  yield* write("box.ts", "export const box = () => 1;\n");
  yield* write("shared.txt", sharedBase.replace("line 20", "line 20 from pr"));
  const proof = yield* commit("body");
  yield* git(repo, "checkout", "-q", "main");
  yield* write("other.ts", "export const other = 2;\n");
  // Concurrent merge-queue PR edits a different hunk of shared.txt.
  yield* write("shared.txt", sharedBase.replace("line 1\n", "line 1 from concurrent pr\n"));
  const mainMoved = yield* commit("main moves on with concurrent shared-file hunk");
  yield* git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "merge", "-q", "--squash", "pr");
  const whole = yield* commit("squash");
  yield* write("box.ts", "export const box = () => 2;\n");
  const altered = yield* commit("squash, altered");
  yield* git(repo, "checkout", "-q", "-b", "dropped", whole);
  yield* write("shared.txt", sharedBase.replace("line 1\n", "line 1 from concurrent pr\n"));
  const dropped = yield* commit("squash, dropped pr hunk");
  const read = Effect.fn("preflight-merge-queue-test.read")(function* () {
    const ancestor = (head: string) => runProcess({ feature: "test", command: "git", args: ["merge-base", "--is-ancestor", skeleton, head], cwd: repo }).pipe(Effect.map((r) => r.status === 0));
    return {
      skeletonInGroup: yield* ancestor(whole),
      skeletonInProof: yield* ancestor(proof),
      whole: yield* lands(repo, proof, whole),
      altered: yield* lands(repo, proof, altered),
      dropped: yield* lands(repo, proof, dropped),
      mainOnly: yield* lands(repo, proof, mainMoved),
    };
  });
  return yield* read().pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
});

/** Rebased PR branch: spec.skeleton still holds the pre-rebase SHA, while the branch carries the rebased skeleton commit. */
const rebaseHistory = Effect.fn("preflight-merge-queue-test.rebaseHistory")(function* () {
  const fs = yield* VentureFs;
  const repo = yield* fs.makeTempDirectory("naive-rebase-");
  const write = (path: string, text: string) => fs.writeText(join(repo, path), text);
  const commit = (message: string) => git(repo, "add", "-A").pipe(
    Effect.andThen(git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message)),
    Effect.andThen(git(repo, "rev-parse", "HEAD")),
  );
  const recordJson = (skeleton: string) => JSON.stringify({
    id: "b-rebase",
    realizes: ["D11"],
    five_step: "2026-12-17-gaps-first",
    decisions: ["EE-339"],
    spec: {
      version: 1,
      kinds: [],
      effect: [],
      edge_cases: [],
      acceptance: [],
      skeleton,
      frozen: [],
      agreed_by: "EE-339",
    },
  }, null, 2) + "\n";
  yield* git(repo, "init", "-q", "-b", "main");
  yield* write("README.md", "base\n");
  yield* commit("main");
  yield* git(repo, "checkout", "-q", "-b", "unrelated");
  yield* write("unrelated.txt", "other\n");
  const unrelatedSha = yield* commit("unrelated commit");
  yield* git(repo, "checkout", "-q", "main");
  yield* git(repo, "checkout", "-q", "-b", "pr");
  yield* write("docs/master/daedalus/builds/b-rebase.json", recordJson(""));
  yield* write("box.ts", "export const box = () => undefined;\n");
  const origSkeleton = yield* commit("skeleton");
  yield* write("docs/master/daedalus/builds/b-rebase.json", recordJson(origSkeleton));
  yield* write("box.ts", "export const box = () => 1;\n");
  yield* commit("body");
  yield* git(repo, "checkout", "-q", "main");
  yield* write("other.ts", "export const other = 2;\n");
  const newMain = yield* commit("main advances");
  yield* git(repo, "checkout", "-q", "pr");
  yield* git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "rebase", "-q", "main");
  const rebasedHead = yield* git(repo, "rev-parse", "HEAD");
  const rebasedSkeleton = yield* git(repo, "rev-parse", "HEAD~1");
  const spec = (skeleton: string): BuildSpec => ({
    version: 1,
    kinds: [],
    effect: [],
    edge_cases: [],
    acceptance: [],
    skeleton,
    frozen: [],
    agreed_by: "EE-339",
  });
  const read = Effect.fn("preflight-merge-queue-test.rebaseRead")(function* () {
    return {
      rebasedSkeleton,
      resolvedDirect: yield* resolveSkeleton(repo, newMain, rebasedHead, "b-rebase", spec(rebasedSkeleton)),
      resolvedRebased: yield* resolveSkeleton(repo, newMain, rebasedHead, "b-rebase", spec(origSkeleton)),
      resolvedUnfetchedSha: yield* resolveSkeleton(repo, newMain, rebasedHead, "b-rebase", spec("deadbeef1234567890abcdef1234567890abcdef")),
      rejectedUnrelatedCommit: yield* resolveSkeleton(repo, newMain, rebasedHead, "b-rebase", spec(unrelatedSha)),
      rejectedMalformed: yield* resolveSkeleton(repo, newMain, rebasedHead, "b-rebase", spec("not-a-sha")),
    };
  });
  return yield* read().pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
});

test("against real history: concurrent shared-file hunks land whole, while altered or dropped hunks fail", async () => {
  const out = await runPromise(history());
  assert.equal(out.skeletonInGroup, false);
  assert.equal(out.skeletonInProof, true);
  assert.equal(out.whole, true);
  assert.equal(out.altered, false);
  assert.equal(out.dropped, false);
  assert.equal(out.mainOnly, false);
});

test("against real history: a rebased skeleton resolves to the rebased skeleton commit, while unrelated or malformed SHAs fail", async () => {
  const out = await runPromise(rebaseHistory());
  assert.equal(out.resolvedDirect, out.rebasedSkeleton);
  assert.equal(out.resolvedRebased, out.rebasedSkeleton);
  assert.equal(out.resolvedUnfetchedSha, out.rebasedSkeleton);
  assert.equal(out.rejectedUnrelatedCommit, null);
  assert.equal(out.rejectedMalformed, null);
});

test("the preflight workflow runs state, baselines, claims and decision ids on merge_group", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const steps = yml.split("\n      - ");
  const stepOf = (name: string) => steps.find((s) => s.startsWith(`name: ${name}`));

  const state = stepOf("Derive the build's state");
  assert.ok(state);
  assert.match(state!, /merge_group\.head_ref/);
  assert.match(state!, /refs\/pull\/\$N\/head/);
  assert.match(state!, /--proof-head/);

  const baselines = stepOf("Check the baselines");
  assert.ok(baselines);
  assert.doesNotMatch(baselines!, /if: github\.event_name == 'pull_request'/);
  assert.match(baselines!, /merge_group\.base_sha/);
  assert.match(baselines!, /--head "\$HEAD"/);

  const claims = stepOf("Check the build's claim");
  assert.ok(claims);
  assert.match(claims!, /github\.event_name == 'merge_group'/);
  assert.match(claims!, /merge_group\.head_ref/);

  const decisionIds = stepOf("Check the decision ids");
  assert.ok(decisionIds);
  assert.doesNotMatch(decisionIds!, /if: github\.event_name == 'pull_request'/);
  assert.match(decisionIds!, /merge_group\.base_sha/);
  assert.match(decisionIds!, /merge_group\.head_ref/);
});

test("a branch that merged main in is judged against the main it holds, not the base GitHub first saw", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const [find, ...rest] = yml.split("\n      - ").filter((s) => s.includes("{ github.event.pull_request.base.sha"));
  assert.match(find!, /^name: Find the newest commit of the base[^]*\n        id: base\n/);
  assert.deepEqual(rest.map((s) => s.split("\n")[0]), []);
  const script = find!.slice(find!.indexOf("run: |") + "run: |".length).split("\n      #")[0]!;
  const dir = mkdtempSync(join(tmpdir(), "preflight-base-"));
  try {
    const git = (...args: string[]) => {
      const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: dir, encoding: "utf8" });
      assert.equal(r.status, 0, r.stderr);
      return r.stdout.trim();
    };
    const commit = (name: string) => { git("commit", "-q", "--allow-empty", "-m", name); return git("rev-parse", "HEAD"); };
    const baseOf = (event: string, head: string) => {
      const r = spawnSync("bash", ["-c", `GITHUB_OUTPUT=$PWD/.git/out; : > "$GITHUB_OUTPUT"\n${script}\ncat "$GITHUB_OUTPUT"`], { cwd: dir, encoding: "utf8", env: { ...process.env, EVENT_BASE: event, BASE_REF: "main", HEAD: head } });
      assert.equal(r.status, 0, r.stderr);
      return r.stdout.trim();
    };
    git("init", "-q", "-b", "main");
    const first = commit("main 1");
    git("checkout", "-q", "-b", "work");
    const alone = commit("work");
    git("checkout", "-q", "main");
    const second = commit("main 2");
    git("update-ref", "refs/remotes/origin/main", second);
    git("checkout", "-q", "work");
    git("merge", "-q", "--no-edit", "main");
    assert.equal(baseOf(first, git("rev-parse", "HEAD")), `sha=${second}`, "main merged in after the pull request opened");
    assert.equal(baseOf(second, alone), `sha=${second}`, "a branch behind main keeps the base GitHub names");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

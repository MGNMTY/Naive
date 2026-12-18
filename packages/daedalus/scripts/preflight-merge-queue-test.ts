// The preflight on a merge group (D11, EE-339): the merge queue squashes, so a build's skeleton is an ancestor of the
// pull request's head, never of the group commit. The workflow passes the pull request's head as the proof, and the
// proof counts only when every file it changes lands in the group commit unchanged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../../../packages/naive/src/core/effect/fs.ts";
import { runProcess } from "../../../packages/naive/src/core/effect/process.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";
import { lands } from "./preflight.ts";

const root = new URL("../../..", import.meta.url).pathname;

const git = (repo: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args, cwd: repo }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))),
  );

/** main, a pull request with a skeleton and a body, and two squashes of it onto a newer main: one whole, one altered. */
const history = Effect.fn("preflight-merge-queue-test.history")(function* () {
  const fs = yield* VentureFs;
  const repo = yield* fs.makeTempDirectory("naive-queue-");
  const write = (path: string, text: string) => fs.writeText(join(repo, path), text);
  const commit = (message: string) => git(repo, "add", "-A").pipe(
    Effect.andThen(git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message)),
    Effect.andThen(git(repo, "rev-parse", "HEAD")),
  );
  yield* git(repo, "init", "-q", "-b", "main");
  yield* write("README.md", "a repository\n");
  yield* commit("main");
  yield* git(repo, "checkout", "-q", "-b", "pr");
  yield* write("box.ts", "export const box = () => undefined;\n");
  const skeleton = yield* commit("skeleton");
  yield* write("box.ts", "export const box = () => 1;\n");
  const proof = yield* commit("body");
  yield* git(repo, "checkout", "-q", "main");
  yield* write("other.ts", "export const other = 2;\n");
  yield* commit("main moves on");
  yield* git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "merge", "-q", "--squash", "pr");
  const whole = yield* commit("squash");
  yield* write("box.ts", "export const box = () => 2;\n");
  const altered = yield* commit("squash, altered");
  const read = Effect.fn("preflight-merge-queue-test.read")(function* () {
    const ancestor = (head: string) => runProcess({ feature: "test", command: "git", args: ["merge-base", "--is-ancestor", skeleton, head], cwd: repo }).pipe(Effect.map((r) => r.status === 0));
    return {
      skeletonInGroup: yield* ancestor(whole),
      skeletonInProof: yield* ancestor(proof),
      whole: yield* lands(repo, proof, whole),
      altered: yield* lands(repo, proof, altered),
    };
  });
  return yield* read().pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
});

test("against real history: the squash loses the skeleton, the proof keeps it, and only a whole landing counts", async () => {
  const out = await runPromise(history());
  assert.equal(out.skeletonInGroup, false);
  assert.equal(out.skeletonInProof, true);
  assert.equal(out.whole, true);
  assert.equal(out.altered, false);
});
test("the preflight workflow passes the pull request's head as the proof on a merge group", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const step = yml.split("\n      - ").find((s) => s.startsWith("name: Derive the build's state"));
  assert.ok(step);
  assert.match(step!, /merge_group\.head_ref/);
  assert.match(step!, /refs\/pull\/\$N\/head/);
  assert.match(step!, /--proof-head/);
});

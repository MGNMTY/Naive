// The preflight (D11 gate 6): whose edit a frozen file carries. A frozen path counts only when the head differs from
// the skeleton and from what main holds, so a change main made to a frozen file, merged in as AGENTS.md requires, is
// not the builder's edit (EE-351, #728, changed scripts/run-test.ts after the b1-run-pin skeleton, and gate 6 read it
// as that builder's). The same file edited on top of main's change still is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../../../packages/naive/src/core/effect/fs.ts";
import { runProcess } from "../../../packages/naive/src/core/effect/process.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";
import { builderEdited, frozenChanged } from "./preflight.ts";

const TEST = "scripts/frozen-test.ts";
const OTHER = "scripts/other.ts";
const FROZEN = [TEST];

test("a frozen path the builder changed is the builder's edit", () => {
  assert.deepEqual(builderEdited([TEST], [TEST], FROZEN), [TEST]);
});
test("a frozen path main changed, which the head holds as main does, is not the builder's edit", () => {
  assert.deepEqual(builderEdited([TEST], [], FROZEN), []);
  assert.deepEqual(builderEdited([TEST], [OTHER], FROZEN), []);
});
test("a frozen path main changed and the builder changed on top of it is still the builder's edit", () => {
  assert.deepEqual(builderEdited([TEST, OTHER], [TEST, OTHER], FROZEN), [TEST]);
});
test("a path no frozen glob matches is never an edit, and a glob matches as a five-step line does", () => {
  assert.deepEqual(builderEdited([OTHER], [OTHER], FROZEN), []);
  assert.deepEqual(builderEdited([TEST], [TEST], ["scripts/frozen*.ts"]), [TEST]);
  assert.deepEqual(builderEdited([TEST], [TEST], ["scripts/**"]), [TEST]);
});

// The same cases against real git history. The two-dot diff this replaces read the merged case as the builder's edit.

/** One git command in the test repository. It dies on a non-zero status: a broken fixture is not a verdict. */
const git = (repo: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args, cwd: repo }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))),
  );

/**
 * Writes the repository the case reads: a skeleton commit, main's own change to the frozen test, and three heads.
 * `merged` carries main's change and the builder's filled body, `edited` weakens the frozen test on top of it, and
 * `own-edit` weakens it without ever merging main.
 */
const repository = Effect.fn("preflight-frozen-test.repository")(function* () {
  const fs = yield* VentureFs;
  const repo = yield* fs.makeTempDirectory("naive-frozen-");
  const write = (path: string, text: string) => fs.writeText(join(repo, path), text);
  const commit = (message: string) => git(repo, "add", "-A").pipe(
    Effect.andThen(git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message)),
    Effect.andThen(git(repo, "rev-parse", "HEAD")),
  );
  yield* git(repo, "init", "-q", "-b", "main");
  yield* write(TEST, "the test as the spec froze it\n");
  yield* write(OTHER, "a body to fill\n");
  const skeleton = yield* commit("skeleton");
  yield* write(TEST, "the test as main rewrote it\n");
  yield* commit("main changes the frozen test");
  yield* git(repo, "checkout", "-q", "-b", "merged", skeleton);
  yield* git(repo, "merge", "-q", "--no-edit", "main");
  yield* write(OTHER, "the body, filled\n");
  yield* commit("fill the body");
  yield* git(repo, "checkout", "-q", "-b", "edited");
  yield* write(TEST, "the test, weakened\n");
  yield* commit("weaken the frozen test");
  yield* git(repo, "checkout", "-q", "-b", "own-edit", skeleton);
  yield* write(TEST, "the test, weakened without merging main\n");
  yield* commit("weaken the frozen test on the old base");
  return { repo, skeleton };
});

/** Gate 6's answer for each head of that repository, with the repository removed whatever the reads did. */
const heads = Effect.fn("preflight-frozen-test.heads")(function* () {
  const fs = yield* VentureFs;
  const { repo, skeleton } = yield* repository();
  const read = Effect.fn("preflight-frozen-test.read")(function* () {
    const out: Record<string, readonly string[]> = {};
    for (const head of ["merged", "edited", "own-edit"]) out[head] = yield* frozenChanged(repo, skeleton, "main", head, FROZEN);
    return out;
  });
  return yield* read().pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
});

test("against real history: main's change is not an edit, and the builder's own change is", async () => {
  const out = await runPromise(heads());
  assert.deepEqual(out["merged"], []);
  assert.deepEqual(out["edited"], [TEST]);
  assert.deepEqual(out["own-edit"], [TEST]);
});

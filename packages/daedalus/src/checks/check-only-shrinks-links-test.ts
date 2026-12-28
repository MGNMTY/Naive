// The only-shrinks check (EE-699) on a line that points into code: when only the line numbers in its links follow the
// code, the line is still the same one. Any other change of its words makes it new.
//   node packages/daedalus/src/checks/check-only-shrinks-links-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runPromise } from "../../../effect-base/src/run.ts";
import { anchorOf, entryId } from "./check-not-built.ts";
import { onlyShrinks } from "./check-only-shrinks.ts";

const PAGE = "docs/master/B2-the-router/README.md", OTHER = "docs/master/B2-the-router/other.md";
const says = (at: string, rest = "A limit is not built.", file = "door.ts"): string => `[The door](../../../src/${file}#${at}) lets a write through. ${rest}`;
type Pages = Readonly<Record<string, readonly string[]>>;

const git = (repo: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], cwd: repo, env: { GIT_AUTHOR_DATE: "2026-12-28T12:00:00Z", GIT_COMMITTER_DATE: "2026-12-28T12:00:00Z" } }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.void : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))));

/** What the check says is new when a branch turns the first pages, each line with its ledger entry, into the second. */
const newIn = (main: Pages, branch: Pages): Promise<readonly string[]> => runPromise(Effect.gen(function* () {
  const fs = yield* Files, repo = yield* fs.makeTempDirectory("only-shrinks-links-");
  const save = Effect.fnUntraced(function* (pages: Pages) {
    yield* fs.remove(join(repo, "docs"));
    for (const [file, lines] of Object.entries(pages)) {
      const files = [[file, `${lines.join("\n\n")}\n`], ...lines.map((text) => [`docs/debt/not-built/${entryId({ file, anchor: anchorOf(text) })}.json`, JSON.stringify({ file, anchor: anchorOf(text), owner: "F-master", text })])] as const;
      for (const [f, text] of files) { yield* fs.makeDirectory(dirname(join(repo, f!))); yield* fs.writeText(join(repo, f!), text!); }
    }
    yield* git(repo, "add", "-A");
    yield* git(repo, "commit", "-q", "-m", "change");
  });
  return yield* Effect.gen(function* () {
    yield* git(repo, "init", "-q", "-b", "main");
    yield* fs.makeDirectory(join(repo, "docs"));
    yield* save(main);
    yield* git(repo, "checkout", "-q", "-b", "pr");
    yield* save(branch);
    return (yield* onlyShrinks(repo, "main", "pr")).added;
  }).pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
}));

test("a line whose links follow the code to other line numbers is not new", async () => {
  assert.deepEqual(await newIn({ [PAGE]: [says("L340-L344")] }, { [PAGE]: [says("L349-L353")] }), []);
  assert.deepEqual(await newIn({ [PAGE]: [says("L12")] }, { [PAGE]: [says("L14-L15")] }), []);
});

test("a line that also says something else is new", async () => {
  const found = await newIn({ [PAGE]: [says("L340-L344")] }, { [PAGE]: [says("L349-L353", "A limit per day is not built.")] });
  assert.equal(found.length, 1);
  assert.match(found[0]!, /A limit per day is not built/);
});

test("a line that points into another file is new", async () => {
  assert.equal((await newIn({ [PAGE]: [says("L340")] }, { [PAGE]: [says("L340", undefined, "gate.ts")] })).length, 1);
});

test("one line excuses one: a second copy with other numbers is new, and so is one on another page beside the first", async () => {
  assert.equal((await newIn({ [PAGE]: [says("L340")] }, { [PAGE]: [says("L349"), says("L360")] })).length, 1);
  assert.equal((await newIn({ [PAGE]: [says("L340")] }, { [PAGE]: [says("L340")], [OTHER]: [says("L349")] })).length, 1);
});

// The preflight (D11 gate 6), when the build and main both change one frozen file. Before this, main's change passed only
// if the build itself added nothing to that file, so a build whose spec adds a test to a file main already has failed on
// main's next edit to it (#1748 changed two imports in check-stack-register-test.ts after the postgres-18 skeleton added
// a test there). It also let a builder drop the test the spec added, by putting main's version back. The rule here: a
// frozen file is untouched when the head holds the skeleton's version, or exactly what git makes by merging the
// skeleton and main with no conflict. Every case is a real git history.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { runPromise } from "../../effect-base/src/run.ts";
import { frozenChanged } from "./preflight.ts";

const TEST = "scripts/add-test.ts";
const BODY = "scripts/add.ts";

/** The test file, its three parts far enough apart for git to merge a change to each. */
const file = (importFrom: string, first: string, added: string): string =>
  [`import { add } from "${importFrom}";`, "", "// one", "// two", "// three", "", first, "", "// four", "// five", "// six", "", added, ""].join("\n");
const FIRST = "assert.equal(add(1, 1), 2);", ADDED = "assert.equal(add(2, 3), 5);";
const ON_MAIN = file("./old.ts", FIRST, "// the end");
const AT_SKELETON = file("./old.ts", FIRST, ADDED);
const MAIN_MOVED = file("./new.ts", FIRST, "// the end");
const MERGED = file("./new.ts", FIRST, ADDED);

/** One git command in the test repository. It dies on a non-zero status: a broken fixture is not a verdict. */
const git = (repo: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], cwd: repo }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))),
  );

type Texts = Readonly<Record<string, string>>;

/**
 * Gate 6's answer for one history. Main holds the test file, the skeleton adds a test to it, main then takes `onMain`,
 * and the builder merges main in and commits `head`, which gives each file's whole text. `git merge` may conflict, so
 * the builder's commit always says what the files hold. `later` is what main takes after that merge.
 */
const editedAfter = Effect.fn("preflight-frozen-merge-test.editedAfter")(function* (c: { readonly onMain: Texts; readonly head: Texts; readonly moved?: string; readonly later?: Texts }) {
  const fs = yield* Files;
  const repo = yield* fs.makeTempDirectory("naive-frozen-merge-");
  const commit = Effect.fn("preflight-frozen-merge-test.commit")(function* (message: string, texts: Texts) {
    for (const [path, text] of Object.entries(texts)) yield* fs.writeText(join(repo, path), text);
    yield* git(repo, "add", "-A");
    yield* git(repo, "commit", "-q", "--allow-empty", "-m", message);
    return yield* git(repo, "rev-parse", "HEAD");
  });
  const read = Effect.fn("preflight-frozen-merge-test.read")(function* () {
    yield* git(repo, "init", "-q", "-b", "main");
    yield* commit("main holds the test", { [TEST]: ON_MAIN, [BODY]: "export const add = undefined;\n" });
    yield* git(repo, "checkout", "-q", "-b", "build");
    const skeleton = yield* commit("skeleton", { [TEST]: AT_SKELETON });
    yield* git(repo, "checkout", "-q", "main");
    const onMain = yield* commit("main changes", c.onMain);
    yield* git(repo, "checkout", "-q", "build");
    yield* git(repo, "merge", "-q", "--no-ff", "-s", "ours", "--no-edit", onMain);
    if (c.moved !== undefined) yield* git(repo, "mv", TEST, c.moved);
    yield* commit("the builder's head", c.head);
    if (c.later !== undefined) {
      yield* git(repo, "checkout", "-q", "main");
      yield* commit("main moves on", c.later);
    }
    return yield* frozenChanged(repo, skeleton, "main", "build", [TEST]);
  });
  return yield* read().pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
});

const FILLED = "export const add = (a: number, b: number) => a + b;\n";

test("the skeleton added a test and main changed another part of the file: the clean merge of the two is not the builder's edit", async () => {
  assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: MAIN_MOVED }, head: { [TEST]: MERGED, [BODY]: FILLED } })), []);
});
test("the same, and main changes the file again after the builder merged it in: still not the builder's edit", async () => {
  const later = { [TEST]: file("./newer.ts", FIRST, "// the end") };
  assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: MAIN_MOVED }, head: { [TEST]: MERGED, [BODY]: FILLED }, later })), []);
});
test("main and the builder conflict in another file: a frozen file that merged cleanly is not the builder's edit", async () => {
  const onMain = { [TEST]: MAIN_MOVED, [BODY]: "export const add = null;\n" };
  assert.deepEqual(await runPromise(editedAfter({ onMain, head: { [TEST]: MERGED, [BODY]: FILLED } })), []);
});
test("a test loosened on top of main's change is the builder's edit, whether main or the skeleton wrote it", async () => {
  for (const loosened of [file("./new.ts", "assert.ok(add(1, 1));", ADDED), file("./new.ts", FIRST, "assert.ok(add(2, 3));")]) {
    assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: MAIN_MOVED }, head: { [TEST]: loosened } })), [TEST]);
  }
});
test("one added space on top of the clean merge is the builder's edit", async () => {
  assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: MAIN_MOVED }, head: { [TEST]: `${MERGED} ` } })), [TEST]);
});
test("putting main's version back drops the test the skeleton added, so it is the builder's edit", async () => {
  assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: MAIN_MOVED }, head: { [TEST]: MAIN_MOVED } })), [TEST]);
});
test("main changed the line the skeleton changed: a merge conflict settled by hand is the builder's edit, whichever text it keeps", async () => {
  const theirs = file("./old.ts", FIRST, "assert.equal(add(4, 4), 8);");
  const both = file("./old.ts", FIRST, `${ADDED}\nassert.equal(add(4, 4), 8);`);
  const markers = file("./old.ts", FIRST, `<<<<<<< a\n${ADDED}\n=======\nassert.equal(add(4, 4), 8);\n>>>>>>> b`);
  for (const text of [theirs, both, markers]) {
    assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: theirs }, head: { [TEST]: text } })), [TEST]);
  }
});
test("a builder cannot make a conflict count as clean by telling git to keep both sides", async () => {
  const theirs = file("./old.ts", FIRST, "assert.equal(add(4, 4), 8);");
  const both = file("./old.ts", FIRST, `${ADDED}\nassert.equal(add(4, 4), 8);`);
  assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: theirs }, head: { [TEST]: both, ".gitattributes": "*.ts merge=union\n" } })), [TEST]);
});
test("a frozen file moved to another name is the builder's edit", async () => {
  assert.deepEqual(await runPromise(editedAfter({ onMain: { [TEST]: MAIN_MOVED }, moved: "scripts/elsewhere-test.ts", head: { [BODY]: FILLED } })), [TEST]);
});

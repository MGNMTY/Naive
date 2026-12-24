// The file system port: one set of cases over the disk and over memory, because a test that runs in memory proves nothing about a disk the memory differs from.
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { Effect, Layer } from "effect";
import { Files, memoryFs, nodeFs, readJson, writeJson, type FilesShape } from "./fs.ts";

const both = (what: string, body: (fs: FilesShape, dir: string) => Effect.Effect<void, unknown, typeof Files.Identifier>) => {
  for (const [store, make] of [["disk", () => nodeFs], ["memory", () => memoryFs()]] as const) test(`${store}: ${what}`, () => {
    const fs = make();
    return Effect.runPromise(Effect.gen(function* () {
      const dir = yield* fs.makeTempDirectory("fs-");
      yield* body(fs, dir).pipe(Effect.ensuring(fs.remove(dir).pipe(Effect.ignore)));
    }).pipe(Effect.provide(Layer.succeed(Files, fs))));
  });
};
/** What a call gives, or the tag and the operation it failed with. */
const got = <A, R>(it: Effect.Effect<A, { readonly _tag: string }, R>) => it.pipe(Effect.catch((e) => Effect.succeed("op" in e ? `${e._tag} ${e.op}` : e._tag)));

both("what is written is read back, as text and as bytes, and written again it is replaced", Effect.fnUntraced(function* (fs, dir) {
  const a = join(dir, "deep/er/a.txt");
  yield* fs.writeText(a, "héllo"); assert.equal(yield* fs.readText(a), "héllo");
  assert.deepEqual(yield* fs.readBytes(a), Buffer.from("héllo"));
  yield* fs.writeText(a, Buffer.from("two")); assert.equal(yield* fs.readText(a), "two");
  yield* fs.append(a, "+"); yield* fs.append(join(dir, "new/b.txt"), "b"); assert.deepEqual([yield* fs.readText(a), yield* fs.readText(join(dir, "new/b.txt"))], ["two+", "b"]);
  yield* fs.writePrivate(join(dir, "own/key"), "k"); assert.equal(yield* fs.readText(join(dir, "own/key")), "k");
}));

both("what is not there is told of by its own error, and is no folder", Effect.fnUntraced(function* (fs, dir) {
  const no = join(dir, "no");
  assert.deepEqual([yield* got(fs.readText(no)), yield* got(fs.readBytes(no)), yield* fs.exists(no), yield* fs.stat(no), yield* fs.isDirectory(no)], ["NotFound", "NotFound", false, null, false]);
  assert.deepEqual([yield* fs.list(no), yield* fs.listEntries(no), yield* fs.listTree(no)], [[], [], []]);
  assert.deepEqual([yield* got(fs.remove(no)), yield* got(fs.rename(no, join(dir, "b"))), yield* got(fs.link(no, join(dir, "b"))), yield* fs.exists(join(dir, "b"))], [undefined, "IoError rename", "IoError link", false]);
}));

both("a folder lists its own children by name, and its tree everything under it", Effect.fnUntraced(function* (fs, dir) {
  for (const p of ["b.txt", "a/z.txt", "a/b/c.txt", "ab/x.txt"]) yield* fs.writeText(join(dir, p), p);
  assert.deepEqual(yield* fs.list(dir), ["a", "ab", "b.txt"]);
  assert.deepEqual(yield* fs.listEntries(dir), [{ name: "a", isDirectory: true }, { name: "ab", isDirectory: true }, { name: "b.txt", isDirectory: false }]);
  assert.deepEqual(yield* fs.listTree(dir), ["a", "a/b", "a/b/c.txt", "a/z.txt", "ab", "ab/x.txt", "b.txt"]);
  assert.deepEqual([yield* fs.list(`${dir}/`), yield* fs.listTree(`${dir}/`)], [yield* fs.list(dir), yield* fs.listTree(dir)]);
  assert.deepEqual([yield* fs.isDirectory(join(dir, "a")), yield* fs.isDirectory(join(dir, "b.txt")), yield* fs.exists(join(dir, "a"))], [true, false, true]);
  assert.deepEqual([(yield* fs.stat(join(dir, "a")))?.isDirectory, (yield* fs.stat(join(dir, "b.txt")))?.isDirectory], [true, false]);
}));

both("what is removed is gone, with everything in it and nothing beside it", Effect.fnUntraced(function* (fs, dir) {
  for (const p of ["a/z.txt", "a/b/c.txt", "ab/x.txt"]) yield* fs.writeText(join(dir, p), p);
  yield* fs.remove(join(dir, "a"));
  assert.deepEqual(yield* fs.listTree(dir), ["ab", "ab/x.txt"]);
  assert.deepEqual([yield* fs.removeEmptyDir(join(dir, "ab")), yield* fs.exists(join(dir, "ab/x.txt"))], [false, true]);
}));

both("only the first to make a file makes it, and what it holds stays", Effect.fnUntraced(function* (fs, dir) {
  const a = join(dir, "x/lock");
  assert.deepEqual([yield* fs.createExclusive(a), yield* fs.readText(a)], [true, ""]);
  yield* fs.writeText(a, "mine");
  assert.deepEqual([yield* fs.createExclusive(a), yield* fs.readText(a)], [false, "mine"]);
}));

both("a link is the same file under a second name, and never takes a name that is taken", Effect.fnUntraced(function* (fs, dir) {
  const [a, b, c] = ["a", "b", "c"].map((n) => join(dir, n)) as [string, string, string];
  yield* fs.writeText(a, "a"); yield* fs.writeText(c, "c"); yield* fs.link(a, b);
  assert.deepEqual([yield* fs.readText(b), (yield* fs.stat(a))!.ino === (yield* fs.stat(b))!.ino, (yield* fs.stat(a))!.ino === (yield* fs.stat(c))!.ino], ["a", true, false]);
  assert.deepEqual([yield* got(fs.link(a, c)), yield* fs.readText(c)], ["IoError link", "c"]);
  yield* fs.remove(a); assert.deepEqual([yield* fs.exists(a), yield* fs.readText(b)], [false, "a"]);
}));

both("a file moved is the same file at its new name, in place of what was there, and a folder moves with what it holds", Effect.fnUntraced(function* (fs, dir) {
  const [a, b] = [join(dir, "a"), join(dir, "b")];
  yield* fs.writeText(a, "a"); yield* fs.writeText(b, "b");
  const was = yield* fs.stat(a);
  yield* fs.rename(a, b);
  assert.deepEqual([yield* fs.readText(b), yield* fs.exists(a), yield* fs.stat(b)], ["a", false, was]);
  yield* fs.writeText(join(dir, "old/in/x"), "x"); yield* fs.rename(join(dir, "old"), join(dir, "new"));
  assert.deepEqual(yield* fs.listTree(dir), ["b", "new", "new/in", "new/in/x"]);
}));

both("when a file was last written is known, and a new temporary folder is nobody else's", Effect.fnUntraced(function* (fs, dir) {
  const a = join(dir, "a"), from = Date.now() - 2_000;
  yield* fs.writeText(a, "a");
  yield* fs.append(join(dir, "b"), "b"); yield* fs.createExclusive(join(dir, "c")); yield* fs.writePrivate(join(dir, "d"), "d");
  for (const p of ["a", "b", "c", "d"]) { const { mtimeMs } = (yield* fs.stat(join(dir, p)))!; assert.ok(mtimeMs >= from && mtimeMs <= Date.now() + 2_000, `${p} ${mtimeMs}`); }
  assert.notEqual(yield* fs.makeTempDirectory("fs-same-"), yield* fs.makeTempDirectory("fs-same-"));
}));

both("a record is written as readable JSON, and text that is none is told of", Effect.fnUntraced(function* (fs, dir) {
  const a = join(dir, "a.json");
  yield* writeJson(a, { x: [1] });
  assert.deepEqual([yield* fs.readText(a), yield* readJson(a)], ['{\n  "x": [\n    1\n  ]\n}\n', { x: [1] }]);
  yield* fs.writeText(a, "{");
  assert.deepEqual([yield* got(readJson(a)), yield* got(readJson(join(dir, "no")))], ["ParseError", "NotFound"]);
}));

test("memory: a file given at the start is the same file after it is moved or linked", () => Effect.runPromise(Effect.gen(function* () {
  const fs = memoryFs({ "/w/a": "a" }), was = yield* fs.stat("/w/a");
  yield* fs.link("/w/a", "/w/b"); yield* fs.rename("/w/a", "/w/c");
  assert.deepEqual([yield* fs.stat("/w/b"), yield* fs.stat("/w/c")], [was, was]);
  // Another file under a name that was given up is another file.
  yield* fs.writeText("/w/a", "new"); yield* fs.remove("/w/c"); yield* fs.writeText("/w/c", "new");
  assert.equal(new Set([was, yield* fs.stat("/w/a"), yield* fs.stat("/w/c")].map((x) => x?.ino)).size, 3);
})));

const disk = (what: string, body: (dir: string) => Effect.Effect<void, unknown>) => test(`disk: ${what}`, () => Effect.runPromise(Effect.flatMap(nodeFs.makeTempDirectory("fs-"), (dir) => body(dir).pipe(Effect.ensuring(nodeFs.remove(dir).pipe(Effect.ignore))))));

disk("a secret and the folder made for it are its owner's alone, also over a file that was open to all", (dir) => Effect.gen(function* () {
  const key = join(dir, "keys/k"), mode = (p: string) => statSync(p).mode & 0o777;
  yield* nodeFs.writePrivate(key, "k");
  assert.deepEqual([mode(key), mode(join(dir, "keys"))], [0o600, 0o700]);
  yield* nodeFs.writeText(join(dir, "open"), "was"); assert.notEqual(mode(join(dir, "open")), 0o600);
  yield* nodeFs.writePrivate(join(dir, "open"), "k"); assert.equal(mode(join(dir, "open")), 0o600);
}));

disk("an empty folder can be made, twice, and is removed only while empty", (dir) => Effect.gen(function* () {
  const a = join(dir, "a/b");
  yield* nodeFs.makeDirectory(a); yield* nodeFs.makeDirectory(a);
  assert.deepEqual([yield* nodeFs.isDirectory(a), yield* nodeFs.removeEmptyDir(join(dir, "a")), yield* nodeFs.removeEmptyDir(a), yield* nodeFs.exists(a), yield* nodeFs.removeEmptyDir(a)], [true, false, true, false, false]);
}));

disk("a fault that is not a missing file is told as one, with what was being done", (dir) => Effect.gen(function* () {
  const file = join(dir, "file"), under = join(file, "x");
  yield* nodeFs.writeText(file, "x");
  const all = [nodeFs.readText(dir), nodeFs.readBytes(dir), nodeFs.writeText(under, ""), nodeFs.writePrivate(under, ""), nodeFs.append(under, ""), nodeFs.createExclusive(under), nodeFs.list(file), nodeFs.listEntries(file), nodeFs.listTree(file), nodeFs.makeDirectory(under), nodeFs.makeTempDirectory("no/such/")];
  assert.deepEqual(yield* Effect.forEach(all, (x) => got(x as Effect.Effect<unknown, { _tag: string; op?: string }>)), ["read", "read", "write", "write", "append", "create", "list", "list", "list", "mkdir", "mkdtemp"].map((op) => `IoError ${op}`));
}));

// What a keyring owes the door, held to both that the kernel brings. A host with a key store of its own runs it too.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Deferred, Effect } from "effect";
import { Files, nodeFs, NodeFs } from "./fs.ts";
import { filesKeyring, memoryKeyring, type Keyring } from "./keyring.ts";

const text = (key: Effect.Success<ReturnType<Keyring["keyOf"]>>) => (key === null || key === "destroyed" ? key : key.export().toString("hex"));
const files = (dir: string) => Effect.runSync(filesKeyring(dir).pipe(Effect.provide(NodeFs)));
const inFolder = (run: (dir: string, keys: Keyring) => Promise<void>) => async () => { const dir = mkdtempSync(join(tmpdir(), "keyring-")); try { await run(dir, files(dir)); } finally { rmSync(dir, { recursive: true }); } };

for (const [name, over] of [["in memory", (run: (keys: Keyring) => Promise<void>) => () => run(memoryKeyring())], ["in a folder", (run: (keys: Keyring) => Promise<void>) => inFolder((_dir, keys) => run(keys))]] as const) {
  const holds = (what: string, body: (keys: Keyring) => Effect.Effect<void, unknown>) => test(`${name}: ${what}`, over((keys) => Effect.runPromise(body(keys))));
  holds("asking for a key never makes one, and making one twice gives the same", (keys) => Effect.gen(function* () {
    assert.deepEqual([yield* keys.keyOf("ada"), yield* keys.keyOf("ada")], [null, null]);
    const all = (yield* Effect.all(Array.from({ length: 8 }, () => keys.make("ada")), { concurrency: "unbounded" })).map(text);
    assert.deepEqual([new Set(all).size, text(yield* keys.keyOf("ada")), text(yield* keys.keyOf("ben"))], [1, all[0], null]);
    assert.notEqual(text(yield* keys.make("ben")), all[0]);
  }));
  holds("a key destroyed is destroyed for good, however often it is asked and for somebody who had none", (keys) => Effect.gen(function* () {
    const ben = text(yield* keys.make("ben")); yield* keys.make("ada");
    for (const who of ["ada", "ada", "nobody"]) yield* keys.destroy(who);
    assert.deepEqual([yield* keys.make("ada"), yield* keys.keyOf("ada"), yield* keys.make("nobody"), text(yield* keys.keyOf("ben"))], ["destroyed", "destroyed", "destroyed", ben]);
  }));
}

test("of two processes that make her first key, the one that is slower takes the key that landed", inFolder(async (dir, keys) => {
  await Effect.runPromise(Effect.gen(function* () {
    const landed = yield* Deferred.make<void>(), wait = Deferred.await(landed);
    const slow = yield* filesKeyring(dir).pipe(Effect.provideService(Files, { ...nodeFs, link: (a, b) => Effect.andThen(wait, nodeFs.link(a, b)), rename: (a, b) => Effect.andThen(wait, nodeFs.rename(a, b)) }));
    const [hers, first] = yield* Effect.all([slow.make("ada"), Effect.tap(keys.make("ada"), () => Deferred.succeed(landed, undefined))], { concurrency: 2 });
    assert.deepEqual([text(hers), text(yield* keys.keyOf("ada"))], [text(first), text(first)]);
  }));
}));
test("a folder that cannot be read is no answer, and never a key that is gone or one that was not made", inFolder(async (dir) => {
  await Effect.runPromise(files(dir).make("ada"));
  // A folder where the file should be cannot be read as one, for the owner of the machine too.
  const [key] = readdirSync(dir).filter((f) => f.endsWith(".key")), was = readFileSync(join(dir, key!));
  rmSync(join(dir, key!)); mkdirSync(join(dir, key!));
  for (const ask of [files(dir).keyOf("ada"), files(dir).make("ada")]) assert.equal((await Effect.runPromise(Effect.flip(ask)))._tag, "StoreFailed");
  rmSync(join(dir, key!), { recursive: true }); writeFileSync(join(dir, key!), was);
  assert.equal(text(await Effect.runPromise(files(dir).keyOf("ada"))), Buffer.from(was.toString(), "base64").toString("hex"));
}));
test("destroying a key takes the copies a process left when it stopped halfway, and nobody else's", inFolder(async (dir, keys) => {
  await Effect.runPromise(Effect.andThen(keys.make("ada"), keys.make("ben")));
  const draft = (who: string) => `.${createHash("sha256").update(who).digest("hex")}.stopped`;
  for (const who of ["ada", "ben"]) writeFileSync(join(dir, draft(who)), "a copy of the key");
  await Effect.runPromise(keys.destroy("ada"));
  assert.deepEqual(readdirSync(dir).filter((f) => f.startsWith(".")), [draft("ben")]);
  assert.equal(readdirSync(dir).filter((f) => f.endsWith(".key")).length, 1);
}));

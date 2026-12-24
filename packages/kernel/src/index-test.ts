// A model as an application reaches it: only through the kernel's one way in.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Exit, Scope } from "effect";
import * as kernel from "./index.ts";

const { app, folder, memory, nodeId, product, provesKept, sign, start } = kernel;
const ada = generateKeyPairSync("ed25519"), id = "note" as kernel.KindId;
const note: kernel.NodeKind<"absent" | "written", { readonly text?: string }, { write: { readonly text: string } }> = {
  id, source: "events", effects: kernel.none("no-outside-world"), visibility: kernel.none("public-to-box"), states: { absent: { stage: "absent" }, written: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { write: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person writes a note", parse: (raw) => ({ ok: true, value: raw as { text: string } }) } },
  moves: [{ from: "absent", on: "write", to: "written" }], reduce: (_, e) => e.payload,
};
const notes = app({ products: [product("notes", [note])] }), told = { source: "notes", signers: [{ actor: "ada", as: "act", publicKey: ada.publicKey }] } as const;
const write = (text: string, n = "1") => sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "notes", events: [{ node: nodeId(id, n), event: "write", set: { text } }] });
const inFolder = async (body: (dir: string) => Promise<void>) => { const dir = await mkdtemp(join(tmpdir(), "one-way-in-")); try { await body(dir); } finally { await rm(dir, { recursive: true }); } };

test("a payload that does not open is refused as not what was signed, whatever it holds", () => Effect.runPromise(Effect.scoped(Effect.gen(function* () {
  const m = yield* start(notes, memory(told));
  for (const payload of ["not json", "null", "{}", '{"digests":[1],"parts":[2]}']) {
    const e = yield* m.act({ ...(yield* write("hello")), payload }).pipe(Effect.flip);
    assert.deepEqual(e._tag === "Unsigned" && e.why, "the payload is not what was signed", payload);
  }
}))));

test("a model in a folder goes on where the one before it stopped, and still answers for the receipts that one gave", () => inFolder(async (home) => {
  const host = folder({ ...told, dir: join(home, "model"), keys: join(home, "keys") });
  const once = <A, E>(body: (m: kernel.Running) => Effect.Effect<A, E>) => Effect.runPromise(Effect.scoped(Effect.flatMap(start(notes, host), body)));
  const envelope = await Effect.runPromise(write("hello")), answer = await once((m) => m.act(envelope));
  const { now, key } = await once((m) => Effect.map(m.look(), (v) => ({ now: v, key: m.receiptKey })));
  assert.deepEqual([now.seq, now.node("note/1")?.data, provesKept(envelope, answer, key)], [1, { text: "hello" }, true]);
}));

test("two first starts over one new folder sign with one key", () => inFolder(async (home) => {
  const host = folder({ ...told, dir: join(home, "model"), keys: join(home, "keys") });
  const keys = await Promise.all(Array.from({ length: 8 }, () => Effect.runPromise(Effect.scoped(Effect.map(start(notes, host), (m) => m.receiptKey.export({ type: "spki", format: "pem" }))))));
  assert.equal(new Set(keys).size, 1);
}));

test("the keys may not be in the folder that is copied", () => inFolder(async (home) => {
  for (const keys of [home, join(home, "keys"), join(home, "a/../keys"), `${home}/`]) {
    const e = await Effect.runPromise(Effect.scoped(start(notes, folder({ ...told, dir: home, keys }))).pipe(Effect.flip));
    assert.equal(e._tag === "Refused" && e.rule, "keys-apart", keys);
  }
  assert.deepEqual(await readdir(home), []);
}));

test("once it is stopped, nothing is read and nothing lands, and another over the same folder is not disturbed", () => inFolder(async (home) => {
  await Effect.runPromise(Effect.scoped(Effect.gen(function* () {
    const host = folder({ ...told, dir: join(home, "model"), keys: join(home, "keys") }), scope = yield* Scope.make();
    const first = yield* start(notes, host).pipe(Scope.provide(scope)), second = yield* start(notes, host);
    yield* first.act(yield* write("one"));
    yield* Scope.close(scope, Exit.void);
    const late = yield* write("two", "2");
    assert.deepEqual([(yield* first.act(late).pipe(Effect.flip))._tag, (yield* first.look().pipe(Effect.flip))._tag, (yield* second.look()).seq], ["Stopped", "Stopped", 1]);
    assert.equal((yield* second.act(late)).seq, 2);
  })));
}));

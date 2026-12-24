// A model in this process, as an application reaches it: only through the kernel's one way in.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import * as kernel from "./index.ts";

const { act, filesKeyring, filesTimeline, localModel, look, nodeId, sign } = kernel;
const ada = generateKeyPairSync("ed25519"), id = "note" as kernel.KindId;
const note: kernel.NodeKind<"absent" | "written", { readonly text?: string }, { write: { readonly text: string } }> = {
  id, source: "events", effects: kernel.none("no-outside-world"), visibility: kernel.none("public-to-box"), states: { absent: { stage: "absent" }, written: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { write: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person writes a note", parse: (raw) => ({ ok: true, value: raw as { text: string } }) } },
  moves: [{ from: "absent", on: "write", to: "written" }], reduce: (_, e) => e.payload,
};
const write = (text: string) => sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "notes", events: [{ node: nodeId(id, "1"), event: "write", set: { text } }] });
const inFolder = (dir: string) => ({ timeline: filesTimeline(join(dir, "lines")).pipe(Layer.provide(kernel.NodeFs)), keys: filesKeyring(join(dir, "keys")).pipe(Effect.provide(kernel.NodeFs)), engine: kernel.filesEngine(join(dir, "work")).pipe(Layer.provide(kernel.NodeFs)) });
const model = (kept: ReturnType<typeof inFolder> | { readonly timeline?: never; readonly keys?: never; readonly engine?: never } = {}) => localModel({
  source: "notes", products: [{ product: "notes", words: [], kinds: [note as unknown as kernel.AnyKind] }],
  signers: [{ actor: "ada", as: "act", publicKey: ada.publicKey }], ...kept,
});

test("a payload that does not open is refused as not what was signed, whatever it holds", () => Effect.runPromise(Effect.gen(function* () {
  for (const payload of ["not json", "null", "{}", '{"digests":[1],"parts":[2]}']) {
    const e = yield* act({ ...(yield* write("hello")), payload }).pipe(Effect.flip);
    assert.deepEqual(e._tag === "Unsigned" && e.why, "the payload is not what was signed", payload);
  }
}).pipe(Effect.provide(model()))));

test("a model whose lines are in a folder goes on where the one before it stopped", async () => {
  const dir = await mkdtemp(join(tmpdir(), "local-"));
  const once = <A, E>(body: Effect.Effect<A, E, Layer.Success<ReturnType<typeof model>>>) => Effect.runPromise(body.pipe(Effect.provide(model(inFolder(dir)))));
  try {
    await once(Effect.gen(function* () { yield* act(yield* write("hello")); }));
    const now = await once(look());
    assert.deepEqual([now.seq, now.node("note/1")?.data], [1, { text: "hello" }]);
  } finally { await rm(dir, { recursive: true }); }
});

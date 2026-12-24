// What a receipt is worth to whoever holds it: their own act, its outcome and its place, under the model's key.
import assert from "node:assert/strict";
import { createPublicKey, generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Effect } from "effect";
import * as kernel from "./index.ts";

const { act, localModel, memoryTimeline, provesKept, receiptKey, sign } = kernel;
const ada = generateKeyPairSync("ed25519");
const note: kernel.NodeKind<"absent" | "written", object, { write: object }> = {
  id: "note" as kernel.KindId, source: "events", effects: kernel.none("no-outside-world"), visibility: kernel.none("public-to-box"), states: { absent: { stage: "absent" }, written: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { write: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person writes a note", parse: (raw) => ({ ok: true, value: raw as object }) } },
  moves: [{ from: "absent", on: "write", to: "written" }], reduce: (_, e) => e.payload,
};
const model = (more: Partial<kernel.LocalModel<never>> = {}) => localModel({
  source: "notes", products: [{ product: "notes", words: [], kinds: [note as unknown as kernel.AnyKind] }], timeline: memoryTimeline(),
  signers: [{ actor: "ada", as: "act", publicKey: ada.publicKey }, { actor: "ada", as: "draft", publicKey: ada.publicKey }], ...more,
});
const write = (n: number, as: "act" | "draft" = "act") => sign({ actor: "ada", as, key: ada.privateKey }, { source: "notes", events: [{ node: `note/${n}`, event: "write", set: { n } }] });

test("whoever sent an act checks its receipt with the model's key alone, at every length of the timeline", () => Effect.runPromise(Effect.gen(function* () {
  const key = yield* receiptKey, other = generateKeyPairSync("ed25519").publicKey;
  for (let n = 1; n <= 9; n++) {
    const sent = yield* write(n, n % 3 ? "act" : "draft"), answer = yield* act(sent);
    assert.ok(provesKept(sent, answer, key), `line ${n}`);
    assert.ok(!provesKept(sent, answer, other));
  }
}).pipe(Effect.provide(model()))));

test("a receipt for one act proves no other act, outcome or place", () => Effect.runPromise(Effect.gen(function* () {
  const key = yield* receiptKey, first = yield* write(1), second = yield* write(2), one = yield* act(first), two = yield* act(second), draft = yield* act(yield* write(3, "draft"));
  const lies: Record<string, readonly [kernel.Envelope, kernel.Answer]> = {
    "another line's receipt for this act": [second, one],
    "the same receipt over other words": [{ ...first, payload: second.payload }, one],
    "another outcome": [first, { ...one, outcome: draft.outcome }],
    "another outcome, in the receipt too": [first, { ...one, outcome: draft.outcome, receipt: { ...one.receipt, beside: { ...one.receipt.beside, outcome: draft.outcome } } }],
    "another place": [first, { ...one, seq: 2 }],
    "this act beside a checkpoint of another line": [first, { ...one, receipt: { ...one.receipt, signed: two.receipt.signed, proof: two.receipt.proof } }],
  };
  for (const [what, [envelope, answer]] of Object.entries(lies)) assert.ok(!provesKept(envelope, answer, key), what);
}).pipe(Effect.provide(model()))));

test("a receipt from before a restart holds after it, under the key the operator kept", async () => {
  const { privateKey } = generateKeyPairSync("ed25519"), sent = await Effect.runPromise(write(1));
  const answer = await Effect.runPromise(act(sent).pipe(Effect.provide(model({ receipts: privateKey }))));
  const key = await Effect.runPromise(receiptKey.pipe(Effect.provide(model({ receipts: privateKey }))));
  assert.ok(provesKept(sent, answer, key));
  assert.ok(key.equals(createPublicKey(privateKey)));
});

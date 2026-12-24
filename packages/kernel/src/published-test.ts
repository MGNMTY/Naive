// The published envelope against the door itself: what a client in another language is told is what the door does.
import assert from "node:assert/strict";
import { createHash, createPublicKey, verify } from "node:crypto";
import { test } from "node:test";
import { Effect, Schema, SchemaRepresentation } from "effect";
import * as kernel from "./index.ts";
import { envelopeSchema, published, vectors } from "./client/published.ts";
import { Files } from "./ports/fs.ts";

const { act, localModel } = kernel;
const { publicKey, vectors: all } = vectors();
const ada = createPublicKey({ key: Buffer.from(`302a300506032b6570032100${publicKey}`, "hex"), format: "der", type: "spki" });
const note: kernel.NodeKind<"absent" | "written", object, { write: object }> = {
  id: "note" as kernel.KindId, source: "events", effects: kernel.none("no-outside-world"), visibility: kernel.none("public-to-box"), states: { absent: { stage: "absent" }, written: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { write: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person writes a note", parse: (raw) => ({ ok: true, value: raw as object }) } },
  moves: [{ from: "absent", on: "write", to: "written" }], reduce: (_, e) => e.payload,
};
const model = () => localModel({ source: "notes", products: [{ product: "notes", words: [], kinds: [note as unknown as kernel.AnyKind] }], signers: [{ actor: "ada", as: "act", publicKey: ada }, { actor: "ada", as: "draft", publicKey: ada }] });
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");

test("the published files are what the code writes today", () => Effect.runPromise(Effect.gen(function* () {
  const files = yield* Files;
  for (const [path, text] of published()) assert.equal(yield* files.readText(path), text, path);
}).pipe(Effect.provide(kernel.NodeFs))));

test("a client makes each envelope from its act alone, one step at a time", () => {
  for (const v of all) {
    assert.deepEqual(v.digests, v.texts.map((text, i) => sha(JSON.stringify([v.salts[i], text]))), v.name);
    assert.equal(v.envelope.payloadDigest, sha(JSON.stringify(v.digests)), v.name);
    assert.ok(verify(null, Buffer.from(v.signed), ada, Buffer.from(v.envelope.signature, "base64")), v.name);
    const { signature: _s, payload: _p, ...rest } = v.envelope;
    assert.deepEqual(JSON.parse(v.signed), rest, v.name);
    for (const text of [v.signed, ...v.texts]) assert.doesNotMatch(text, /": |, "/, v.name);
  }
});

test("the door takes the published envelopes as signed", async () => {
  for (const v of all.filter((x) => x.envelope.events[0]?.event === "write" && x.envelope.accepts === null)) {
    const { outcome } = await Effect.runPromise(act(v.envelope).pipe(Effect.provide(model())));
    assert.equal(outcome._tag, v.envelope.entryclass === "draft" ? "held" : "moved", v.name);
  }
});

test("the published schema and the door refuse the same envelopes", async () => {
  const { $schema: _d, title: _t, description: _w, ...schema } = envelopeSchema();
  const read = Schema.decodeUnknownExit(SchemaRepresentation.fromJsonSchemaDocument({ dialect: "draft-2020-12", schema: schema as never, definitions: {} }, { patterns: "apply" }) as Schema.Codec<unknown>, { onExcessProperty: "error" });
  const reads = (x: unknown): boolean => read(x)._tag === "Success";
  for (const v of all) assert.ok(reads(v.envelope), v.name);
  const good = all[0]!.envelope, { actor: _a, ...nobody } = good;
  const wrong: Record<string, unknown> = {
    "a field nobody has": { ...good, note: "x" }, "no actor": nobody, "an instant of another zone": { ...good, time: "2026-01-31T10:30:00.000+01:00" },
    "a class of entry nobody has": { ...good, entryclass: "order" }, "a version that is text": { ...good, events: good.events.map((e) => ({ ...e, seen: "0" })) },
  };
  for (const [name, e] of Object.entries(wrong)) {
    assert.ok(!reads(e), `the schema takes ${name}`);
    const refused = await Effect.runPromise(act(e as kernel.Envelope).pipe(Effect.flip, Effect.provide(model())));
    assert.match(refused._tag === "Unsigned" ? refused.why : refused._tag, /it is not an envelope/, name);
  }
});

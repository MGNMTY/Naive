// What the kernel publishes for a client in another language: the envelope as a JSON Schema, and signed envelopes to
// make again, byte for byte. Both are written from the code the door runs, so they cannot say anything else.
//
//   node packages/kernel/src/client/published.ts

import { createPrivateKey, createPublicKey } from "node:crypto";
import { Console, Effect, Schema } from "effect";
import { Files } from "../ports/fs.ts";
import { runMain } from "../ports/run.ts";
import { Envelope, signedBytes } from "../ports/timeline.ts";
import { envelopeOf, type Act } from "./sign.ts";

type Json = { readonly [k: string]: unknown };
/** The door refuses a field an envelope does not have, and a schema generated from the type alone would allow one. */
const closed = (x: unknown): unknown => (Array.isArray(x) ? x.map(closed)
  : x !== null && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "additionalProperties" && (x as Json)["properties"] ? false : closed(v)])) : x);

export const envelopeSchema = (): Json => ({
  $schema: "https://json-schema.org/draft/2020-12/schema", title: "Envelope",
  description: "What a client signs and sends to the door of an executable model. `signature` is Ed25519, in base64, over the envelope without `signature` and `payload`, written as JSON with sorted keys and no spaces, in UTF-8. envelope-vectors.json shows each step.",
  ...(closed(Schema.toJsonSchemaDocument(Envelope).schema) as Json),
});

/** The secret key of RFC 8032's first test, so nobody mistakes it for one that opens anything. */
const SEED = "9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60";
const key = createPrivateKey({ key: Buffer.from(`302e020100300506032b657004220420${SEED}`, "hex"), format: "der", type: "pkcs8" });

const TIME = "2026-01-31T09:30:00.000Z";
const ACTS: readonly { readonly name: string; readonly as: Envelope["entryclass"]; readonly act: Act }[] = [
  { name: "one event on a node nobody wrote yet", as: "act", act: { source: "notes", events: [{ node: "note/1", event: "write", set: { text: "hello" } }] } },
  { name: "text other languages escape differently", as: "act", act: { source: "notes", events: [{ node: "note/é", event: "write", set: { text: "a \"quote\" \\ </b> & é 😀 \u2028 \u007f \u0001 \n", "ключ": null } }] } },
  { name: "numbers other languages print differently", as: "act", act: { source: "notes", events: [{ node: "note/1", event: "write", set: { whole: 1, tenth: 0.1, small: 1e-7, big: 1e21, long: 123456789012345680000, below: -0.5 } }] } },
  { name: "two events, on versions the signer read, with a field taken away", as: "act", act: { source: "notes", events: [{ node: "note/1", event: "revise", seen: 3, set: { text: "again" }, removed: ["draft"] }, { node: "note/2", event: "close", seen: 7 }] } },
  { name: "a guard a person passes, with their reason", as: "act", act: { source: "notes", events: [{ node: "note/1", event: "close", seen: 3, override: { guard: "has-text", reason: "it is a drawing" } }] } },
  { name: "an agent's draft", as: "draft", act: { source: "notes", events: [{ node: "note/1", event: "write", set: { text: "a guess" } }], traceparent: "00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01" } },
  { name: "a person accepts the draft on line 4", as: "act", act: { source: "notes", accepts: 4, events: [{ node: "note/1", event: "write", set: { text: "a guess" } }] } },
  { name: "a person declines the draft on line 4", as: "act", act: { source: "notes", declines: 4 } },
];

/** Each act beside every step from it to its signature, so a client that differs sees which step differs. */
export const vectors = () => ({
  about: "Sign each `act` with the seed, id, time and salts given, and every other field comes out as it is here. The seed is RFC 8032's first test key.",
  seed: SEED, publicKey: createPublicKey(key).export({ type: "spki", format: "der" }).subarray(-32).toString("hex"),
  vectors: ACTS.map(({ name, as, act }, i) => {
    const salts = ("events" in act ? act.events : []).map((_, k) => `salt-${i + 1}-${k + 1}`), left = [...salts];
    const envelope = envelopeOf({ actor: "ada", as, key }, act, `act-${i + 1}`, TIME, () => left.shift()!);
    const { digests, parts } = JSON.parse(envelope.payload) as { readonly digests: readonly string[]; readonly parts: readonly { readonly text: string }[] };
    return { name, act: { actor: "ada", as, id: envelope.id, time: TIME, ...act }, salts, texts: parts.map((p) => p.text), digests, signed: signedBytes(envelope), envelope };
  }),
});

const HOME = new URL("../../published/", import.meta.url).pathname;
export const published = (): readonly (readonly [string, string])[] =>
  ([["envelope.schema.json", envelopeSchema()], ["envelope-vectors.json", vectors()]] as const).map(([name, value]) => [`${HOME}${name}`, `${JSON.stringify(value, null, 2)}\n`]);

if (import.meta.url === `file://${process.argv[1]}`) {
  runMain(Effect.gen(function* () {
    const files = yield* Files;
    for (const [path, text] of published()) yield* files.writeText(path, text);
    yield* Console.log(`wrote ${HOME}`);
  }));
}

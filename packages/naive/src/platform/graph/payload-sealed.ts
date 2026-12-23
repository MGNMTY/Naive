/**
 * A line's payload as the timeline stores it (design for the kernel): each part encrypted on its own under its key,
 * and the parts' digests in the open beside them. It opens to the parts of payload-parts.ts, which prove themselves.
 */
import { Data, Effect, Option, Schema } from "effect";
import { Cipher, type Envelope } from "../../core/effect/timeline-host.ts";
import { openParts, type Part, partDigest, payloadDigest } from "./payload-parts.ts";

/** `key` names the person a part is about, or the business when it is about nobody. It stays in the open, so a reader knows whose part it cannot open. */
const Sealed = Schema.Struct({ digests: Schema.Array(Schema.String), parts: Schema.Array(Schema.Struct({ key: Schema.String, sealed: Schema.String })) });
export type Sealed = typeof Sealed.Type;
/** Text as JSON, or undefined when it is none. */
const json = (text: string): unknown => { try { return JSON.parse(text); } catch { return undefined; } };
const isPart = Schema.is(Schema.Tuple([Schema.String, Schema.String]));
const isChange = Schema.is(Schema.NullOr(Schema.Struct({ set: Schema.Record(Schema.String, Schema.Unknown), removed: Schema.Array(Schema.String) })));

/** A payload, or a part of one, is not what was signed or holds no change. Its key answered, so asking again changes nothing. */
export class PayloadDamaged extends Data.TaggedError("PayloadDamaged")<{ readonly why: string }> {}

const readPayload = Schema.decodeUnknownOption(Schema.fromJsonString(Sealed));

/** One part per event, in the events' order: the two fields of an envelope that hold them. */
export const sealPayload = Effect.fnUntraced(function* (parts: readonly (Part & { readonly key: string })[]) {
  const cipher = yield* Cipher, digests = parts.map(partDigest);
  const sealed = yield* Effect.forEach(parts, ({ key, salt, text }) =>
    Effect.map(cipher.seal(key, Buffer.from(JSON.stringify([salt, text])), 0), (bytes) => ({ key, sealed: Buffer.from(bytes).toString("base64") })));
  return { payload: JSON.stringify({ digests, parts: sealed } satisfies Sealed), payloadDigest: payloadDigest(digests) };
});

/** The payload with its parts still encrypted, which says whose each part is. No part of it is proved yet. Pure. */
export const readSealed = ({ events, payload }: Envelope): Sealed | PayloadDamaged =>
  Option.getOrElse(Option.filter(readPayload(payload), (s) => s.parts.length === events.length), () => new PayloadDamaged({ why: "its payload is not one part for each event" }));

/** What one event changed, once its part is proved to be the one that was signed. */
export const openPart = Effect.fnUntraced(function* (signed: string, { digests, parts }: Sealed, event: number) {
  const cipher = yield* Cipher, part = parts[event];
  if (part === undefined) return yield* Effect.die(new Error(`a payload of ${parts.length} parts was asked for part ${event}`));
  const bytes = yield* cipher.open(part.key, Buffer.from(part.sealed, "base64"));
  const plain = bytes === null ? null : json(Buffer.from(bytes).toString("utf8"));
  if (!isPart(plain)) return yield* new PayloadDamaged({ why: "a part was not encrypted under its key" });
  const [salt, text] = plain;
  // Read here first, because the kernel's own reading of a part throws on text that is no JSON.
  if (!isChange(json(text))) return yield* new PayloadDamaged({ why: "a part holds no change" });
  const opened = openParts(signed, digests, parts.map((_, i) => (i === event ? { salt, text } : null)));
  return opened._tag === "Opened" ? opened.changes[event] ?? null : yield* new PayloadDamaged({ why: "a part is not the one that was signed" });
});

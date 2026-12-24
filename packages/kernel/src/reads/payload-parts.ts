/**
 * What a line's payload holds. One part per event, in the events' order, each sealed on its own under the key of the
 * person it is about, so erasing one person leaves the others' parts readable. A signer sends every part as it is, and
 * the door seals it.
 *
 * A part holds what its event changed, never the whole content: a correction stated for an earlier date would
 * otherwise bring in facts recorded after that date. Content is folded from the changes, and a checkpoint caches it.
 *
 * Each part has its own salt and digest, and the signed digest covers the list of part digests. The digests stay in
 * the open beside the encrypted parts, so a part still readable is still proved after another's key is deleted.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes, type KeyObject } from "node:crypto";
import { Option, Schema } from "effect";
import { linesAsOf, type TimedLine } from "./valid-time.ts";

/** The fields an event set, and the ones it removed. Null when the event changes no content. */
export const Change = Schema.Struct({ set: Schema.Record(Schema.String, Schema.Unknown), removed: Schema.Array(Schema.String) });
export type Change = typeof Change.Type;
const changeIn = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.NullOr(Change)));
/** `text` is the change as JSON, kept as signed, so no second serialization can differ. */
export const Part = Schema.Struct({ salt: Schema.String, text: Schema.String });
export type Part = typeof Part.Type;
/** A part as a line keeps it: `of` is the person it is about, and `sealed` is the part under their key. With `of` null nobody could say whom, and no key opens it. */
export const Sealed = Schema.Struct({ of: Schema.NullOr(Schema.String), sealed: Schema.String });
/** A payload as a signer sends it, and as a line keeps it. */
export const Sent = Schema.Struct({ digests: Schema.Array(Schema.String), parts: Schema.Array(Part) });
export const Kept = Schema.Struct({ digests: Schema.Array(Schema.String), parts: Schema.Array(Schema.Union([Part, Sealed])) });
/** Reads a payload. One that is neither is not what anybody signed, so it reads as no part at all. Pure. */
const reads = <P>(schema: Schema.Codec<{ readonly digests: readonly string[]; readonly parts: readonly P[] }>) => {
  const read = Schema.decodeUnknownOption(Schema.fromJsonString(schema));
  return (payload: string) => Option.getOrElse(read(payload), () => ({ digests: [], parts: [] }));
};
export const sentParts = reads(Sent), keptParts = reads(Kept);

const CIPHER = "aes-256-gcm", NONCE = 12, TAG = 16;
/** A nonce of its own each time, then the tag, then the part. */
export const sealPart = ({ salt, text }: Part, key: KeyObject): string => {
  const nonce = randomBytes(NONCE), cipher = createCipheriv(CIPHER, key, nonce), body = Buffer.concat([cipher.update(JSON.stringify([salt, text])), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), body]).toString("base64");
};
/** Throws under any key but the one it was sealed with. */
export const unsealPart = (sealed: string, key: KeyObject): Part => {
  const all = Buffer.from(sealed, "base64"), cipher = createDecipheriv(CIPHER, key, all.subarray(0, NONCE)).setAuthTag(all.subarray(NONCE, NONCE + TAG));
  const [salt, text] = JSON.parse(Buffer.concat([cipher.update(all.subarray(NONCE + TAG)), cipher.final()]).toString()) as [string, string];
  return { salt, text };
};

const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
export const partDigest = (p: Part): string => sha(JSON.stringify([p.salt, p.text]));
/** The envelope's `payloadDigest`. */
export const payloadDigest = (partDigests: readonly string[]): string => sha(JSON.stringify(partDigests));

/** The changes a payload opens to, null where a key is gone, or the index of the first part that is not what was signed, or that was signed and is no change. Pure. */
export const openParts = (signed: string, digests: readonly string[], parts: readonly (Part | null)[]):
  { readonly _tag: "Opened"; readonly changes: readonly (Change | null)[]; readonly erased: readonly number[] } | { readonly _tag: "NotSigned"; readonly part: number | null } | { readonly _tag: "NotAChange"; readonly part: number } => {
  if (payloadDigest(digests) !== signed || digests.length !== parts.length) return { _tag: "NotSigned", part: null };
  const bad = parts.findIndex((p, i) => p !== null && partDigest(p) !== digests[i]);
  if (bad !== -1) return { _tag: "NotSigned", part: bad };
  const changes = parts.map((p) => (p ? Option.getOrUndefined(changeIn(p.text)) : null)), unsaid = changes.indexOf(undefined);
  if (unsaid !== -1) return { _tag: "NotAChange", part: unsaid };
  return { _tag: "Opened", changes: changes.map((c) => c ?? null), erased: parts.flatMap((p, i) => (p ? [] : [i])) };
};

/** One node's content after its changes, in record order. A field a change both takes away and sets is set, as the machine reads it. Pure. */
export const contentOf = (changes: readonly (Change | null)[]): Readonly<Record<string, unknown>> => {
  let out: Record<string, unknown> = {};
  for (const c of changes) if (c) out = { ...Object.fromEntries(Object.entries(out).filter(([k]) => !c.removed.includes(k))), ...c.set };
  return out;
};
/** One node's content as of a valid time. Pure. */
export const contentAsOf = (lines: readonly (TimedLine & { readonly change: Change | null })[], valid: string): Readonly<Record<string, unknown>> =>
  contentOf(linesAsOf(lines, valid).map((l) => l.change));

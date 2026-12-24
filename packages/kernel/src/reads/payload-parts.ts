/**
 * What a line's payload holds (design for the kernel). One part per event, in the events' order, each encrypted on
 * its own under the key of the person it is about, so erasing one person leaves the others' parts readable.
 *
 * A part holds what its event changed, never the whole content: a correction stated for an earlier date would
 * otherwise bring in facts recorded after that date. Content is folded from the changes, and a checkpoint caches it.
 *
 * Each part has its own salt and digest, and the signed digest covers the list of part digests. The digests stay in
 * the open beside the encrypted parts, so a part still readable is still proved after another's key is deleted.
 */
import { hash } from "node:crypto";
import { Option, Schema } from "effect";
import { linesAsOf, type TimedLine } from "./valid-time.ts";

/** The fields an event set, and the ones it removed. Null when the event changes no content. */
export const Change = Schema.Struct({ set: Schema.Record(Schema.String, Schema.Unknown), removed: Schema.Array(Schema.String) });
export type Change = typeof Change.Type;
const changeOf = Schema.decodeUnknownOption(Schema.NullOr(Change));
/** The change a part's text says. A start reads one for every line there is, so text that is plainly a change is not decoded field by field, and any other text is. */
const changeIn = (text: string): Option.Option<Change | null> => {
  let said: unknown;
  try { said = JSON.parse(text); } catch { return Option.none(); }
  return plain(said) ? Option.some({ set: said.set, removed: said.removed }) : changeOf(said);
};
const record = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const plain = (x: unknown): x is Change => record(x) && Object.keys(x).length === 2 && record(x["set"]) && Array.isArray(x["removed"]) && x["removed"].every((f) => typeof f === "string");
/** `text` is the change as JSON, kept as signed, so no second serialization can differ. */
export const Part = Schema.Struct({ salt: Schema.String, text: Schema.String });
export type Part = typeof Part.Type;

const sha = (s: string): string => hash("sha256", s, "hex");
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

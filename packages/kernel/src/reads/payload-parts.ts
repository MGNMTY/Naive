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
import { createHash } from "node:crypto";
import { linesAsOf, type TimedLine } from "./valid-time.ts";

/** The fields an event set, and the ones it removed. Null when the event changes no content. */
export interface Change { readonly set: Readonly<Record<string, unknown>>; readonly removed: readonly string[] }
/** `text` is the change as JSON, kept as signed, so no second serialization can differ. */
export interface Part { readonly salt: string; readonly text: string }

const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
export const partDigest = (p: Part): string => sha(JSON.stringify([p.salt, p.text]));
/** The envelope's `payloadDigest`. */
export const payloadDigest = (partDigests: readonly string[]): string => sha(JSON.stringify(partDigests));

/** The changes a payload opens to, null where a key is gone, or the index of the first part that is not what was signed. Pure. */
export const openParts = (signed: string, digests: readonly string[], parts: readonly (Part | null)[]):
  { readonly _tag: "Opened"; readonly changes: readonly (Change | null)[]; readonly erased: readonly number[] } | { readonly _tag: "NotSigned"; readonly part: number | null } => {
  if (payloadDigest(digests) !== signed || digests.length !== parts.length) return { _tag: "NotSigned", part: null };
  const bad = parts.findIndex((p, i) => p !== null && partDigest(p) !== digests[i]);
  if (bad !== -1) return { _tag: "NotSigned", part: bad };
  return { _tag: "Opened", changes: parts.map((p) => (p ? JSON.parse(p.text) as Change | null : null)), erased: parts.flatMap((p, i) => (p ? [] : [i])) };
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

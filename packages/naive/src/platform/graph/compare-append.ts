/**
 * Compare and append for the kernel's timeline, and what the envelope and the line carry. Design for the kernel,
 * not wired. Held to models/judge-at-head and models/seen-by-signer.
 *
 * Expected is the executable model's last sequence, not a sequence per node: harm can reach a read node through a
 * second node whose own sequence does not move, a new edge can add a node the judgment never saw, and a derived
 * node has no sequence at all (judge-at-head: twohops.cfg and newedge.cfg break a per-node rule). One writer per
 * executable model appends; when any line landed since the writer read, the door judges the event again itself.
 */

/** Refused with HeadMoved when any line landed since the writer read the model at `expected`. */
export const appendAt = (last: number, expected: number): { readonly _tag: "Appended"; readonly seq: number } | { readonly _tag: "HeadMoved"; readonly last: number } =>
  last === expected ? { _tag: "Appended", seq: last + 1 } : { _tag: "HeadMoved", last };

/** After HeadMoved: if the subject the person signed for moved since they saw it, the act goes back to them; if only
 * something else moved, the door judges the same signed act again (seen-by-signer: judgedagain.cfg breaks without this). */
export const afterHeadMoved = (seen: number, subjectNow: number): "judge-again" | "back-to-signer" =>
  seen === subjectNow ? "judge-again" : "back-to-signer";

/** What the signer signs. The table version, vocabulary hash, sequence and record time are stamped by the door and
 * covered by the receipt's signature, because a release can land between signing and judging. `seen` is the
 * sequence of the subject node the signer read. The payload is signed as a salted digest whose salt sits inside the
 * encrypted payload, so a line's signature still verifies after erasure deletes the payload's key. */
export const signedFields = ["id", "source", "events", "time", "entryclass", "actor", "seen", "payloadDigest", "traceparent"] as const;

/** One envelope may write several nodes of several kinds: each event names its node, its event and its kind. */
export interface EnvelopeEvent { readonly node: string; readonly event: string; readonly kind: string }

/** A line says what it did, so replay steps only moves. Each moved event records the guards that held, and replay
 * steps by those names, never by re-running a guard against data replay may not have (the Lean model steps the same way). */
export type Outcome =
  | { readonly _tag: "moved"; readonly guardsHeld: readonly (readonly string[])[] }
  | { readonly _tag: "held"; readonly draft: string }
  | { readonly _tag: "refused"; readonly rule: string };

export const stepsOnReplay = (o: Outcome): boolean => o._tag === "moved";

/** The same id is the same event only with the same signed bytes; the same id over other bytes is refused. This check
 * runs before the sequence check, so a retry of an act that landed is answered with its first line, not moved again. */
export const duplicateOf = (lineOf: (envelopeId: string) => { readonly seq: number; readonly signed: string } | null, envelopeId: string, signed: string): { readonly _tag: "New" } | { readonly _tag: "Same"; readonly seq: number } | { readonly _tag: "IdReused" } => {
  const first = lineOf(envelopeId);
  return first === null ? { _tag: "New" } : first.signed === signed ? { _tag: "Same", seq: first.seq } : { _tag: "IdReused" };
};

/** Record time never goes backwards: the door stamps the later of its clock and the last line's record time, because
 * replay fires timers by it. */
export const recordTime = (clock: string, lastLine: string | null): string => (lastLine !== null && lastLine > clock ? lastLine : clock);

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

/** For an act, every event's `seen` must equal its node's sequence now, checked on every append whatever the head
 * did: a draft amended before the door first reads the model would otherwise be approved unread. A mismatch is
 * refused with SubjectMoved and goes back to the person; HeadMoved then always means "judge again"
 * (seen-by-signer: judgedagain.cfg breaks without this). */
export const subjectMoved = (events: readonly { readonly node: string; readonly seen: number }[], seqOf: (node: string) => number): { readonly node: string; readonly seen: number; readonly now: number } | null => {
  for (const e of events) { const now = seqOf(e.node); if (now !== e.seen) return { node: e.node, seen: e.seen, now }; }
  return null;
};

/** What the signer signs. The table version, vocabulary hash, sequence and record time are stamped by the door and
 * covered by the receipt's signature, because a release can land between signing and judging. `seen` is the
 * sequence each event's node had when the signer read it (`seen` per event, inside `events`); an override's reason
 * is signed inside its event; `accepts` names the held line an accept answers. The payload is signed as a salted digest whose salt sits inside the
 * encrypted payload, so a line's signature still verifies after erasure deletes the payload's key. */
export const signedFields = ["id", "source", "events", "time", "entryclass", "actor", "accepts", "payloadDigest", "traceparent"] as const;

/** One envelope may write several nodes of several kinds: each event names its node, its event and its kind. */
export interface EnvelopeEvent {
  readonly node: string;
  readonly event: string;
  readonly kind: string;
  /** The node's sequence when the signer read it. */
  readonly seen: number;
  /** A person passing a failed guard, with the reason, signed. */
  readonly override?: { readonly guard: string; readonly reason: string };
}

/** A line says what it did, so replay steps only moves. Each moved event records the guards that held, and replay
 * steps by those names, never by re-running a guard against data replay may not have (the Lean model steps the same way). */
export interface MovedEvent { readonly guardsHeld: readonly string[]; readonly overridden: readonly { readonly guard: string; readonly reason: string }[] }
export type Outcome =
  | { readonly _tag: "moved"; readonly events: readonly MovedEvent[] }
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

/** The guard answers replay takes from a moved event: a held guard and an overridden one both allowed the row. Replay
 * then runs the row's reduce, raises and clears as the live step did; only the guards are read from the line. */
export const answersFrom = (e: MovedEvent) => (guard: string): boolean => e.guardsHeld.includes(guard) || e.overridden.some((o) => o.guard === guard);

/** Several events in one line are judged in order, each against the state the one before left, all or nothing. */
export const judgeAll = <S, E>(start: S, events: readonly E[], step: (s: S, e: E) => S | { readonly refused: string }): { readonly _tag: "Moved"; readonly end: S } | { readonly _tag: "Refused"; readonly at: number; readonly rule: string } => {
  let s = start;
  for (const [i, e] of events.entries()) {
    const r = step(s, e);
    if (typeof r === "object" && r !== null && "refused" in r) return { _tag: "Refused", at: i, rule: r.refused };
    s = r as S;
  }
  return { _tag: "Moved", end: s };
};

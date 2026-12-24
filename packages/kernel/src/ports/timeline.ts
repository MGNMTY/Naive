// The timeline port: one append-only history per executable model, in one order, behind one service every store fills.
// `planAppend` holds every rule of an append and is pure, so an adapter only runs it inside its own transaction over
// what it reads there, and no store can order the rules differently. Models: judge-at-head, seen-by-signer, kind, held-draft, replay-fix, restore.

import { createHash } from "node:crypto";
import { Context, Data, type Effect, Schema } from "effect";

/** A failed guard a person passed, and why. */
const Override = Schema.Struct({ guard: Schema.String, reason: Schema.String });
const NodeId = Schema.String, Sha = Schema.String;
/** Instants are compared as text, so each is written one way: UTC, to the millisecond. */
const Instant = Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u, { message: "an instant is written as 2026-01-31T09:30:00.000Z" }));

/** One event of an act: the node it moves, and that node's sequence when the signer read it.
 *  Only an act's is compared: a draft or an observation approves nothing. */
export const EnvelopeEvent = Schema.Struct({
  node: NodeId, kind: Schema.String, event: Schema.String, seen: Schema.Int,
  /** A person passing a failed guard, with the reason, signed. */
  override: Schema.NullOr(Override),
});

/** A line of a model's timeline. */
export const LineRef = Schema.Struct({ source: Schema.String, seq: Schema.Int });
export type LineRef = typeof LineRef.Type;
/** What proves the line at a checkpoint's end is on the timeline of whoever signed it. Whoever holds the line hashes it and compares. */
export const LineProof = Schema.Struct({
  signed: Schema.Struct({ checkpoint: Schema.Struct({ source: Schema.String, size: Schema.Int, root: Sha }), key: Schema.String, signature: Schema.String }),
  line: Sha, proof: Schema.Array(Sha),
});
/** What an envelope says beside its events when another model sends it. */
export const Message = Schema.Struct({
  /** The model it is for, so no other takes it as its own. */
  to: Schema.String,
  /** The sender's line it comes from, and the proof that the line is on the sender's timeline. */
  seq: Schema.Int, receipt: LineProof,
  /** The id of the sender's message before it to this model, and the lines of any model that caused it. */
  prev: Schema.NullOr(Schema.String), after: Schema.Array(LineRef),
});

/** What the signer signs. `signature` covers every other field but `payload`, which it covers by its salted digest. */
export const Envelope = Schema.Struct({
  id: Schema.String, source: Schema.String, events: Schema.Array(EnvelopeEvent), time: Instant,
  entryclass: Schema.Literals(["act", "draft", "observation"]), actor: Schema.String,
  /** The held line this act accepts, by its sequence. */
  accepts: Schema.NullOr(Schema.Int),
  /** The held line this envelope closes without a move: a person rejects it, or the agent that drafted it withdraws it. It carries no event. */
  declines: Schema.NullOr(Schema.Int),
  payloadDigest: Sha, payload: Schema.String, traceparent: Schema.NullOr(Schema.String), signature: Schema.String,
  /** There only on a message from another model, which is then `source` and `actor`. */
  message: Schema.optionalKey(Message),
});
export type Envelope = typeof Envelope.Type;

/** A timer an event started, and when it is due in epoch milliseconds. The door computes the date once, from the kind's rule as it was then. */
export const StartedTimer = Schema.Struct({ timer: Schema.String, due: Schema.Int });
export type StartedTimer = typeof StartedTimer.Type;
export const startTimer = (timer: string, rule: (at: number) => number, at: number): StartedTimer => ({ timer, due: rule(at) });

/** What one event did. Replay reads the guards that held or were overridden and the due dates here, and runs neither rule again. */
export const MovedEvent = Schema.Struct({ guardsHeld: Schema.Array(Schema.String), overridden: Schema.Array(Override), timers: Schema.Array(StartedTimer),
  /** The programs its kind starts, by the event that starts them: this one, or one a timer fires before the node's next line. Absent when none. */
  starts: Schema.optionalKey(Schema.Record(Schema.String, Schema.Array(Schema.String))),
  /** The class of decision an agent made this move under, which a person had given it. Absent when a person moved it, or anyone may. */
  right: Schema.optionalKey(Schema.String) });
export type MovedEvent = typeof MovedEvent.Type;
export const dueOnReplay = (moved: MovedEvent, timer: string): number | undefined => moved.timers.find((t) => t.timer === timer)?.due;

/** What the door's judgment left. Replay steps only a moved line, which has one entry per event. A held line's draft is its own envelope. */
export const Outcome = Schema.Union([
  Schema.TaggedStruct("moved", { events: Schema.Array(MovedEvent) }),
  Schema.TaggedStruct("held", {}),
  Schema.TaggedStruct("refused", { rule: Schema.String }),
]);
export type Outcome = typeof Outcome.Type;

/** What the door hands the port: the act, what the judgment left, and the versions it was judged under. */
export const Judged = Schema.Struct({
  envelope: Envelope, outcome: Outcome,
  /** The table version of each event's kind, in the order of the events. */
  tableVersions: Schema.Array(Sha), vocabulary: Sha,
  /** When the door judged it, which is the line's record time: replay fires the timers due by then, as the judgment did. */
  recordedAt: Instant,
});
export type Judged = typeof Judged.Type;

/** One line as it is stored. `hash` covers every other field, `prev` included, so the lines are one chain. */
export const Line = Schema.Struct({
  ...Judged.fields, seq: Schema.Int,
  /** The sequence each node this line moved now has. Empty on a held or refused line. */
  nodeSeqs: Schema.Record(NodeId, Schema.Int),
  prev: Schema.NullOr(Sha), hash: Sha,
});
export type Line = typeof Line.Type;

/** The last line's place, time and hash, or the empty timeline. */
export interface Head { readonly seq: number; readonly recordedAt: string | null; readonly hash: string | null }
export const EMPTY: Head = { seq: 0, recordedAt: null, hash: null };

/** A line landed since the writer read the model, so what it judged may be stale. The door judges again. */
export class HeadMoved extends Data.TaggedError("HeadMoved")<{ readonly expected: number; readonly last: number }> {}
/** A node this act moves has moved since its signer read it, so the act goes back to them. */
export class SubjectMoved extends Data.TaggedError("SubjectMoved")<{ readonly node: string; readonly seen: number; readonly now: number }> {}
/** The id is on the timeline over other signed bytes. */
export class IdReused extends Data.TaggedError("IdReused")<{ readonly id: string; readonly seq: number }> {}
/** The held line this act answers was answered already, or is not a held line. */
export class DraftAnswered extends Data.TaggedError("DraftAnswered")<{ readonly draft: number; readonly by: number | null }> {}
/** A stored line does not match its hash, or does not follow the one before it. */
export class ChainBroken extends Data.TaggedError("ChainBroken")<{ readonly seq: number }> {}
/** The store itself failed. */
export class StoreFailed extends Data.TaggedError("StoreFailed")<{ readonly op: string; readonly cause: unknown }> {}

const sorted = (x: unknown): unknown => Array.isArray(x) ? x.map(sorted)
  : x !== null && typeof x === "object" ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sorted(v)])) : x;
export const canonical = (x: unknown): string => JSON.stringify(sorted(x));

/** The bytes a signature covers. */
export const signedBytes = ({ signature: _s, payload: _p, ...signed }: Envelope): string => canonical(signed);
export const hashOf = ({ hash: _h, ...line }: Line): string => createHash("sha256").update(canonical(line)).digest("hex");

/** The held line an envelope answers, whichever way. */
export const answers = (e: Envelope): number | null => e.accepts ?? e.declines;
/** The first event of an act whose node has moved since its signer read it. */
export const movedSince = (e: Envelope, nodeSeq: (node: string) => number): SubjectMoved | null => {
  const stale = e.entryclass === "act" ? e.events.find((x) => x.seen !== nodeSeq(x.node)) : undefined;
  return stale ? new SubjectMoved({ node: stale.node, seen: stale.seen, now: nodeSeq(stale.node) }) : null;
};

/** What an adapter reads inside its transaction. */
export interface Snapshot {
  readonly head: Head;
  readonly byId: (id: string) => Line | null;
  readonly at: (seq: number) => Line | null;
  /** The moved or refused line that answered a held one. */
  readonly answerTo: (draft: number) => Line | null;
  readonly nodeSeq: (node: string) => number;
}
export type Plan = { readonly _tag: "Write"; readonly line: Line } | { readonly _tag: "Already"; readonly line: Line } | HeadMoved | SubjectMoved | IdReused | DraftAnswered;

/** The snapshot of a store that holds its lines in memory while it appends. Pure. */
export const snapshotOf = (lines: readonly Line[]): Snapshot => {
  const last = lines.at(-1);
  return {
    head: last ? { seq: last.seq, recordedAt: last.recordedAt, hash: last.hash } : EMPTY,
    byId: (id) => lines.find((l) => l.envelope.id === id) ?? null,
    at: (seq) => lines[seq - 1] ?? null,
    answerTo: (draft) => lines.find((l) => answers(l.envelope) === draft && l.outcome._tag !== "held") ?? null,
    nodeSeq: (node) => lines.findLast((l) => l.nodeSeqs[node] !== undefined)?.nodeSeqs[node] ?? 0,
  };
};

/** What an append does, in the order the rules hold: the same act again, what the signer read, the head, then the draft. Pure. */
export const planAppend = (now: Snapshot, judged: Judged, expected: number): Plan => {
  const { envelope, outcome } = judged, first = now.byId(envelope.id), draft = answers(envelope);
  if (first) return signedBytes(first.envelope) === signedBytes(envelope) ? { _tag: "Already", line: first } : new IdReused({ id: envelope.id, seq: first.seq });
  const moved = movedSince(envelope, now.nodeSeq);
  if (moved) return moved;
  if (now.head.seq !== expected) return new HeadMoved({ expected, last: now.head.seq });
  if (draft !== null) {
    const answer = now.answerTo(draft);
    if (answer || now.at(draft)?.outcome._tag !== "held") return new DraftAnswered({ draft, by: answer?.seq ?? null });
  }
  const nodeSeqs: Record<string, number> = {};
  if (outcome._tag === "moved") for (const e of envelope.events) nodeSeqs[e.node] = (nodeSeqs[e.node] ?? now.nodeSeq(e.node)) + 1;
  const line = { ...judged, seq: expected + 1, nodeSeqs, prev: now.head.hash, hash: "" };
  return { _tag: "Write", line: { ...line, hash: hashOf(line) } };
};

/** The first line that breaks the chain, given the hash before the first of them. Pure. */
export const brokenAt = (lines: readonly Line[], prev: string | null): number | null => {
  let before = prev;
  for (const l of lines) {
    if (l.prev !== before || hashOf(l) !== l.hash) return l.seq;
    before = l.hash;
  }
  return null;
};

/** Nothing about a line leaves, no receipt, message or read, until the line is shipped to storage outside the host. */
export const mayLeave = (seq: number, shippedThrough: number): boolean => seq <= shippedThrough;

/** The lines a restored host starts from: every shipped line from the first. A missing or changed line is refused,
 *  because the lines after it were judged against it. Pure. */
export const restoreFrom = (shipped: readonly Line[]): { readonly _tag: "Restored"; readonly lines: readonly Line[] } | { readonly _tag: "Gap"; readonly missing: number } | ChainBroken => {
  const lines = [...shipped].sort((a, b) => a.seq - b.seq);
  const at = lines.findIndex((l, i) => l.seq !== i + 1);
  if (at !== -1) return { _tag: "Gap", missing: at + 1 };
  const broken = brokenAt(lines, null);
  return broken === null ? { _tag: "Restored", lines } : new ChainBroken({ seq: broken });
};

export interface TimelineShape {
  /** Lands the line after `expected`, or answers the line the same act already has. */
  readonly append: (judged: Judged, expected: number) => Effect.Effect<Line, HeadMoved | SubjectMoved | IdReused | DraftAnswered | ChainBroken | StoreFailed>;
  /** The lines after a sequence, in order, checked against the chain. */
  readonly read: (after: number) => Effect.Effect<readonly Line[], ChainBroken | StoreFailed>;
  /** Every line, for a judgment or a look: what this process checked before is not read again, and what landed since is, whoever wrote it. `read` checks the whole store. */
  readonly lines: Effect.Effect<readonly Line[], ChainBroken | StoreFailed>;
  readonly head: Effect.Effect<Head, ChainBroken | StoreFailed>;
  /** Returns once a line after this sequence has landed, whoever wrote it. */
  readonly past: (seq: number) => Effect.Effect<void, ChainBroken | StoreFailed>;
}
export const Timeline = Context.Service<"kernel/Timeline", TimelineShape>("kernel/Timeline");

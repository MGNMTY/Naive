// The one way into an executable model. It proves who signed, judges what they ask against the model as it stands, and
// lands one line, judging again whenever another line landed first. Nothing about a line leaves before the line is
// kept outside the host.

import { createPublicKey, type KeyObject } from "node:crypto";
import { Clock, Context, Data, Effect, Schema } from "effect";
import type { Instant } from "../machine/machine.ts";
import { Refused } from "../ports/errors.ts";
import { receiptFor } from "../ports/timeline-proofs.ts";
import { answers, IdReused, movedSince, signedBytes, snapshotOf, SubjectMoved, Timeline, Envelope, type Judged, type Line, type Outcome, type StoreFailed } from "../ports/timeline.ts";
import { openParts, Part, type Change } from "../reads/index.ts";
import { unreadable, worldAt, type Model } from "../reads/index.ts";
import { KindRegistry } from "../registry/kind-registry.ts";
import { judge, notTheirs } from "./judge.ts";
import { limitRefusal, type Limits } from "./limits.ts";
import { notTheirMessage, Peers, TooEarly, waitsFor, type Answer } from "./message.ts";

/** The envelope's signature is not its actor's. */
export class Unsigned extends Data.TaggedError("Unsigned")<{ readonly actor: string; readonly why: string }> {}
/** The key was good and is not now. */
export class KeyInactive extends Data.TaggedError("KeyInactive")<{ readonly actor: string; readonly key: string }> {}

/** A line was judged under a table of its kind that this release does not have, so this release cannot say how the model stands. */
export class Unreadable extends Data.TaggedError("Unreadable")<{ readonly seq: number; readonly node: string; readonly kind: string }> {}

/** What a product fills: whether this actor signed these bytes with a key that is active now, as the class they claim. */
export const Authority = Context.Service<"kernel/Authority", { readonly proves: (e: Envelope) => Effect.Effect<void, Unsigned | KeyInactive> }>("kernel/Authority");

/** A payload opened with the keys the model still holds. A part whose key was deleted is null. */
export const Opened = Schema.Struct({ digests: Schema.Array(Schema.String), parts: Schema.Array(Schema.NullOr(Part)) });
export type Opened = typeof Opened.Type;
/** What a host fills: which model this is, its receipt key and limits, how a payload opens, and where lines are kept outside it. */
export interface HostShape {
  readonly source: string;
  readonly key: KeyObject;
  readonly limits: Limits;
  readonly open: (payload: string) => Effect.Effect<Opened, StoreFailed>;
  /** Returns once every line through this one is kept outside the host. */
  readonly ship: (through: number) => Effect.Effect<void, StoreFailed>;
}
export const Host = Context.Service<"kernel/Host", HostShape>("kernel/Host");

/** The public half of the key this model signs receipts with. A caller elsewhere gets it from the host once, and keeps it. */
export const receiptKey = Effect.map(Host, ({ key }) => createPublicKey(key));

const refuse = (rule: string, message: string, hint?: string) => new Refused({ rule, message, ...(hint === undefined ? {} : { hint }) });

/** What each event of an envelope changes, null where the key to its part was destroyed. */
export const openChanges = Effect.fnUntraced(function* (e: Envelope) {
  const { digests, parts } = yield* (yield* Host).open(e.payload), out = openParts(e.payloadDigest, digests, parts);
  if (out._tag === "NotSigned") return yield* new Unsigned({ actor: e.actor, why: "the payload is not what was signed" });
  if (out._tag === "NotAChange") return yield* new Unsigned({ actor: e.actor, why: `part ${out.part} of the payload is not a change: it says which fields are \`set\` and which are \`removed\`` });
  return out;
});
/** The model after these lines, opened with the keys the host still holds. */
export const modelAt = Effect.fnUntraced(function* (lines: readonly Line[], at: Instant) {
  const model = yield* KindRegistry, other = unreadable(lines, model.kinds);
  if (other) return yield* new Unreadable(other);
  const opened = new Map<number, readonly (Change | null)[]>();
  for (const l of lines) if (l.outcome._tag === "moved") opened.set(l.seq, (yield* openChanges(l.envelope)).changes);
  return worldAt(lines, (l) => opened.get(l.seq) ?? [], model, at);
});

/** A field an envelope does not have would land with the line, and no later read of the timeline could decode it. */
const whole = Schema.decodeUnknownEffect(Envelope, { onExcessProperty: "error" });
const isInstant = (time: string): boolean => { const at = new Date(time); return !Number.isNaN(at.getTime()) && at.toISOString() === time; };

export const admit = Effect.fn("kernel/admit")(function* (envelope: Envelope) {
  const timeline = yield* Timeline, host = yield* Host, authority = yield* Authority;
  yield* whole(envelope).pipe(Effect.mapError((e) => new Unsigned({ actor: String(envelope?.actor), why: `it is not an envelope: ${e.message}` })));
  const model = yield* KindRegistry;
  const answer = Effect.fnUntraced(function* (line: Line) {
    yield* host.ship(line.seq);
    const receipt = receiptFor(host.source, (yield* timeline.read(0)).slice(0, line.seq), host.key)!;
    yield* Effect.annotateCurrentSpan({ "kernel.outcome": line.outcome._tag, "kernel.seq": line.seq, ...(line.outcome._tag === "refused" ? { "kernel.rule": line.outcome.rule } : {}) });
    return { seq: line.seq, outcome: line.outcome, receipt } satisfies Answer;
  });

  yield* Effect.annotateCurrentSpan({ "kernel.node": envelope.events[0]?.node ?? null, "kernel.entryclass": envelope.entryclass });
  const already = snapshotOf(yield* timeline.read(0)).byId(envelope.id);
  // The very same signed act again is answered as it was, though its key was revoked since.
  if (already && already.envelope.signature === envelope.signature && signedBytes(already.envelope) === signedBytes(envelope)) return yield* answer(already);
  // Valid times are compared as text, so an instant written any other way would sort wrongly on every later read.
  if (!isInstant(envelope.time)) return yield* new Unsigned({ actor: envelope.actor, why: `its time is ${JSON.stringify(envelope.time)}, and an instant is written as 2026-01-31T09:30:00.000Z` });

  const now = new Date(yield* Clock.currentTimeMillis).toISOString() as Instant;
  const recent = (yield* timeline.read(0)).map((l) => ({ signer: l.envelope.actor, at: l.recordedAt as Instant }));
  const over = limitRefusal(host.limits, recent, { signer: envelope.actor, at: now, bytes: Buffer.byteLength(JSON.stringify(envelope)) });
  if (over) return yield* over._tag === "TooLarge" ? refuse("too-large", `${over.bytes} bytes is over the limit of ${over.max}`) : refuse("rate-limited", `${envelope.actor} has added ${over.inWindow} lines, the limit is ${over.max}`, `again after ${over.retryAfter}`);

  const foreign = envelope.source !== host.source || envelope.message !== undefined;
  if (foreign) {
    const why = notTheirMessage(envelope, host.source, yield* (yield* Peers).key(envelope.source));
    if (why !== null) return yield* new Unsigned({ actor: envelope.actor, why });
  } else yield* authority.proves(envelope);
  if (already) return yield* new IdReused({ id: envelope.id, seq: already.seq });
  const draft = answers(envelope), closes = envelope.declines !== null;
  if (closes !== (envelope.events.length === 0) || (closes && envelope.accepts !== null)) return yield* refuse("no-event", "an envelope carries events, or it declines a draft and carries none");
  if (draft !== null && envelope.entryclass !== (closes ? envelope.entryclass : "act")) return yield* refuse("authority", "only a person accepts a draft");
  if (closes && envelope.entryclass === "observation") return yield* refuse("authority", "a system answers no draft");

  const { changes, erased } = yield* openChanges(envelope);
  if (changes.length !== envelope.events.length || erased.length) return yield* new Unsigned({ actor: envelope.actor, why: "the payload does not hold one readable part for each event" });

  const once = Effect.gen(function* () {
    const lines = yield* timeline.read(0), snap = snapshotOf(lines);
    const moved = movedSince(envelope, snap.nodeSeq);
    if (moved) return yield* moved;
    const waits = foreign ? waitsFor(lines, envelope) : null;
    if (waits !== null) return yield* new TooEarly({ waits });
    // The time judged at is the time recorded, so replay fires the timers the judgment saw and no other.
    const clock = new Date(yield* Clock.currentTimeMillis).toISOString(), last = snap.head.recordedAt;
    const recordedAt = last !== null && last > clock ? last : clock;
    const land = (outcome: Outcome) => timeline.append({
      envelope, outcome, recordedAt, vocabulary: model.vocabulary.hash,
      tableVersions: envelope.events.map((e) => model.kinds.get(e.kind as never)?.machine ?? ""),
    } satisfies Judged, snap.head.seq);

    const world = yield* modelAt(lines, recordedAt as Instant), drafted = draft === null ? null : snap.at(draft);
    if (drafted?.outcome._tag === "held" && envelope.entryclass === "act") {
      const waits = notTheirs(drafted.envelope, (yield* openChanges(drafted.envelope)).changes, envelope, world, model);
      if (waits) return yield* refuse(waits.rule, waits.why);
    }
    if (closes) {
      if (envelope.entryclass === "draft" && snap.at(draft!)?.envelope.actor !== envelope.actor) return yield* refuse("authority", "only the agent that drafted it withdraws it");
      return yield* land({ _tag: "refused", rule: envelope.entryclass === "act" ? "rejected" : "withdrawn" });
    }
    const verdict = judge(envelope, changes, world, model);
    if (verdict._tag === "Line") {
      const { outcome } = verdict;
      // An agent that decides under a right decides on what it read, as a person does.
      const stale = outcome._tag === "moved" ? envelope.events.find((e, i) => outcome.events[i]?.right !== undefined && e.seen !== snap.nodeSeq(e.node)) : undefined;
      if (stale) return yield* new SubjectMoved({ node: stale.node, seen: stale.seen, now: snap.nodeSeq(stale.node) });
      return yield* land(outcome);
    }
    // A refusal is a line only where something waits on the answer: a draft, or another model's next message.
    if (draft !== null || foreign) return yield* land({ _tag: "refused", rule: verdict.refusal.rule });
    return yield* refuse(verdict.refusal.rule, verdict.refusal.why);
  });
  const landed: Effect.Effect<Line, Effect.Error<typeof once>, Effect.Services<typeof once>> = once.pipe(Effect.catchTag("HeadMoved", () => landed));
  return yield* answer(yield* landed);
}, Effect.tapError((e) => Effect.annotateCurrentSpan({ "kernel.outcome": "refused", "kernel.rule": e._tag === "Refused" ? e.rule : e._tag })));

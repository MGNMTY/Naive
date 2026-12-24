// The one way into an executable model. It proves who signed, judges what they ask against the model as it stands, and
// lands one line, judging again whenever another line landed first. Nothing about a line leaves before the line is
// kept outside the host.

import { createPublicKey, type KeyObject } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { Clock, Context, Data, Effect, Schema } from "effect";
import { SAME } from "../graph/index.ts";
import { parseNodeId, type Instant } from "../machine/machine.ts";
import { Refused } from "../ports/errors.ts";
import { newKey, type Keyring } from "../ports/keyring.ts";
import { receiptFor } from "../ports/timeline-proofs.ts";
import { answers, canonical, IdReused, movedSince, signedBytes, snapshotOf, SubjectMoved, Timeline, Envelope, type Judged, type Line, type Outcome, StoreFailed } from "../ports/timeline.ts";
import { ERASURE, erasedIn, fold, isPrefix, keptParts, linesToOpen, openParts, peopleOf, planFold, sealPart, sentParts, tombstonesIn, unreadable, unsealPart, worldAt, worldOf, type Change, type Folded, type Opens, type Part, type Read } from "../reads/index.ts";
import { KindRegistry } from "../registry/kind-registry.ts";
import { RUN } from "../runs/run-key.ts";
import { judge, notTheirs, type Verdict } from "./judge.ts";
import { limitRefusal, type Limits } from "./limits.ts";
import { notTheirMessage, NotNow, Peers, TooEarly, waitsFor, type Answer } from "./message.ts";
import { dropSaved, forget, heldBy, hold, markOf, writeWhenDue, type Saved } from "./saved.ts";

/** The envelope's signature is not its actor's. */
export class Unsigned extends Data.TaggedError("Unsigned")<{ readonly actor: string; readonly why: string }> {}
/** The key was good and is not now. */
export class KeyInactive extends Data.TaggedError("KeyInactive")<{ readonly actor: string; readonly key: string }> {}

/** A line was judged under a table of its kind that this release does not have, so this release cannot say how the model stands. */
export class Unreadable extends Data.TaggedError("Unreadable")<{ readonly seq: number; readonly node: string; readonly kind: string }> {}

/** What a product fills: whether this actor signed these bytes with a key that is active now, as the class they claim. */
export const Authority = Context.Service<"kernel/Authority", { readonly proves: (e: Envelope) => Effect.Effect<void, Unsigned | KeyInactive> }>("kernel/Authority");

/** What a host fills: which model this is, its receipt key and limits, the keys its people's words are sealed under, and where lines are kept outside it. */
export interface HostShape {
  readonly source: string;
  readonly key: KeyObject;
  readonly limits: Limits;
  readonly keys: Keyring;
  /** Returns once every line through this one is kept outside the host. */
  readonly ship: (through: number) => Effect.Effect<void, StoreFailed>;
  /** The last fold, kept. Left out, every act folds the whole timeline. */
  readonly saved?: Saved;
}
export const Host = Context.Service<"kernel/Host", HostShape>("kernel/Host");

/** What a host keeps beside the lines for whoever reads there. `rewrite` returns once every page is what the model says now. Left out, there are none. */
export const Pages = Context.Reference<{ readonly rewrite: Effect.Effect<void, StoreFailed> }>("kernel/Pages", { defaultValue: () => ({ rewrite: Effect.void }) });

/** The public half of the key this model signs receipts with. A caller elsewhere gets it from the host once, and keeps it. */
export const receiptKey = Effect.map(Host, ({ key }) => createPublicKey(key));

const refuse = (rule: string, message: string, hint?: string) => new Refused({ rule, message, ...(hint === undefined ? {} : { hint }) });

const NOT_SIGNED = "the payload is not what was signed";
/** What each event of an envelope changes, null where a part is not there to read. */
const changesIn = Effect.fnUntraced(function* (e: Envelope, digests: readonly string[], parts: readonly (Part | null)[]) {
  const out = openParts(e.payloadDigest, digests, parts);
  if (out._tag === "NotSigned") return yield* new Unsigned({ actor: e.actor, why: NOT_SIGNED });
  if (out._tag === "NotAChange") return yield* new Unsigned({ actor: e.actor, why: `part ${out.part} of the payload is not a change: it says which fields are \`set\` and which are \`removed\`` });
  return out;
});
/** One sentence for the act and for the read, because both are asked again. */
const keyless = (person: string) => new NotNow({ why: `what is said of ${person} is sealed under a key that cannot be read now` });
/**
 * Opens the envelopes lines keep, asking for each person's key once. The timeline says who was erased, and the keyring is
 * not asked for theirs: it may still give it for a while, and an older line is read the same way as the newest.
 */
export const opener = Effect.fnUntraced(function* () {
  const { keys } = yield* Host, held = new Map<string | null, KeyObject | "destroyed">([...erasedIn(yield* (yield* Timeline).lines), null].map((who) => [who, "destroyed"]));
  return Effect.fnUntraced(function* (e: Envelope) {
    const { digests, parts } = keptParts(e.payload), opened: (Part | null)[] = [];
    for (const p of parts) {
      if (!("sealed" in p)) { opened.push(p); continue; }
      const key = held.get(p.of) ?? (yield* keys.keyOf(p.of!));
      if (key === null) return yield* keyless(p.of!);
      held.set(p.of, key);
      // A key that is there and does not open the part is another one, so the host has lost the right one.
      opened.push(key === "destroyed" ? null : yield* Effect.try({ try: () => unsealPart(p.sealed, key), catch: (cause) => new StoreFailed({ op: "open a sealed part", cause }) }));
    }
    return yield* changesIn(e, digests, opened);
  });
});

/** What the whole check found: the nodes a kept fold had otherwise, or why the timeline cannot be read. */
export type Finding = { readonly _tag: "Differs"; readonly nodes: readonly string[] } | { readonly _tag: "Unread"; readonly why: Effect.Error<ReturnType<typeof checkSaved>> };
/**
 * Runs the whole check a while after a start and then once a day, for as long as the model runs. Nobody has to ask. A kept
 * fold that differs is let go, so the next act is right, and `found` tells whoever runs the host.
 */
export const keepChecked = Effect.fnUntraced(function* (found: (f: Finding) => Effect.Effect<void> = (f) => Effect.logError("the whole check of this model found something wrong", f)) {
  const { saved } = yield* Host;
  yield* Effect.sleep("1 minute");
  for (;;) {
    const f = yield* checkSaved().pipe(Effect.map((nodes): Finding => ({ _tag: "Differs", nodes })), Effect.catch((why) => Effect.succeed<Finding>({ _tag: "Unread", why })));
    if (f._tag === "Unread" || f.nodes.length) { if (saved) yield* forget(saved); yield* found(f); }
    yield* Effect.sleep("1 day");
  }
});

/** What these lines say, each opened once. */
const opening = Effect.fnUntraced(function* (lines: readonly Line[]) {
  const opened = new Map<number, ReturnType<Opens>>(), open = yield* opener();
  for (const l of lines) { const { changes, erased } = yield* open(l.envelope); opened.set(l.seq, changes.map((c, i) => (erased.includes(i) ? "erased" : c))); }
  return ((l) => opened.get(l.seq) ?? []) satisfies Opens;
});
const foldOn = Effect.fnUntraced(function* (held: Folded | null, lines: readonly Line[], at: Instant) {
  const model = yield* KindRegistry, other = unreadable(lines, model.kinds);
  if (other) return yield* new Unreadable(other);
  const plan = planFold(held, lines, model, at);
  return fold(plan, yield* opening(linesToOpen(plan)), model);
});
/** What is kept, under the mark of the whole timeline. Asked before the lines are opened: whoever is erased in between is in a fold nobody reads again. */
const kept = Effect.gen(function* () {
  const { saved } = yield* Host;
  if (!saved) return null;
  const mark = markOf(yield* (yield* Timeline).lines);
  return { saved, mark, folded: yield* heldBy(saved, mark) };
});
/** The model after these lines, from the last fold the host kept where it still holds. The lines start at the timeline's first. */
export const modelAt = Effect.fnUntraced(function* (lines: readonly Line[], at: Instant) {
  const held = yield* kept, folded = yield* foldOn(held?.folded ?? null, lines, at);
  if (held) yield* hold(held.saved, held.mark, folded, lines);
  return worldOf(folded, lines, yield* KindRegistry);
});
/**
 * The model as it stood after some of the lines, or as they say it stood `on` a time. It is folded from the first line:
 * what the host keeps holds later ones, and this one is not kept, because the next act needs the newest.
 */
export const modelThen = Effect.fnUntraced(function* (lines: readonly Line[], at: Instant, on?: Instant) {
  const model = yield* KindRegistry, other = unreadable(lines, model.kinds);
  if (other) return yield* new Unreadable(other);
  return worldAt(lines, yield* opening(lines.filter((l) => l.outcome._tag === "moved")), model, at, on);
});
/**
 * The whole check, for a host to run when it chooses and not on an act: every line read from the store again and checked
 * against the chain, then every node folded from its first line. It gives the nodes the kept fold has otherwise, which is
 * none unless something is wrong, and writes nothing.
 */
export const checkSaved = Effect.fn("kernel/check-saved")(function* () {
  const lines = yield* (yield* Timeline).read(0), at = new Date(yield* Clock.currentTimeMillis).toISOString() as Instant;
  const had = yield* foldOn((yield* kept)?.folded ?? null, lines, at), whole = yield* foldOn(null, lines, at);
  const same = ({ state, broken, fired, about, wordless }: NonNullable<ReturnType<Folded["nodes"]["get"]>>) => ({ state, broken, fired, about, wordless });
  return [...new Set([...whole.nodes.keys(), ...had.nodes.keys()])].filter((id) => {
    const a = whole.nodes.get(id), b = had.nodes.get(id);
    return !a || !b || !isDeepStrictEqual(same(a), same(b));
  });
});

/** The erasures this process has finished, by the line of each tombstone. */
const finished = new WeakMap<HostShape, Set<number>>();
/**
 * What the host owes for each tombstone of these lines, once the line is kept outside it: the person's key goes first,
 * which every copy of the lines hangs on, then the kept fold, then the pages. Each step is safe to do again, so a host
 * that stopped between any two does all of them when it starts. Sealed segments are left as they are: they hold her
 * words under that key and no other way, and rewriting one would break every proof of the lines in it.
 */
export const finishErasures = Effect.fnUntraced(function* (lines: readonly Line[]) {
  const host = yield* Host, done = finished.get(host) ?? new Set(), owed = tombstonesIn(lines).filter((l) => !done.has(l.seq));
  if (!owed.length) return;
  for (const person of erasedIn(owed)) yield* host.keys.destroy(person);
  if (host.saved) yield* dropSaved(host.saved, owed, yield* (yield* Timeline).lines);
  yield* (yield* Pages).rewrite;
  finished.set(host, new Set([...done, ...finished.get(host) ?? [], ...owed.map((l) => l.seq)]));
});

const SAYS_NOTHING = canonical({ set: {}, removed: [] } satisfies Change);
/** A person's word that drops work, and nothing else. It says nothing of anybody, so it lands for work about somebody erased too. */
const drops = (e: Envelope, parts: readonly Part[]): boolean => e.entryclass === "act" && e.events.every((x) => x.kind === RUN && x.event === "cancel" && x.override === null) && parts.every(saysNothing);
const saysNothing = (p: Part): boolean => canonical(JSON.parse(p.text)) === SAYS_NOTHING;
/**
 * An envelope as its line keeps it: every part that says something under the key of the person it is about. What is
 * about somebody erased, or about nobody can say whom, is sealed under a key that is kept nowhere. `erased` is a node
 * about the first, and `unnamed` one about the second.
 */
const sealed = Effect.fnUntraced(function* (e: Envelope, { digests, parts }: { readonly digests: readonly string[]; readonly parts: readonly Part[] }, people: ReturnType<typeof peopleOf>, had: ReadonlySet<string>, erased: ReadonlySet<string>) {
  const { keys } = yield* Host, out: object[] = [];
  let gone: string | null = null, unnamed: string | null = null;
  for (const [i, part] of parts.entries()) {
    const person = people[i], node = e.events[i]!.node, silent = saysNothing(part);
    // Whoever has a sealed part on the timeline has a key. A second one would leave the first part unread for ever, so none is made.
    const key = typeof person !== "string" ? null : erased.has(person) ? "destroyed" : had.has(person) ? (yield* keys.keyOf(person)) ?? (yield* keyless(person)) : silent ? null : yield* keys.make(person);
    if (key === "destroyed") gone ??= node;
    if (person === null || silent) { out.push(part); continue; }
    if (person === undefined) unnamed ??= node;
    out.push({ of: person ?? null, sealed: sealPart(part, key === null || key === "destroyed" ? newKey() : key) });
  }
  return { envelope: { ...e, payload: canonical({ digests, parts: out }) }, erased: gone, unnamed };
});

/**
 * Whom an erasure names that this timeline knows nothing of, or null. An id mistyped would read as done, while what is
 * kept of the person meant stays. Somebody who erases themselves has proved who they are, seen before or not.
 */
const unknownIn = (e: Envelope, had: ReadonlySet<string>, lines: readonly Line[]): string | null =>
  e.events.flatMap((x) => (x.kind === ERASURE ? [parseNodeId(x.node)!.key] : [])).find((who) => who !== e.actor && !had.has(who) && !lines.some((l) => l.envelope.actor === who)) ?? null;

/** A field an envelope does not have would land with the line, and no later read of the timeline could decode it. */
const whole = Schema.decodeUnknownEffect(Envelope, { onExcessProperty: "error" });
export const isInstant = (time: string): boolean => { const at = new Date(time); return !Number.isNaN(at.getTime()) && at.toISOString() === time; };

/** What only the lines say of two nodes an envelope joins: the work they started, and whether somebody they are about was erased. */
const fromLines = (envelope: Envelope, lines: readonly Line[], source: string, world: Read) =>
  (envelope.events.some((e) => e.kind === SAME && e.event === "join") ? { source, lines, erased: world.wordless } : undefined);

export const admit = Effect.fn("kernel/admit")(function* (envelope: Envelope) {
  const timeline = yield* Timeline, host = yield* Host, authority = yield* Authority;
  yield* whole(envelope).pipe(Effect.mapError((e) => new Unsigned({ actor: String(envelope?.actor), why: `it is not an envelope: ${e.message}` })));
  const model = yield* KindRegistry;
  const answer = Effect.fnUntraced(function* (line: Line) {
    yield* host.ship(line.seq);
    yield* finishErasures([line]);
    const upTo = (yield* timeline.lines).slice(0, line.seq), held = (yield* kept)?.folded;
    const receipt = receiptFor(host.source, upTo, host.key, held && isPrefix(held, upTo) ? held.tree : undefined)!;
    yield* Effect.annotateCurrentSpan({ "kernel.outcome": line.outcome._tag, "kernel.seq": line.seq, ...(line.outcome._tag === "refused" ? { "kernel.rule": line.outcome.rule } : {}) });
    return { seq: line.seq, outcome: line.outcome, receipt } satisfies Answer;
  });

  yield* Effect.annotateCurrentSpan({ "kernel.node": envelope.events[0]?.node ?? null, "kernel.entryclass": envelope.entryclass });
  const already = snapshotOf(yield* timeline.lines).byId(envelope.id);
  // The very same signed act again is answered as it was, though its key was revoked since.
  if (already && already.envelope.signature === envelope.signature && signedBytes(already.envelope) === signedBytes(envelope)) return yield* answer(already);
  // Valid times are compared as text, so an instant written any other way would sort wrongly on every later read.
  if (!isInstant(envelope.time)) return yield* new Unsigned({ actor: envelope.actor, why: `its time is ${JSON.stringify(envelope.time)}, and an instant is written as 2026-01-31T09:30:00.000Z` });

  const now = new Date(yield* Clock.currentTimeMillis).toISOString() as Instant;
  // Record times never go back, so the lines still in the window are the last ones.
  const all = yield* timeline.lines, opens = new Date(Date.parse(now) - host.limits.perSigner.windowSeconds * 1000).toISOString();
  const recent = all.slice(all.findLastIndex((l) => l.recordedAt <= opens) + 1).map((l) => ({ signer: l.envelope.actor, at: l.recordedAt as Instant }));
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

  const sent = sentParts(envelope.payload), { changes } = yield* changesIn(envelope, sent.digests, sent.parts);
  if (changes.length !== envelope.events.length) return yield* new Unsigned({ actor: envelope.actor, why: "the payload does not hold one readable part for each event" });

  const once = Effect.gen(function* () {
    const lines = yield* timeline.lines, snap = snapshotOf(lines);
    const moved = movedSince(envelope, snap.nodeSeq);
    if (moved) return yield* moved;
    const waits = foreign ? waitsFor(lines, envelope) : null;
    if (waits !== null) return yield* new TooEarly({ waits });
    // The time judged at is the time recorded, so replay fires the timers the judgment saw and no other.
    const clock = new Date(yield* Clock.currentTimeMillis).toISOString(), last = snap.head.recordedAt;
    const recordedAt = last !== null && last > clock ? last : clock;
    const world = yield* modelAt(lines, recordedAt as Instant), stored = yield* sealed(envelope, sent, peopleOf(model, world, envelope, changes), world.sealed, erasedIn(lines));
    const land = (outcome: Outcome) => timeline.append({
      envelope: stored.envelope, outcome, recordedAt, vocabulary: model.vocabulary.hash,
      tableVersions: envelope.events.map((e) => model.kinds.get(e.kind as never)?.machine ?? ""),
    } satisfies Judged, snap.head.seq);

    const drafted = draft === null ? null : snap.at(draft);
    if (drafted?.outcome._tag === "held" && envelope.entryclass === "act") {
      const waits = notTheirs(drafted.envelope, (yield* (yield* opener())(drafted.envelope)).changes, envelope, world, model);
      if (waits) return yield* refuse(waits.rule, waits.why);
    }
    if (closes) {
      if (envelope.entryclass === "draft" && snap.at(draft!)?.envelope.actor !== envelope.actor) return yield* refuse("authority", "only the agent that drafted it withdraws it");
      return yield* land({ _tag: "refused", rule: envelope.entryclass === "act" ? "rejected" : "withdrawn" });
    }
    const judged = judge(envelope, changes, world, model, fromLines(envelope, lines, host.source, world));
    const refused = (rule: string, why: string): Verdict => ({ _tag: "Refuse", refusal: { rule, why, node: null } });
    // What a system saw did happen, so it still moves the node, and nobody reads what it said.
    const nobody = judged._tag === "Line" ? unknownIn(envelope, world.sealed, lines) : null;
    const verdict = stored.erased !== null && envelope.entryclass !== "observation" && !drops(envelope, sent.parts) ? refused("erased", `${stored.erased} is about a person whose data was erased`)
      : nobody !== null ? refused("unknown-person", `nothing here is signed by ${nobody} or kept of them, so there is nobody to erase: check the id`)
      : stored.unnamed !== null && judged._tag === "Line" ? refused("no-event", `${stored.unnamed} does not say whom it is about, and what is said of a person is kept under their key`) : judged;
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
  const line = yield* landed;
  if (host.saved) yield* writeWhenDue(host.saved);
  return yield* answer(line);
}, Effect.tapError((e) => Effect.annotateCurrentSpan({ "kernel.outcome": "refused", "kernel.rule": e._tag === "Refused" ? e.rule : e._tag })));

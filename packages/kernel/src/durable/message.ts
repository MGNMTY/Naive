// A message to another executable model, made from this model's own timeline: the same line gives the same signed bytes,
// whoever makes it and however often. Models: two-doors, causal-order, closing-receiver.

import { sign, type KeyObject } from "node:crypto";
import { Clock, Effect } from "effect";
import { provesKept } from "../client/kept.ts";
import { envelopeOf } from "../client/sign.ts";
import { Host, modelAt, modelThen, type Answer } from "../door/index.ts";
import { runsOwed } from "../reads/index.ts";
import type { Instant, NodeId } from "../machine/machine.ts";
import { receiptFor } from "../ports/timeline-proofs.ts";
import { signedBytes, Timeline, type Envelope, type Line } from "../ports/timeline.ts";
import { KindRegistry, type Registry } from "../registry/kind-registry.ts";
import type { SideEffect } from "../runs/program.ts";
import { attemptOf, idOf, runNode, type RunKey } from "../runs/run-key.ts";
import type { RunData } from "../runs/run-kind.ts";

const MINUTE = 60_000;
export const GIVE_UP_MS = 7 * 24 * 60 * MINUTE;
/**
 * When a message nobody answered is sent again (Torian, 2026-12-22 10:58Z): after a minute, then twice as long each time
 * up to an hour, for seven days from the first send. Null after them, when a person says whether to go on. Pure.
 */
export const sendAgainAt = (first: number, now: number, attempts: number): number | null =>
  now - first >= GIVE_UP_MS ? null : Math.min(now + MINUTE * Math.min(2 ** attempts, 60), first + GIVE_UP_MS);

export const effectOf = (registry: Registry, program: string): SideEffect | undefined =>
  [...registry.kinds.values()].flatMap((k) => k.effects).find((x) => x.program._tag === program);

/** The one step of a message's run, and what its end says still stands once the other model may have it. */
export const SEND = "send";

/** Where on the timeline a run started: a line, or a date that came after the node's last line. */
interface Place { readonly key: RunKey; readonly seq: number; readonly at: string; readonly time: string; readonly rank: readonly [string, number, number, number] }
const placeOf = (lines: readonly Line[], key: RunKey): Place => {
  const { cause } = key;
  if (cause._tag === "Timer") {
    const at = new Date(cause.due).toISOString();
    // A line recorded at the date was judged after the timer fired.
    return { key, seq: cause.after, at, time: at, rank: [at, 0, cause.after, 0] };
  }
  const line = lines.find((l) => l.envelope.id === cause.envelope)!;
  return { key, seq: line.seq, at: line.recordedAt, time: line.envelope.time, rank: [line.recordedAt, 1, line.seq, cause.index] };
};
const before = ({ rank: a }: Place, { rank: b }: Place): number => { const i = a.findIndex((x, k) => x !== b[k]); return i === -1 ? 0 : a[i]! < b[i]! ? -1 : 1; };

/**
 * The lines up to where a run started. When its act says more of the node after that, the last line stops at the event
 * that started it, so an act that tells twice sends two messages. Null when nothing has to be left out.
 */
const upToEvent = (lines: readonly Line[], { key: { cause, node }, seq }: Place): readonly Line[] | null => {
  const line = lines[seq - 1]!, { events } = line.envelope;
  if (cause._tag !== "Line" || line.outcome._tag !== "moved" || !events.slice(cause.index + 1).some((e) => e.node === node)) return null;
  const some = <A,>(all: readonly A[]): readonly A[] => all.slice(0, cause.index + 1);
  return [...lines.slice(0, seq - 1), { ...line, envelope: { ...line.envelope, events: some(events) }, tableVersions: some(line.tableVersions), outcome: { ...line.outcome, events: some(line.outcome.events) } }];
};
/** What a run says to the other model, from its node as it stood where the run started. Null once somebody the node is about was erased. */
const saysAt = Effect.fnUntraced(function* (lines: readonly Line[], place: Place) {
  const { key: { source, node, program }, seq, at } = place, part = upToEvent(lines, place);
  // A line cut short has the whole one's hash, so its fold is never kept.
  const { own, wordless } = yield* part ? modelThen(part, at as Instant) : modelAt(lines.slice(0, seq), at as Instant);
  if (wordless.has(node as NodeId)) return null;
  const { s, data } = own.get(node as NodeId)!;
  return effectOf(yield* KindRegistry, program)!.message!({ id: node as NodeId, s, data }, { source, seq });
});

/** The id of the message a run's message comes after. It leaves out one that is not on its way, so one nobody sends keeps no other waiting. */
export const prevOf = Effect.fnUntraced(function* (key: RunKey, now: Instant) {
  const lines = yield* (yield* Timeline).lines, registry = yield* KindRegistry, mine = placeOf(lines, key);
  const to = (yield* saysAt(lines, mine))?.to, { own, fired } = yield* modelAt(lines, now);
  const dropped = (k: RunKey): boolean => {
    const run = own.get(runNode(k)), data = run?.data as RunData | undefined;
    return run?.s === "held" || run?.s === "cancelled" || ((run?.s === "failed" || run?.s === "settled") && !data!.stays.includes(SEND));
  };
  const earlier = runsOwed(key.source, lines, fired).filter((k) => effectOf(registry, k.program)?.message && !dropped(k)).map((k) => placeOf(lines, k)).filter((p) => before(p, mine) < 0).sort(before);
  // One whose own message cannot be made was never sent.
  while (to !== undefined && earlier.length) { const p = earlier.pop()!; if ((yield* saysAt(lines, p).pipe(Effect.catchDefect(() => Effect.succeed(null))))?.to === to) return idOf(p.key); }
  return null;
});

/**
 * Whether the answer proves the other model keeps this message, sent after whichever one. A try that forgot, or one
 * after an earlier message was dropped, may name another than the one it landed with.
 */
export const provesItsOwn = Effect.fnUntraced(function* (key: RunKey, message: Envelope, answer: Answer, theirs: KeyObject) {
  if (provesKept(message, answer, theirs)) return true;
  const lines = yield* (yield* Timeline).lines, host = yield* Host, mine = placeOf(lines, key), { signature: _s, ...unsigned } = message;
  const { fired } = yield* modelAt(lines, new Date(yield* Clock.currentTimeMillis).toISOString() as Instant);
  return [null, ...runsOwed(key.source, lines, fired).filter((k) => before(placeOf(lines, k), mine) < 0).map(idOf)].some((prev) => {
    const as = { ...unsigned, signature: "", message: { ...message.message!, prev } };
    return provesKept({ ...as, signature: sign(null, Buffer.from(signedBytes(as)), host.key).toString("base64") }, answer, theirs);
  });
});

/** The signed message a run sends, under one id for all its tries. Null when its words were erased. */
export const messageOf = Effect.fnUntraced(function* (key: RunKey, prev: string | null) {
  const lines = yield* (yield* Timeline).lines, { source, key: signs } = yield* Host, mine = placeOf(lines, key), says = yield* saysAt(lines, mine);
  if (says === null) return null;
  const { to, events, after } = says;
  const { signed, line, proof } = receiptFor(source, lines.slice(0, mine.seq), signs)!, id = idOf(attemptOf(key, 1));
  let n = 0;
  // Only this model can make the salts, and it makes the same ones each time.
  const salt = () => sign(null, Buffer.from(JSON.stringify(["kernel/salt/v1", id, n++])), signs).toString("base64");
  return envelopeOf({ actor: source, as: "observation", key: signs }, { source, events, message: { to, seq: mine.seq, receipt: { signed, line, proof }, prev, after: after ?? [] } }, id, mine.time, salt);
});

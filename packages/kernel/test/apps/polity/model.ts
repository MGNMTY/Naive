// One model of Polity in this process, and what a caller of it says and reads back.
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { act, layerOf, look, memory, sign, Timeline, type Envelope, type Known, type Line, type Signer, type Time } from "../../../src/host.ts";
import { polityApp } from "./app.ts";
import { dutyOf, Post, type Wording } from "./kinds.ts";

/** Four people who are equals, `mal` a party to nothing, and an agent. */
const names = { ada: "act", ben: "act", cyd: "act", mal: "act", scout: "draft" } as const;
export type Who = keyof typeof names;
const pairs = new Map(Object.keys(names).map((n) => [n, generateKeyPairSync("ed25519")]));
export const signer = (actor: Who): Signer => ({ actor, as: names[actor], key: pairs.get(actor)!.privateKey });

/** The model as one of them may read it, now or as it stood. */
export const seenBy = (actor: Who, time?: Time) => look({ actor, as: names[actor] }, time);

/** The post, where `letters` stands for the notices the parties read. */
export const post = (letters: string[]) => Layer.succeed(Post, {
  send: (about) => Effect.sync(() => { letters.push(about); }), sent: (about) => Effect.sync(() => letters.includes(about)),
  recall: (about) => Effect.sync(() => { letters.splice(letters.indexOf(about), 1); }),
});
export const signers: readonly Known[] = Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey }));
export const date = (d: number): string => `2027-01-${String(d).padStart(2, "0")}T00:00:00.000Z`;
export const at = (d: number) => TestClock.setTime(Date.parse(date(d)));
/** Polity on a host in memory, with its lines open to the tests. The clock is the test's, so a date comes when the walk says. It is set before the model starts, or the model would live through every day since 1970. */
export const polity = (letters: string[] = []) => layerOf(polityApp, memory({ source: "polity", signers, services: post(letters) })).pipe(Layer.provideMerge(Layer.effectDiscard(at(1)).pipe(Layer.provideMerge(TestClock.layer()))));

export const WELL = "contract/well", DIG = dutyOf(WELL, "dig"), LINE = dutyOf(WELL, "line"), ROPE = dutyOf(WELL, "rope");
export const wording: Wording = {
  parties: ["ada", "ben", "cyd"], repair_days: 5, open_until: date(5),
  owes: [
    { duty: "dig", by: "ada", does: "dig the well", due: date(10) },
    { duty: "line", by: "ben", does: "line the well", due: date(12) },
    { duty: "rope", by: "cyd", does: "bring the rope", due: date(14) },
  ],
};
export interface Told { readonly node: string; readonly event: string; readonly set?: Readonly<Record<string, unknown>> }
export const begins: readonly Told[] = wording.owes.map(({ duty, ...o }) => ({ node: dutyOf(WELL, duty), event: "begin", set: { ...o, contract: WELL, repair_days: wording.repair_days } }));

export const lines = Effect.gen(function* () { return yield* (yield* Timeline).read(0); });
/**
 * Signed on what a party reads now, unless the caller says what it read before. A stranger reads no contract, so theirs
 * stands for one who was told the number: the door has to refuse them for who they are and not for a stale read.
 */
export const signed = Effect.fnUntraced(function* (who: Who, events: readonly Told[], more: { readonly accepts?: number; readonly seen?: number; readonly id?: string; readonly time?: string } = {}) {
  const now = yield* seenBy("ada"), { seen, ...rest } = more;
  return yield* sign(signer(who), { source: "polity", ...rest, events: events.map((e) => ({ ...e, seen: seen ?? now.node(e.node)?.seen ?? 0 })) });
});

/** What came of an envelope, by the timeline and not by the door's word: the outcome of its line, or why none landed. */
export const send = Effect.fnUntraced(function* (envelope: Envelope) {
  const refused = yield* act(envelope).pipe(Effect.as(null), Effect.catch((e) => Effect.succeed(e._tag === "Refused" ? `${e.rule}: ${e.message}` : e._tag)));
  const line: Line | undefined = (yield* lines).find((l) => l.envelope.id === envelope.id && l.envelope.signature === envelope.signature);
  return line === undefined ? `no line, ${refused}` : line.outcome._tag === "refused" ? `refused line, ${line.outcome.rule}` : line.outcome._tag;
});
export const say = (who: Who, events: readonly Told[], more: Parameters<typeof signed>[2] = {}) => Effect.flatMap(signed(who, events, more), send);
/** How a node reads to a party: its innermost state, and its standing when it is not sound. */
export const reads = Effect.fnUntraced(function* (node: string) {
  const n = (yield* seenBy("ada")).node(node);
  return n === null ? "nothing" : `${n.active.at(-1)}${n.standing === "sound" ? "" : `, ${n.standing}`}`;
});

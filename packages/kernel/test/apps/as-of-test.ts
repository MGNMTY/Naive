// The whole model as it stood on a past date: by when the door had recorded a thing (`known`) and by when it was true
// (`on`). Read by an application of the kernel, through its one way in.
//   node packages/kernel/test/apps/as-of-test.ts
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Clock, Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { act, localModel, look, memoryKeyring, memoryTimeline, none, sign, Timeline, type AnyKind, type Keyring, type Line, type Product, type Reader, type Time, type View, type Visibility } from "../../src/index.ts";
import { entry, NTS } from "./journal/kinds.ts";
import { begins, date, DIG, LINE, lines, polity, ROPE, say, seenBy, send, signed, WELL, wording, type Told, type Who } from "./polity/model.ts";

/** Day 9.5 is noon on the 9th. */
const day = (d: number): string => new Date(Date.parse(date(1)) + (d - 1) * 86_400_000).toISOString();
const at = (d: number) => TestClock.setTime(Date.parse(day(d)));
const PARTIES = ["ada", "ben", "cyd"] as const;
const consent: Told = { node: WELL, event: "consent" }, perform = (node: string): Told => ({ node, event: "perform" });
const says = Effect.fnUntraced(function* (who: Who, events: readonly Told[], more: Parameters<typeof say>[2] = {}, want = "moved") { assert.equal(yield* say(who, events, more), want); });
const it = <E,>(what: string, body: Effect.Effect<void, E, Layer.Success<ReturnType<typeof polity>>>) => test(what, () => Effect.runPromise(body.pipe(Effect.provide(polity()))));
/** A node in a word: its innermost state, and its standing when it is not sound. */
const is = (v: View, node: string): string => { const n = v.node(node); return n === null ? "nothing" : `${n.active.at(-1)}${n.standing === "sound" ? "" : `, ${n.standing}`}`; };
/** All a view says, in a form two of them can be compared in. */
const all = (v: View) => ({ seq: v.seq, own: [...v.own], waiting: v.waiting, nodes: ["member", "contract", "duty", "run", "relation", "entry", "grant", "reading"].flatMap(v.nodes).map((n) => ({ ...n, history: v.history(n.id) })) });

/** Three equals agree on day 1. ada digs on day 8 and says so on day 9. cyd is late, and says on day 16 that it was done on day 13. ben leaves on day 17. */
const story = Effect.gen(function* () {
  yield* at(1);
  for (const who of PARTIES) yield* says(who, [{ node: `member/${who}`, event: "join" }]);
  yield* says("ada", [{ node: WELL, event: "propose", set: wording }]);
  yield* says("ada", [consent]);
  yield* says("ben", [consent]);
  yield* at(2);
  yield* says("cyd", [consent, ...begins]);
  yield* at(9);
  yield* says("ada", [perform(DIG)], { time: day(8) });
  yield* at(11);
  yield* says("ben", [perform(LINE)]);
  yield* at(16);
  yield* says("cyd", [perform(ROPE)], { time: day(13) });
  yield* at(17);
  yield* says("ben", [{ node: "member/ben", event: "leave" }]);
  yield* at(18);
});

it("a contract as it stood before a date was missed, while it was, and before a party left", Effect.gen(function* () {
  yield* story;
  const stood = Effect.fnUntraced(function* (time?: Time) { const v = yield* seenBy("ada", time); return [is(v, WELL), is(v, ROPE), v.nodes("member").filter((m) => m.s === "here").length]; });
  assert.deepEqual(yield* stood({ known: day(1.5) }), ["offered", "nothing", 3]);
  assert.deepEqual(yield* stood({ known: day(13) }), ["in_force", "running", 3]);
  assert.deepEqual(yield* stood({ known: day(14) }), ["in_force, impaired", "late, impaired", 3]);
  assert.deepEqual(yield* stood({ known: day(16.5) }), ["in_force", "repaired", 3]);
  assert.deepEqual(yield* stood(), ["in_force, impaired", "repaired", 2]);
  assert.deepEqual(yield* stood({ known: day(18), on: day(18) }), yield* stood());
  const then = yield* seenBy("ada", { known: day(14) });
  assert.deepEqual([then.node(ROPE)?.due, then.node(WELL)?.causes.map((c) => c.roots)], [day(19), [[ROPE]]]);
  assert.deepEqual(then.history(DIG).map((h) => h.event), ["begin", "perform"]);
  assert.deepEqual([then.history(ROPE).length, (yield* seenBy("ada")).history(ROPE).length], [1, 2]);
}));

it("what was known by a date and what was true by it are two questions, and a fact reported late answers them apart", Effect.gen(function* () {
  yield* story;
  const dug = (time: Time) => Effect.map(seenBy("ben", time), (v) => is(v, DIG));
  assert.deepEqual([yield* dug({ known: day(8.5) }), yield* dug({ known: day(9), on: day(8.5) }), yield* dug({ on: day(8.5) }), yield* dug({ on: day(7) })], ["running", "done", "done", "running"]);
  // The door had recorded the date as missed, so what cyd said later never makes the duty done before that.
  const rope = (time: Time) => Effect.map(seenBy("ben", time), (v) => is(v, ROPE));
  assert.deepEqual([yield* rope({ on: day(13.5) }), yield* rope({ known: day(15), on: day(14) }), yield* rope({ on: day(14) })], ["running", "late, impaired", "repaired"]);
}));

it("a duty done before its date and stated for after it was never late, on any day", Effect.gen(function* () {
  yield* at(1);
  for (const who of PARTIES) yield* says(who, [{ node: `member/${who}`, event: "join" }]);
  yield* says("ada", [{ node: WELL, event: "propose", set: wording }]);
  for (const who of ["ada", "ben"] as const) yield* says(who, [consent]);
  yield* says("cyd", [consent, ...begins]);
  yield* at(9);
  yield* says("ada", [perform(DIG)], { time: day(11) });
  yield* at(12);
  const on = (d: number) => Effect.map(seenBy("ada", { on: day(d) }), (v) => is(v, DIG));
  assert.deepEqual([yield* on(9), yield* on(10.5), yield* on(11)], ["running", "running", "done"]);
}));

it("one act over several nodes is true from one time, so no read shows a duty under a contract that is not in force", Effect.gen(function* () {
  yield* at(1);
  for (const who of PARTIES) yield* says(who, [{ node: `member/${who}`, event: "join" }]);
  yield* says("ada", [{ node: WELL, event: "propose", set: wording }]);
  yield* says("ada", [consent]);
  yield* at(4);
  yield* says("ben", [consent], { time: day(3) });
  yield* says("cyd", [consent, ...begins], { time: day(2) });
  const both = (on: number) => Effect.map(seenBy("ada", { on: day(on) }), (v) => [is(v, WELL), v.nodes("duty").length]);
  assert.deepEqual([yield* both(2.5), yield* both(3)], [["offered", 0], ["in_force", 3]]);
}));

it("the drafts that waited then wait in the read of then, for those who might read them, and an answer ends it from when it was given", Effect.gen(function* () {
  yield* at(1);
  for (const who of ["ada", "ben", "cyd", "mal"] as const) yield* says(who, [{ node: `member/${who}`, event: "join" }]);
  yield* says("ada", [{ node: WELL, event: "propose", set: wording }]);
  yield* at(2);
  yield* says("scout", [consent], {}, "held");
  yield* at(3);
  const [draft] = (yield* seenBy("ada")).waiting;
  yield* says("ada", [consent], { accepts: draft!.seq });
  const waits = (who: Who, time?: Time) => Effect.map(seenBy(who, time), (v) => v.waiting);
  assert.deepEqual(yield* waits("ada", { known: day(2.5) }), [draft]);
  assert.deepEqual(yield* waits("ada", { on: day(2.5) }), [draft]);
  assert.deepEqual([yield* waits("ada"), yield* waits("ada", { on: day(1.5) }), yield* waits("mal", { known: day(2.5) })], [[], [], []]);
  assert.equal((yield* waits("scout", { known: day(2.5) })).length, 1);
}));

it("whoever the wording names today reads nothing of a wording that did not name them, and whoever it named once reads no more of it", Effect.gen(function* () {
  yield* at(1);
  for (const who of ["ada", "ben", "cyd", "mal"] as const) yield* says(who, [{ node: `member/${who}`, event: "join" }]);
  const among = (...parties: readonly Who[]) => ({ ...wording, parties, owes: [] });
  yield* says("ada", [{ node: WELL, event: "propose", set: among("ada", "cyd") }]);
  yield* says("scout", [consent], {}, "held");
  yield* at(2);
  const reads = (who: Who, time?: Time) => Effect.map(seenBy(who, time), (v) => [is(v, WELL), v.history(WELL).length, v.waiting.length]);
  assert.deepEqual(yield* reads("cyd", { known: day(1) }), ["offered", 1, 1]);
  yield* says("ada", [{ node: WELL, event: "amend", set: among("ada", "mal") }]);
  yield* at(3);
  for (const who of ["cyd", "mal"] as const) for (const time of [{ known: day(1) }, { on: day(1) }]) assert.deepEqual(yield* reads(who, time), ["nothing", 0, 0], who);
  assert.deepEqual([yield* reads("mal"), yield* reads("ada", { known: day(1) })], [["offered", 2, 1], ["offered", 1, 1]]);
}));

it("an edge that holds for a time is there on a day inside it and on no other", Effect.gen(function* () {
  yield* story;
  yield* says("ada", [{ node: "relation/x", event: "propose", set: { edge: "polity:binds", dependent: WELL, on: "member/zoe", valid: { from: day(18), to: day(20) } } }, { node: "relation/x", event: "assert" }], { time: day(3) });
  const orphaned = (on: number) => Effect.map(seenBy("ada", { on: day(on) }), (v) => v.node(WELL)!.causes.some((c) => c.about.includes("member/zoe")));
  assert.deepEqual([yield* orphaned(12), yield* orphaned(19), yield* orphaned(21)], [false, true, false]);
}));

it("an answer for a time gone by is the same after more is added, also what is stated for before it (Bitemporal.tla, inplace)", Effect.gen(function* () {
  yield* story;
  const times: readonly Time[] = [1, 2, 8, 9, 13, 14, 16, 17].flatMap((k) => [{ known: day(k) }, ...[1, 8, 13, 14, 16, 30].map((on) => ({ known: day(k), on: day(on) }))]);
  const answers = Effect.forEach(times, (t) => Effect.map(seenBy("cyd", t), all)), before = yield* answers;
  yield* says("cyd", [{ node: WELL, event: "end" }], { time: day(12) });
  yield* says("mal", [{ node: "member/mal", event: "join" }], { time: day(1) });
  yield* at(40);
  assert.deepEqual(yield* answers, before);
  // The same day asked about today is another question, and its answer did change.
  assert.deepEqual([is(yield* seenBy("cyd", { on: day(17) }), WELL), (yield* seenBy("cyd", { on: day(1) })).nodes("member").length], ["ended, impaired", 4]);
}));

it("a date before the first line shows nothing, one to come cannot be known by, and what is no instant is refused", Effect.gen(function* () {
  yield* story;
  // What is stated for before anything began corrects nothing then.
  yield* says("cyd", [{ node: "member/cyd", event: "revise", set: { nick: "C" } }], { time: "2019-01-01T00:00:00.000Z" });
  assert.equal((yield* seenBy("ada", { on: day(1) })).node("member/cyd")?.data["nick"], "C");
  for (const time of [{ known: "2020-01-01T00:00:00.000Z" }, { on: "2020-01-01T00:00:00.000Z" }]) {
    const v = yield* seenBy("ada", time);
    assert.deepEqual([v.own.size, v.nodes("member"), v.waiting, v.history(WELL), v.history("member/cyd"), v.node(WELL)], [0, [], [], [], [], null]);
  }
  const no = (time: Time) => seenBy("ada", time).pipe(Effect.flip, Effect.map((e) => (e._tag === "Refused" ? e.rule : e._tag)));
  assert.equal(yield* no({ known: day(18.5) }), "not-yet");
  for (const bad of ["2027-01-10", "2027-01-10T00:00:00Z", "2027-02-31T00:00:00.000Z", "2027-01-10T00:00:00.000+02:00", "yesterday", ""]) {
    assert.deepEqual([yield* no({ known: bad }), yield* no({ on: bad })], ["no-instant", "no-instant"], bad);
  }
  // Nobody knew on day 13 that the duty would be late on day 15, and no read says it.
  assert.deepEqual(yield* Effect.map(seenBy("ada", { known: day(13), on: day(15) }), (v) => [is(v, ROPE), v.node(ROPE)?.due]), ["running", day(14)]);
  assert.equal(is(yield* seenBy("ada", { on: day(300) }), WELL), "in_force, impaired");
}));

it("an act signed on a read of a time gone by is sent back, because its node has moved since", Effect.gen(function* () {
  yield* story;
  for (const time of [{ known: day(13) }, { on: day(13) }]) {
    const { seen } = (yield* seenBy("cyd", time)).node(ROPE)!;
    assert.equal(yield* send(yield* signed("cyd", [perform(ROPE)], { seen })), "no line, SubjectMoved");
  }
}));

// ---------------------------------------------------------------- the journal

const keys = { ada: generateKeyPairSync("ed25519"), reader: generateKeyPairSync("ed25519") };
const ADA: Reader = { actor: "ada", as: "act" }, MODEL: Reader = { actor: "reader", as: "draft" }, E = "entry/1", G = "grant/g";
const journal = (product: Product = NTS, from: readonly Line[] = [], ring: Keyring = memoryKeyring()) => localModel({
  source: "journal", products: [product], timeline: memoryTimeline(from), keys: Effect.succeed(ring), engine: layerMemory,
  signers: [{ ...ADA, publicKey: keys.ada.publicKey }, { ...MODEL, publicKey: keys.reader.publicKey }],
}).pipe(Layer.provideMerge(TestClock.layer()));
const does = Effect.fnUntraced(function* (node: string, event: string, set: Told["set"] = {}, time?: string) {
  const seen = (yield* look(ADA)).node(node)?.seen ?? 0;
  yield* act(yield* sign({ actor: "ada", as: "act", key: keys.ada.privateKey }, { source: "journal", events: [{ node, event, seen, set }], ...(time ? { time } : {}) }));
});
const entryAt = (who: Reader, time?: Time) => Effect.map(look(who, time), (v) => v.node(E)?.data ?? null);

test("a grant taken back is not reopened by reading yesterday, and one given today opens nothing from before it", () => Effect.runPromise(Effect.gen(function* () {
  yield* at(1);
  yield* does(E, "start", { words: "one" });
  yield* at(3);
  yield* does(G, "give", { to: "reader", entries: [E] });
  yield* at(5);
  yield* does(E, "write", { words: "two" });
  yield* at(6);
  const parts = (time?: Time) => Effect.map(entryAt(MODEL, time), (d) => (d === null ? null : d["parts"]));
  assert.deepEqual([yield* parts({ known: day(2) }), yield* parts({ on: day(2) }), yield* parts({ known: day(4) }), yield* parts()], [null, null, ["one"], ["one", "two"]]);
  assert.deepEqual((yield* look(MODEL, { known: day(4) })).history(E), []);
  yield* does(G, "revoke");
  yield* at(8);
  for (const time of [undefined, { known: day(4) }, { on: day(4) }, { known: day(6), on: day(6) }]) assert.equal(yield* parts(time), null);
  assert.deepEqual([(yield* entryAt(ADA, { known: day(4) }))?.["parts"], (yield* look(ADA, { known: day(4) })).nodes("grant")[0]?.s], [["one"], "live"]);
}).pipe(Effect.provide(journal()))));

test("a field and a name that are no longer a reader's to see are not shown by reading yesterday either", () => Effect.runPromise(Effect.gen(function* () {
  yield* at(1);
  yield* does(E, "start", { words: "one" });
  yield* does(E, "revise", { mood: "low", confidant: "reader" });
  yield* does(G, "give", { to: "reader", entries: [E] });
  // The entry waits for one she has not written, which is a name anyone who reads this entry may read.
  yield* act(yield* sign({ actor: "ada", as: "act", key: keys.ada.privateKey }, { source: "journal", events: [{ node: "relation/r", event: "propose", set: { edge: "requires", dependent: E, on: "entry/2", valid: null } }, { node: "relation/r", event: "assert" }] }));
  yield* at(2);
  const seen = (time?: Time) => Effect.map(look(MODEL, time), (v) => { const n = v.node(E)!; return [n.data["mood"] ?? null, n.data["parts"], n.causes.map((c) => c.about)]; });
  const named = yield* seen();
  assert.equal(named[0], "low");
  assert.match(JSON.stringify(named[2]), /entry\/2/);
  yield* does(E, "revise", { confidant: "nobody" });
  yield* does("entry/2", "start", { words: "hers alone" });
  yield* at(4);
  assert.deepEqual(yield* seen({ known: day(1) }), [null, ["one"], ["a node this reader may not read"]]);
  assert.equal((yield* entryAt(ADA, { known: day(1) }))?.["mood"], "low");
}).pipe(Effect.provide(journal({ ...NTS, kinds: [{ ...entry, visibility: { ...entry.visibility, fields: { mood: { who: "any", of: [(entry.visibility as Visibility).history, { who: "party", field: "confidant" }] } } } } as unknown as AnyKind, ...NTS.kinds.slice(1)] })))));

test("a correction shows from the day it is stated for, without what came between, and never before its node began (models/valid-time, clampall)", () => Effect.runPromise(Effect.gen(function* () {
  yield* at(2);
  yield* does(E, "start", { words: "one" });
  yield* at(5);
  yield* does(E, "write", { words: "two" });
  yield* at(7);
  yield* does(E, "revise", { mood: "glad" }, day(1));
  yield* does(E, "revise", { place: "home" }, day(3));
  const on = (d: number) => entryAt(ADA, { on: day(d) });
  assert.deepEqual([yield* on(1.5), yield* on(2), yield* on(3), yield* on(5)], [null, { owner: "ada", parts: ["one"], mood: "glad" }, { owner: "ada", parts: ["one"], mood: "glad", place: "home" }, { owner: "ada", parts: ["one", "two"], mood: "glad", place: "home" }]);
  assert.deepEqual(yield* entryAt(ADA, { known: day(6), on: day(6) }), { owner: "ada", parts: ["one", "two"] });
  // It passes over the second part, so whoever signs on it has not read the entry as it is.
  const read = (yield* look(ADA, { on: day(3) })).node(E)!;
  assert.deepEqual([read.seen, (yield* look(ADA)).node(E)?.seen], [3, 4]);
}).pipe(Effect.provide(journal()))));

const HERS = /I missed my sister/;
/** Anyone may read an entry here, so nothing keeps her words from a reader but that they are gone. */
const OPEN = { ...NTS, kinds: [{ ...entry, visibility: none("public-to-box") } as unknown as AnyKind, ...NTS.kinds.slice(1)] };
/** Each time ada's words were there to read, by the day the door had them and by the day they were true. */
const TIMES: readonly (Time | undefined)[] = [undefined, ...[1, 2, 4, 6].flatMap((d) => [{ known: day(d) }, { on: day(d) }, { known: day(d), on: day(1) }])];
for (const [when, ring] of [["once her key is destroyed", memoryKeyring()], ["also in the moment before her key is", { ...memoryKeyring(), destroy: () => Effect.void }]] as const) {
  test(`somebody erased is gone from every day gone by, ${when} (models/box-erasure)`, () => Effect.runPromise(Effect.gen(function* () {
    yield* at(1);
    yield* does(E, "start", { words: "I missed my sister" });
    yield* does(G, "give", { to: "reader", entries: [E] });
    yield* at(3);
    yield* does(E, "write", { words: "I missed my sister again" });
    const read = Effect.forEach(TIMES, (time) => Effect.forEach([ADA, MODEL], (who) => Effect.map(look(who, time), all)));
    yield* at(6);
    assert.match(JSON.stringify(yield* read), HERS);
    assert.match(JSON.stringify(all(yield* look(MODEL, { known: day(2) }))), HERS);
    yield* does("erasure/ada", "erase");
    yield* at(7);
    assert.doesNotMatch(JSON.stringify(yield* read), HERS);
    assert.deepEqual([yield* entryAt(ADA, { known: day(2) }), yield* entryAt(MODEL, { on: day(4) })], [{}, {}]);
    assert.deepEqual((yield* look(ADA, { known: day(4) })).history(E).map((h) => h.event), ["start", "write"]);
  }).pipe(Effect.provide(journal(OPEN, [], ring)))));
}

/** A release in which an open entry is called `writing`. */
const later = {
  ...entry, states: { absent: { stage: "absent" }, writing: { stage: "open" }, closed: { stage: "done", absorbing: true } }, moves: [{ from: "absent", on: "start", to: "writing" }, { from: "writing", on: "write", to: "same" }, { from: "writing", on: "close", to: "closed" }],
  earlier: { kind: entry as never, carry: ({ s, data }: { readonly s: string; readonly data: unknown }) => ({ s: s === "open" ? "writing" : s, data }) },
} as unknown as AnyKind;

test("a day before a release is read under the rules its lines were judged by, in today's words", async () => {
  const ring = memoryKeyring();
  const before = await Effect.runPromise(Effect.gen(function* () {
    yield* at(1);
    yield* does(E, "start", { words: "one" });
    yield* at(3);
    yield* does(E, "write", { words: "two" });
    return yield* lines;
  }).pipe(Effect.provide(journal(NTS, [], ring))));
  await Effect.runPromise(Effect.gen(function* () {
    yield* at(5);
    yield* does(E, "close");
    const read = (time?: Time) => Effect.map(look(ADA, time), (v) => [v.node(E)?.s, v.node(E)?.data["parts"]]);
    assert.notEqual((yield* lines)[0]!.tableVersions[0], (yield* lines)[2]!.tableVersions[0]);
    assert.deepEqual([yield* read({ known: day(2) }), yield* read({ on: day(2) }), yield* read({ known: day(4) }), yield* read()], [["writing", ["one"]], ["writing", ["one"]], ["writing", ["one", "two"]], ["closed", ["one", "two"]]]);
  }).pipe(Effect.provide(journal({ ...NTS, kinds: [later, ...NTS.kinds.slice(1)] }, before, ring))));
});

// ---------------------------------------------------------------- any history

const DUTIES = [DIG, LINE, ROPE];
/** Numbers from a seed (mulberry32), so a history that fails is the same history again. */
const dice = (seed: number) => { let a = seed; return (n: number): number => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; };
/** People doing what comes to them over three weeks, most of it stated for when they do it, some for earlier and a little for later. */
const history = (seed: number) => Effect.gen(function* () {
  const roll = dice(seed), one = <T,>(of: readonly T[]): T => of[roll(of.length)]!;
  let d = 1;
  yield* at(d);
  for (const who of PARTIES) yield* say(who, [{ node: `member/${who}`, event: "join" }]);
  for (let n = 0; n < 22; n++) {
    d += 0.05 + roll(roll(3) === 0 ? 40 : 4) / 10;
    yield* at(d);
    const who = one(PARTIES), v = yield* seenBy("ada"), s = v.node(WELL)?.s, more = { time: day(roll(3) === 0 ? d - roll(60) / 10 : roll(8) === 0 ? d + roll(30) / 10 : d) };
    const last = PARTIES.every((p) => p === who || (v.node(WELL)?.data["consents"] as readonly string[] | undefined)?.includes(p));
    const events: readonly Told[] = s === undefined ? [{ node: WELL, event: "propose", set: { ...wording, parties: roll(4) ? PARTIES : [...PARTIES, "mal"].slice(0, 3), open_until: day(d + 6) } }]
      : s === "offered" ? one([[consent, ...(last ? begins : [])], [consent, ...(last ? begins : [])], [{ node: WELL, event: "amend", set: { ...wording, open_until: day(d + 6) } }]])
      : one([[perform(one(DUTIES))], [perform(one(DUTIES))], [{ node: WELL, event: "close" }], [{ node: WELL, event: "end" }], [{ node: `member/${who}`, event: "leave" }]].slice(0, d > 12 ? 5 : 2));
    if (roll(5) === 0) yield* say("scout", events, more); else yield* say(who, events, more);
  }
  yield* at(d + 1);
  return yield* lines;
});
/** A plain read of these lines and no others, at a moment of its own. */
const plain = (who: Who, of: readonly Line[], now: string) => TestClock.setTime(Date.parse(now)).pipe(Effect.andThen(seenBy(who)), Effect.provideService(Timeline, { read: (after) => Effect.succeed(of.slice(after)), lines: Effect.succeed(of), past: () => Effect.never, append: () => Effect.die("this one is only read"), head: Effect.die("this one is only read") }), Effect.provide(TestClock.layer()));

const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);
test("in any history, what was known by the time of a line is the plain read of the lines up to it", async () => {
  let reads = 0, late = 0;
  for (const seed of SEEDS) {
    await Effect.runPromise(Effect.gen(function* () {
      const done = yield* history(seed);
      for (const [i, l] of done.entries()) {
        if (done[i + 1]?.recordedAt === l.recordedAt) continue;
        for (const who of ["ada", "mal", "scout"] as const) {
          assert.deepEqual(all(yield* seenBy(who, { known: l.recordedAt })), all(yield* plain(who, done.slice(0, i + 1), l.recordedAt)), `seed ${seed}, line ${l.seq}, ${who}`);
          reads++;
        }
      }
      if ((yield* seenBy("ada")).nodes("duty").some((n) => ["late", "repaired", "broken"].includes(n.active.at(-1)!))) late++;
    }).pipe(Effect.provide(polity())));
  }
  assert.ok(reads > 600 && late > 5, `${reads} reads, ${late} histories with a date missed`);
});

test("in any history and on any day, a node is as it once was, and a duty is under a contract that came into force (models/valid-time, stated)", async () => {
  let back = 0;
  for (const seed of SEEDS) {
    await Effect.runPromise(Effect.gen(function* () {
      const done = yield* history(seed), now = new Date(yield* Clock.currentTimeMillis).toISOString(), nodes = [WELL, ...DUTIES, "member/ada", "member/ben"], where = (v: View, id: string) => v.node(id)?.active.join() ?? "nothing";
      const moments = [...done.map((l) => l.recordedAt), ...Array.from({ length: 60 }, (_, i) => day(1 + i / 2))].filter((t) => t <= now);
      // A duty begun after its date is late at once, and it was running first.
      const was = new Map(nodes.map((id) => [id, new Set(["nothing", ...(DUTIES.includes(id as typeof DIG) ? ["owed,running"] : [])])]));
      for (const known of moments) { const v = yield* seenBy("ada", { known }); for (const id of nodes) was.get(id)!.add(where(v, id)); }
      for (let d = 0.5; d < 30; d += 0.5) {
        const v = yield* seenBy("ada", { on: day(d) });
        for (const id of nodes) assert.ok(was.get(id)!.has(where(v, id)), `seed ${seed}: ${id} on day ${d} is ${where(v, id)}, and it was ${[...was.get(id)!].join(" | ")}`);
        if (v.nodes("duty").length) assert.ok(!["offered", "nothing"].includes(is(v, WELL)), `seed ${seed}: a duty on day ${d}`);
      }
      if (done.some((l, i) => i > 0 && l.outcome._tag === "moved" && l.envelope.time < done[i - 1]!.recordedAt)) back++;
    }).pipe(Effect.provide(polity())));
  }
  assert.ok(back > 15, `${back} histories with a move stated for earlier`);
});

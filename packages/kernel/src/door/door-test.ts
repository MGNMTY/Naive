// The door run whole: real keys, a real timeline in memory, one kind with a guard over an edge, a timer and content.
import assert from "node:assert/strict";
import { generateKeyPairSync, sign, verify, type KeyObject } from "node:crypto";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { guard, none } from "../machine/kind-aspects.ts";
import { describe, producer, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type Parsed } from "../machine/machine.ts";
import { memoryTracer } from "../ports/tracer.ts";
import { receiptHolds } from "../ports/timeline-proofs.ts";
import { memoryTimeline } from "../ports/timeline-memory.ts";
import { signedBytes, StoreFailed, Timeline, type Envelope, type TimelineShape } from "../ports/timeline.ts";
import { contentOf, partDigest, payloadDigest, type Change, type Part } from "../reads/payload-parts.ts";
import { worldAt, type World } from "../reads/world.ts";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";
import { registryOf, KindRegistry, type AnyKind } from "../registry/kind-registry.ts";
import { admit, Authority, Host, KeyInactive, Unreadable, Unsigned } from "./door.ts";

const any = <P,>() => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
type Fields = Readonly<Record<string, unknown>>;
type PaymentEvents = { propose: Fields; approve: Fields; send: Fields; settled: Fields; lapse: Fields; remind: Fields; assign: Fields; seen: Fields };
const row = { refuse_rule: null, parse: any<Fields>() } as const;
const payment: NodeKind<"absent" | "draft" | "approved" | "sending" | "paid" | "lapsed", Fields, PaymentEvents> = {
  id: "payment" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: {
    absent: { stage: "absent" }, approved: { stage: "open" }, sending: { stage: "open" }, paid: { stage: "done", absorbing: true }, lapsed: { stage: "gone", absorbing: true },
    draft: { stage: "proposed", timers: [{ timer: "stale", fires: "lapse", due: (at) => new Date(Date.parse(at) + 30 * 86_400_000).toISOString() as Instant }] },
  },
  initial: { s: "absent", data: {} },
  events: {
    propose: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "anyone proposes a payment",
      parse: (raw) => { const { amount } = raw as Fields; return amount === undefined || typeof amount === "number" ? { ok: true, value: raw as Fields } : { ok: false, why: "an amount is a number" }; } },
    approve: { ...row, class: "act", by: { who: "person" }, agent: "hold", why: "only a person approves a payment", overridable: true },
    send: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "anyone sends an approved payment" },
    settled: { ...row, class: "observation", by: { who: "system", id: "sync" }, agent: "refuse", refuse_rule: "wrong-party", why: "the bank says it settled" },
    remind: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "anyone reminds" },
    assign: { ...row, class: "act", by: { who: "party", field: "claim.by" as FieldPath }, agent: "hold", why: "only who claimed it assigns it" },
    seen: { ...row, class: "observation", by: { who: "system", id: "projector" }, agent: "hold", why: "the evidence reader saw it" },
    lapse: { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "a draft lapses after 30 days" },
  },
  moves: [
    { from: "absent", on: "propose", to: "draft" }, { from: "draft", on: "approve", to: "approved", when: ["funded", "small"] },
    { from: "approved", on: "send", to: "sending" }, { from: "sending", on: "settled", to: "paid" }, { from: "draft", on: "lapse", to: "lapsed" },
    { from: "draft", on: "remind", to: "same" }, { from: "draft", on: "assign", to: "same" }, { from: "draft", on: "seen", to: "same" },
  ],
  guards: { small: guard({}, (c) => (Number(c.state.data["amount"] ?? 0) <= 100 ? null : "it is over 100")), funded: guard({ edges: ["requires"] }, (c) => (c.depends("requires").every((d) => d.own.s === "open") ? null : "its budget is not open")) },
  reduce: (data, e) => ({ ...data, ...e.payload }),
  produces: producer(["requires"], () => [{ kind: "requires", on: "budget/1" as NodeId, at: "budget" as FieldPath }]),
};
const budget: NodeKind<"absent" | "open" | "closed", Fields, { open: Fields; close: Fields }> = {
  id: "budget" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, open: { stage: "open" }, closed: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: { open: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "" }, close: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "" } },
  moves: [{ from: "absent", on: "open", to: "open" }, { from: "open", on: "close", to: "closed" }],
};
/** Parts of a machine: one starts only while everything it requires is up and sound. */
const part: NodeKind<"absent" | "ready" | "up" | "broken", Fields, { plan: Fields; build: Fields; start: Fields; break: Fields }> = {
  id: "part" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, ready: { stage: "open" }, up: { stage: "done" }, broken: { stage: "open" } },
  initial: { s: "absent", data: {} },
  events: Object.fromEntries((["plan", "build", "start", "break"] as const).map((e) => [e, { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "" }])) as never,
  moves: [{ from: "absent", on: "plan", to: "ready" }, { from: "absent", on: "build", to: "up" }, { from: "ready", on: "start", to: "up", when: ["sound"] }, { from: "up", on: "break", to: "broken" }],
  guards: { sound: guard({ edges: ["requires"] }, (c) => (c.depends("requires").every((d) => d.stage === "done" && d.standing === "sound") ? null : "a part it requires is not up and sound")) },
  reduce: (data, e) => ({ ...data, ...e.payload }),
  produces: producer(["requires"], ({ data }) => (typeof data["needs"] === "string" ? [{ kind: "requires", on: data["needs"] as NodeId, at: "needs" as FieldPath }] : [])),
};
const registry = await Effect.runPromise(registryOf([{ product: "bank", words: [], kinds: [payment as unknown as AnyKind, budget as unknown as AnyKind, part as unknown as AnyKind] }]));
const { kinds } = registry, model = registry;
/** A later release: a payment is approved from another state, and may be sent while it is a draft. */
const next = await Effect.runPromise(registryOf([{ product: "bank", words: [], kinds: [{ ...payment, moves: payment.moves.map((m) =>
  (m.on === "approve" ? { ...m, from: "approved", to: "same" } : m.on === "send" ? { ...m, from: "draft" } : m)) } as unknown as AnyKind, budget as unknown as AnyKind] }]));

const host = generateKeyPairSync("ed25519");
const keys = new Map(["ada", "ben", "scout", "rover", "sync"].map((n) => [n, generateKeyPairSync("ed25519")]));
const classOf = (who: string): Envelope["entryclass"] => (who === "ada" || who === "ben" ? "act" : who === "sync" ? "observation" : "draft");
let revoked = new Set<string>();
const verdictOf = (e: Envelope) => {
  const key = keys.get(e.actor);
  const cls = classOf(e.actor);
  if (!key || cls !== e.entryclass || !verify(null, Buffer.from(signedBytes(e)), key.publicKey, Buffer.from(e.signature, "base64"))) return Effect.fail(new Unsigned({ actor: e.actor, why: "not its signature" }));
  return revoked.has(e.actor) ? Effect.fail(new KeyInactive({ actor: e.actor, key: e.actor })) : Effect.void;
};
const NONE: Change = { set: {}, removed: [] };
let n = 0;
interface Ask { readonly by: string; readonly on?: string; readonly event?: string; readonly seen?: number; readonly set?: Fields; readonly removed?: readonly string[]; readonly override?: { guard: string; reason: string }; readonly accepts?: number; readonly declines?: number; readonly id?: string; readonly source?: string; readonly raw?: Partial<Envelope> }
const signed = (a: Ask, more: readonly Ask[] = []): Envelope => {
  const all = a.declines === undefined ? [a, ...more] : [];
  const parts: Part[] = all.map((x, i) => ({ salt: `s${n}${i}`, text: JSON.stringify(x.set || x.removed ? { set: x.set ?? {}, removed: x.removed ?? [] } : NONE) }));
  const digests = parts.map(partDigest);
  const e: Envelope = { ...{
    id: a.id ?? `e${++n}`, source: a.source ?? "acme", time: "2026-01-01T00:00:00.000Z", actor: a.by, entryclass: classOf(a.by),
    events: all.map((x) => ({ node: x.on ?? "payment/1", kind: (x.on ?? "payment/1").split("/")[0]!, event: x.event!, seen: x.seen ?? 0, override: x.override ?? null })),
    accepts: a.accepts ?? null, declines: a.declines ?? null, payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }), traceparent: null, signature: "",
  }, ...a.raw };
  return { ...e, signature: sign(null, Buffer.from(signedBytes(e)), (keys.get(a.by) as { privateKey: KeyObject }).privateKey).toString("base64") };
};
const shipped: number[] = [];
const world = (over?: (t: TimelineShape) => TimelineShape) => {
  const store = memoryTimeline(), timeline = over ? Layer.effect(Timeline, Timeline.pipe(Effect.map(over))).pipe(Layer.provide(store)) : store;
  return Layer.mergeAll(timeline, TestClock.layer(), Layer.succeed(Authority, { proves: verdictOf }),
    Layer.succeed(KindRegistry, registry),
    Layer.succeed(Host, { source: "acme", key: host.privateKey, limits: { perSigner: { lines: 6, windowSeconds: 60 }, envelopeBytes: 4000 },
      open: (p) => Effect.sync(() => JSON.parse(p)), ship: (s) => Effect.sync(() => { shipped.push(s); }) }));
};
type All = typeof Timeline.Identifier | typeof Authority.Identifier | KindRegistry | typeof Host.Identifier | TestClock.TestClock;
const it = (what: string, body: Effect.Effect<void, unknown, All>, over?: (t: TimelineShape) => TimelineShape) =>
  test(what, () => { revoked = new Set(); return Effect.runPromise(body.pipe(Effect.provide(world(over))) as Effect.Effect<void, unknown>); });
const day = 86_400_000;
const at = (d: number) => TestClock.setTime(Date.parse("2026-01-01T00:00:00.000Z") + d * day);
const words = new Set(KERNEL_WORDS.filter((w) => w.group === "refusal-rule" || w.group === "refusal-reason").map((w) => w.word));
/** The rule or tag the door refused with. Every rule is a word of the vocabulary. */
const no = (e: Envelope) => admit(e).pipe(Effect.flip, Effect.map((x) => {
  if (x._tag === "Refused") assert.ok(words.has(x.rule), x.rule);
  return x._tag === "Refused" ? x.rule : x._tag;
}));
const says = (e: Envelope) => admit(e).pipe(Effect.tap((a) => Effect.sync(() => assert.ok(a.outcome._tag !== "refused" || words.has(a.outcome.rule)))), Effect.map((a) => [a.seq, a.outcome._tag, ...(a.outcome._tag === "refused" ? [a.outcome.rule] : [])]));
const stateNow = Effect.gen(function* () {
  const t = yield* Timeline, lines = yield* t.read(0), clock = yield* TestClock.testClockWith((c) => Effect.succeed(c.currentTimeMillisUnsafe()));
  return worldAt(lines, (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), model, new Date(clock).toISOString() as Instant);
}).pipe(Effect.map((w) => { assert.deepEqual(w.broken, []); return w.own; }));
const s = (id: string) => stateNow.pipe(Effect.map((w) => w.get(id as NodeId)?.s));
const start = Effect.gen(function* () {
  yield* at(0);
  yield* admit(signed({ by: "ada", on: "budget/1", event: "open" }));
  yield* admit(signed({ by: "scout", event: "propose", set: { amount: 5 } }));
});

it("a person's act moves the node, and the receipt proves its line", Effect.gen(function* () {
  yield* start;
  const a = yield* admit(signed({ by: "ada", event: "approve", seen: 1 }));
  assert.deepEqual([a.seq, a.outcome], [3, { _tag: "moved", events: [{ guardsHeld: ["funded", "small"], overridden: [], timers: [] }] }]);
  assert.ok(receiptHolds(a.receipt, host.publicKey));
  assert.equal(shipped.at(-1), 3);
  assert.equal(yield* s("payment/1"), "approved");
}));

it("an envelope that holds a field no envelope has, or lacks one, lands nothing", Effect.gen(function* () {
  yield* start;
  const { accepts: _, ...less } = signed({ by: "ada", event: "approve", seen: 1 });
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1, raw: { more: 1 } as Partial<Envelope> })), "Unsigned");
  assert.equal(yield* no(less as Envelope), "Unsigned");
  assert.equal((yield* (yield* Timeline).read(0)).length, 2);
}));

it("a payload that is not its event's lands nothing", Effect.gen(function* () {
  const e = yield* admit(signed({ by: "scout", event: "propose", set: { amount: "5" } })).pipe(Effect.flip);
  assert.deepEqual(e._tag === "Refused" && [e.rule, e.message], ["no-event", "payment/1 cannot read this propose: an amount is a number"]);
  assert.equal((yield* (yield* Timeline).read(0)).length, 0);
}));

it("a signed envelope whose time is no instant, or whose part is no change, is refused and lands nothing", Effect.gen(function* () {
  for (const time of ["yesterday", "", "2026-01-01", "2026-01-01T00:00:00Z", "2026-01-01T01:00:00.000+01:00"]) assert.equal(yield* no(signed({ by: "ada", on: "budget/1", event: "open", raw: { time } })), "Unsigned");
  const part = { salt: "s", text: '{"set":{}}' }, digests = [partDigest(part)];
  assert.equal(yield* no(signed({ by: "ada", on: "budget/1", event: "open", raw: { payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts: [part] }) } })), "Unsigned");
  assert.equal((yield* (yield* Timeline).read(0)).length, 0);
}));

it("an agent's approval waits, a person's accept lands it once, and a second accept is refused (models/held-draft, twice)", Effect.gen(function* () {
  yield* start;
  assert.deepEqual(yield* says(signed({ by: "scout", event: "approve", seen: 1 })), [3, "held"]);
  assert.equal(yield* s("payment/1"), "draft");
  assert.deepEqual(yield* says(signed({ by: "ada", event: "approve", seen: 1, accepts: 3 })), [4, "moved"]);
  assert.equal(yield* no(signed({ by: "ben", event: "approve", seen: 2, accepts: 3 })), "DraftAnswered");
}));

it("an accept judged where it lands leaves a refused line, so the draft is answered (models/held-draft, blind)", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "scout", event: "approve", seen: 1 }));
  yield* admit(signed({ by: "ada", on: "budget/1", event: "close", seen: 1 }));
  assert.deepEqual(yield* says(signed({ by: "ada", event: "approve", seen: 1, accepts: 3 })), [5, "refused", "guard"]);
  assert.equal(yield* no(signed({ by: "ada", declines: 3 })), "DraftAnswered");
}));

it("a person rejects a draft, or its own agent withdraws it, and nobody else", Effect.gen(function* () {
  yield* start;
  for (let i = 0; i < 2; i++) yield* admit(signed({ by: "scout", event: "approve", seen: 1 }));
  assert.deepEqual(yield* says(signed({ by: "ada", declines: 3 })), [5, "refused", "rejected"]);
  for (const by of ["sync", "rover"]) assert.equal(yield* no(signed({ by, declines: 4 })), "authority");
  assert.deepEqual(yield* says(signed({ by: "scout", declines: 4 })), [6, "refused", "withdrawn"]);
  assert.equal(yield* no(signed({ by: "scout", declines: 2 })), "DraftAnswered");
}));

it("a person passes the one guard they name, with their reason, and replay lands in the same state", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "ada", on: "budget/1", event: "close", seen: 1 }));
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1 })), "guard");
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1, override: { guard: "other", reason: "x" } })), "guard");
  const override = { guard: "funded", reason: "the board agreed" };
  const a = yield* admit(signed({ by: "ada", event: "approve", seen: 1, override }));
  assert.deepEqual(a.outcome, { _tag: "moved", events: [{ guardsHeld: ["small"], overridden: [override], timers: [] }] });
  assert.equal(yield* s("payment/1"), "approved");
  yield* admit(signed({ by: "ada", on: "budget/2", event: "open" }));
  const b = yield* admit(signed({ by: "ada", on: "budget/2", event: "close", seen: 1, override }));
  assert.deepEqual(b.outcome, { _tag: "moved", events: [{ guardsHeld: [], overridden: [], timers: [] }] });
}));

it("a budget closed after an approval does not undo it on replay (replay-guard)", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "ada", event: "approve", seen: 1 }));
  yield* admit(signed({ by: "ada", on: "budget/1", event: "close", seen: 1 }));
  assert.equal(yield* s("payment/1"), "approved");
}));

it("an agent changes a draft, and what a person approved waits for a person, also inside a move (models/content-change, keepstate and carried)", Effect.gen(function* () {
  yield* start;
  assert.deepEqual(yield* says(signed({ by: "scout", event: "amend", seen: 1, set: { amount: 6 } })), [3, "moved"]);
  yield* admit(signed({ by: "ada", event: "approve", seen: 2 }));
  assert.equal(yield* no(signed({ by: "scout", event: "amend", seen: 3, set: { amount: 50 } })), "no-row");
  assert.deepEqual(yield* says(signed({ by: "scout", event: "revise", seen: 3, set: { amount: 50 } })), [5, "held"]);
  assert.deepEqual(yield* says(signed({ by: "scout", event: "send", seen: 3, set: { amount: 50 } })), [6, "held"]);
  yield* TestClock.adjust(120_000);
  assert.deepEqual(yield* says(signed({ by: "scout", event: "send", seen: 3 })), [7, "moved"]);
}));

it("a node's state and its content agree on a field taken away, and a move takes none away", Effect.gen(function* () {
  yield* start;
  const agree = Effect.gen(function* () {
    const lines = (yield* (yield* Timeline).read(0)).filter((l) => l.outcome._tag === "moved");
    const said = contentOf(lines.flatMap((l) => l.envelope.events.flatMap((e, i) => (e.node === "payment/1" ? [JSON.parse(JSON.parse(l.envelope.payload).parts[i].text) as Change] : []))));
    assert.deepEqual((yield* stateNow).get("payment/1" as NodeId)?.data, said);
    return said;
  });
  yield* admit(signed({ by: "scout", event: "amend", seen: 1, set: { note: "x", memo: "y" } }));
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 2, removed: ["note"] })), "no-event");
  assert.equal(yield* no(signed({ by: "sync", event: "seen", removed: ["note"] })), "no-event");
  yield* admit(signed({ by: "scout", event: "remind" }, [{ by: "scout", event: "amend", removed: ["note"] }]));
  assert.deepEqual(yield* agree, { amount: 5, memo: "y" });
  yield* admit(signed({ by: "scout", event: "amend", set: { memo: "z" }, removed: ["memo"] }));
  assert.deepEqual(yield* agree, { amount: 5, memo: "z" });
}));

it("a guard and a party read what an amendment changed", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "scout", event: "amend", set: { amount: 500 } }));
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 2 })), "guard");
}));

it("a system reports what it saw and decides nothing", Effect.gen(function* () {
  yield* start;
  assert.equal(yield* no(signed({ by: "sync", event: "remind" })), "authority");
  assert.equal(yield* no(signed({ by: "sync", event: "seen" })), "authority");
  assert.equal(yield* no(signed({ by: "sync", event: "lapse" })), "authority");
  assert.equal(yield* no(signed({ by: "scout", event: "settled" })), "no-row");
  yield* admit(signed({ by: "ada", event: "approve", seen: 1 }));
  yield* admit(signed({ by: "scout", event: "send" }));
  assert.equal(yield* no(signed({ by: "ben", event: "settled", seen: 3 })), "wrong-party");
  assert.deepEqual(yield* says(signed({ by: "sync", event: "settled", set: { on: "2026-01-02" } })), [5, "moved"]);
  assert.equal(yield* no(signed({ by: "ada", event: "revise", seen: 4, set: { amount: 9 } })), "no-row");
}));

it("a person who read an older version gets the act back (models/seen-by-signer, judgedagain)", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "scout", event: "amend", set: { amount: 50 } }));
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1 })), "SubjectMoved");
  yield* admit(signed({ by: "ben", event: "approve", seen: 2 }));
  // Told that it moved, not that an approved payment has no approve.
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 2 })), "SubjectMoved");
}));

it("the same signed act again gets its first answer, though its key was revoked since", Effect.gen(function* () {
  yield* start;
  const act = signed({ by: "ada", event: "approve", seen: 1, id: "once" });
  const first = yield* admit(act);
  revoked = new Set(["ada"]);
  revoked = new Set();
  yield* admit(signed({ by: "ada", event: "revise", seen: 2, set: { note: "x" } }));
  revoked = new Set(["ada"]);
  assert.deepEqual(yield* admit(act), first);
  assert.equal(yield* no({ ...act, signature: "forged" }), "Unsigned");
  assert.equal(yield* no(signed({ by: "ada", event: "send", seen: 2 })), "KeyInactive");
  revoked = new Set();
  assert.equal(yield* no(signed({ by: "ada", event: "propose", seen: 3, id: "once" })), "IdReused");
  assert.equal(yield* no({ ...signed({ by: "ada", event: "send", seen: 2 }), time: "2027-01-01T00:00:00.000Z" }), "Unsigned");
  assert.equal(yield* no({ ...signed({ by: "ada", event: "send", seen: 2 }), payload: signed({ by: "ada", event: "send", set: { amount: 9 } }).payload }), "Unsigned");
  assert.equal(yield* no(signed({ by: "ada", event: "send", seen: 2, source: "other-model" })), "Unsigned");
}));

it("another model's message that is refused still leaves a line, so the next one is not kept waiting (models/causal-order, norefusedline)", Effect.gen(function* () {
  yield* start;
  assert.deepEqual(yield* says(signed({ by: "sync", event: "settled", source: "bank", id: "bank:7" })), [3, "refused", "no-row"]);
  assert.deepEqual(yield* says(signed({ by: "sync", event: "settled", source: "bank", id: "bank:7" })), [3, "refused", "no-row"]);
  assert.equal((yield* (yield* Timeline).head).seq, 3);
}));

it("several events are one line, each judged after the one before, and one refusal refuses them all", Effect.gen(function* () {
  yield* at(0);
  const three: Ask[] = [{ by: "ada", event: "propose" }, { by: "ada", event: "approve" }];
  assert.equal(yield* no(signed(three[0]!, three.slice(1))), "guard");
  assert.deepEqual(yield* says(signed({ by: "ada", on: "budget/1", event: "open" }, three)), [1, "moved"]);
  assert.equal(yield* s("payment/1"), "approved");
}));

it("a sender over the limit is told when to try again, and no line is written", Effect.gen(function* () {
  yield* start;
  for (let i = 0; i < 5; i++) yield* admit(signed({ by: "scout", event: "amend", set: { amount: i } }));
  assert.equal(yield* no(signed({ by: "scout", event: "amend", set: { amount: 9 } })), "rate-limited");
  assert.equal(yield* no(signed({ by: "ada", event: "amend", seen: 6, set: { note: "x".repeat(5000) } })), "too-large");
  assert.equal((yield* (yield* Timeline).head).seq, 7);
}));

// Between the judgment and the append the clock passes the draft's thirty days.
it("the time judged at is the time recorded, so replay fires no timer the judgment did not see", Effect.gen(function* () {
  yield* start;
  yield* at(30 - 1 / day);
  yield* admit(signed({ by: "ada", event: "approve", seen: 1 }));
  assert.equal(yield* s("payment/1"), "approved");
}), (t) => ({ ...t, append: (j, x) => TestClock.adjust(1000).pipe(Effect.andThen(t.append(j, x))) as ReturnType<TimelineShape["append"]> }));

it("one span an admission names the node, the outcome and the rule", Effect.gen(function* () {
  yield* start;
  const { tracer, spans } = memoryTracer();
  yield* admit(signed({ by: "ada", event: "approve", seen: 1 })).pipe(Effect.withTracer(tracer));
  yield* no(signed({ by: "ada", event: "approve", seen: 2 })).pipe(Effect.withTracer(tracer));
  assert.deepEqual(spans.map((x) => [x.name, x.status, x.attributes["kernel.node"], x.attributes["kernel.outcome"], x.attributes["kernel.rule"]]),
    [["kernel/admit", "ok", "payment/1", "moved", undefined], ["kernel/admit", "error", "payment/1", "refused", "no-row"]]);
}));

it("the record time never goes back when the clock does", Effect.gen(function* () {
  yield* at(3);
  yield* admit(signed({ by: "ada", on: "budget/1", event: "open" }));
  yield* at(1);
  yield* admit(signed({ by: "scout", event: "propose" }));
  assert.deepEqual((yield* (yield* Timeline).read(0)).map((l) => l.recordedAt.slice(0, 10)), ["2026-01-04", "2026-01-04"]);
}));

it("an envelope that is not whole is refused", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "scout", event: "approve" }));
  const empty = signed({ by: "ada", declines: 3 });
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1, raw: { events: [], payload: empty.payload, payloadDigest: empty.payloadDigest } })), "no-event");
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1, raw: { declines: 3 } })), "no-event");
  assert.equal(yield* no(signed({ by: "ada", declines: 3, accepts: 3 })), "no-event");
  assert.equal(yield* no(signed({ by: "scout", event: "remind", accepts: 3 })), "authority");
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1, raw: { payload: empty.payload, payloadDigest: empty.payloadDigest } })), "Unsigned");
  const [first] = signed({ by: "ada", event: "approve", seen: 1 }).events;
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1, raw: { events: [{ ...first!, kind: "budget" }] } })), "unknown-kind");
  assert.equal(yield* no(signed({ by: "ada", on: "shop:order/1", event: "open" })), "extension-off");
  assert.equal(yield* no(signed({ by: "ada", event: "amend", seen: 1 })), "no-event");
}));

it("an event only the party a field names may fire", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "scout", event: "amend", set: { claim: { by: "scout" } } }));
  assert.deepEqual(yield* says(signed({ by: "rover", event: "assign" })), [4, "held"]);
  assert.deepEqual(yield* says(signed({ by: "scout", event: "assign" })), [5, "moved"]);
}));

it("a person who is not the party a field names is refused and leaves no draft", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "scout", event: "amend", set: { claim: { by: "ben" } } }));
  assert.equal(yield* no(signed({ by: "ada", event: "assign", seen: 2 })), "authority");
  assert.equal((yield* (yield* Timeline).head).seq, 3);
  assert.deepEqual(yield* says(signed({ by: "ben", event: "assign", seen: 2 })), [4, "moved"]);
}));

it("a draft that waits for a named party is answered by that party, and a stranger neither declines it nor closes it", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "scout", event: "amend", set: { claim: { by: "ben" } } }));
  for (const event of ["assign", "assign"]) assert.deepEqual((yield* says(signed({ by: "rover", event })))[1], "held");
  assert.equal(yield* no(signed({ by: "ada", declines: 4 })), "authority");
  assert.equal(yield* no(signed({ by: "ada", event: "assign", seen: 2, accepts: 4 })), "authority");
  // An accept that carries another move answers the draft all the same.
  assert.equal(yield* no(signed({ by: "ada", event: "remind", seen: 2, accepts: 4 })), "authority");
  assert.deepEqual(yield* says(signed({ by: "ben", event: "assign", seen: 2, accepts: 4 })), [6, "moved"]);
  assert.deepEqual(yield* says(signed({ by: "ben", declines: 5 })), [7, "refused", "rejected"]);
}));

it("what an event's own spec cannot read is refused with its reason, and never reaches a guard", Effect.gen(function* () {
  yield* start;
  const relate = (set: Fields) => signed({ by: "ada", on: "relation/1", event: "propose", set });
  assert.equal(yield* no(relate({ edge: "requires" })), "no-event");
  assert.equal(yield* no(relate({ edge: "requires", dependent: "part/a", on: "part/a", valid: null })), "no-event");
  assert.deepEqual(yield* says(relate({ edge: "requires", dependent: "part/a", on: "part/b", valid: null })), [3, "moved"]);
}));

it("a deadline stands as the line that started it recorded it, though its rule changed (models/replay-fix, gateonly)", Effect.gen(function* () {
  yield* start;
  const due = Date.parse("2026-01-31T00:00:00.000Z"), lines = yield* (yield* Timeline).read(0);
  assert.deepEqual(lines[1]!.outcome, { _tag: "moved", events: [{ guardsHeld: [], overridden: [], timers: [{ timer: "stale", due }] }] });
  assert.deepEqual((yield* admit(signed({ by: "scout", event: "remind" }))).outcome, { _tag: "moved", events: [{ guardsHeld: [], overridden: [], timers: [] }] });
  const later = describe({ ...payment, states: { ...payment.states, draft: { stage: "proposed", timers: [{ timer: "stale", fires: "lapse", due: () => "2030-01-01T00:00:00.000Z" as Instant }] } } });
  const read = worldAt(lines, () => [NONE], { ...model, kinds: new Map([...kinds, [later.id, later]]) }, "2026-02-01T00:00:00.000Z" as Instant);
  assert.equal(read.own.get("payment/1" as NodeId)?.s, "lapsed");
}));

it("writers at once all land, each judged at the line before it", Effect.gen(function* () {
  yield* start;
  const all = yield* Effect.forEach([1, 2, 3, 4, 5], (i) => admit(signed({ by: i % 2 ? "scout" : "rover", event: "amend", set: { [`n${i}`]: i } })), { concurrency: "unbounded" });
  assert.deepEqual(all.map((a) => a.seq).sort(), [3, 4, 5, 6, 7]);
  assert.deepEqual((yield* stateNow).get("payment/1" as NodeId)?.data, { amount: 5, n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 });
}), (t) => ({ ...t, append: (j, x) => Effect.yieldNow.pipe(Effect.andThen(t.append(j, x))) }));

let first = true;
it("a line that lands first sends the act back to be judged again, not to its signer (judge-at-head)", Effect.gen(function* () {
  yield* start;
  first = true;
  assert.equal(yield* no(signed({ by: "ada", event: "approve", seen: 1 })), "guard");
  assert.equal((yield* (yield* Timeline).head).seq, 3);
}), (t) => ({ ...t, append: (j, x) => {
  if (!first || j.envelope.events[0]?.event !== "approve") return t.append(j, x);
  first = false;
  const close = signed({ by: "ben", on: "budget/1", event: "close", seen: 1 });
  return t.append({ ...j, envelope: close, tableVersions: [kinds.get("budget" as KindId)!.machine], outcome: { _tag: "moved", events: [{ guardsHeld: [], overridden: [], timers: [] }] } }, x).pipe(Effect.andThen(t.append(j, x)));
} }));

// Each writer names only the nodes it read. What lands in between is on a node the judgment did not name.
const behind = (event: string, late: () => Envelope) => {
  let once = true;
  return (t: TimelineShape): TimelineShape => ({ ...t, append: (j, x) => {
    if (!once || j.envelope.events[0]?.event !== event) return t.append(j, x);
    once = false;
    const envelope = late();
    return t.append({ ...j, envelope, tableVersions: envelope.events.map((e) => kinds.get(e.kind as KindId)!.machine), outcome: { _tag: "moved", events: [{ guardsHeld: [], overridden: [], timers: [] }] } }, x).pipe(Effect.andThen(t.append(j, x)));
  } });
};
it("a part that breaks two steps away sends the start back, and it is refused (models/judge-at-head, twohops)", Effect.gen(function* () {
  yield* at(0);
  yield* admit(signed({ by: "ada", on: "part/c", event: "build" }));
  yield* admit(signed({ by: "ada", on: "part/b", event: "build", set: { needs: "part/c" } }));
  yield* admit(signed({ by: "ada", on: "part/a", event: "plan", set: { needs: "part/b" } }));
  assert.equal(yield* no(signed({ by: "ada", on: "part/a", event: "start", seen: 1 })), "guard");
  assert.deepEqual([yield* s("part/c"), yield* s("part/a")], ["broken", "ready"]);
}), behind("start", () => signed({ by: "ben", on: "part/c", event: "break", seen: 1 })));

it("a new edge to a part that is down sends the start back, and it is refused (models/judge-at-head, newedge)", Effect.gen(function* () {
  yield* at(0);
  yield* admit(signed({ by: "ada", on: "part/c", event: "plan" }));
  yield* admit(signed({ by: "ada", on: "part/a", event: "plan" }));
  yield* admit(signed({ by: "scout", on: "relation/1", event: "propose", set: { edge: "requires", dependent: "part/a", on: "part/c", valid: null } }));
  assert.equal(yield* no(signed({ by: "ada", on: "part/a", event: "start", seen: 1 })), "guard");
  assert.deepEqual([yield* s("relation/1"), yield* s("part/a")], ["active", "ready"]);
}), behind("start", () => signed({ by: "ben", on: "relation/1", event: "assert", seen: 1 })));

it("a line the store does not take is shipped to nobody and has no receipt (models/two-doors, sendfirst)", Effect.gen(function* () {
  shipped.length = 0;
  assert.equal(yield* no(signed({ by: "ada", on: "budget/1", event: "open" })), "StoreFailed");
  assert.deepEqual([shipped, (yield* (yield* Timeline).read(0)).length], [[], 0]);
}), (t) => ({ ...t, append: () => Effect.fail(new StoreFailed({ op: "append", cause: "the disk is full" })) }));

it("a line judged under a table this release does not have is never read under another, and nothing is judged on it (models/kind, nostamp)", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "ada", event: "approve", seen: 1 }));
  const later = (e: Envelope) => admit(e).pipe(Effect.provideService(KindRegistry, next), Effect.flip);
  assert.deepEqual(yield* later(signed({ by: "scout", event: "send" })), new Unreadable({ seq: 2, node: "payment/1", kind: "payment" }));
  assert.equal((yield* later(signed({ by: "ada", on: "budget/2", event: "open" })))._tag, "Unreadable");
  assert.equal((yield* (yield* Timeline).head).seq, 3);
  assert.equal(yield* s("payment/1"), "approved");
}));

it("a release that lists the table before goes on from where a person left the payment, and its lines name the new one", Effect.gen(function* () {
  yield* start;
  yield* admit(signed({ by: "ada", event: "approve", seen: 1 }));
  const listed = { ...payment, moves: payment.moves.map((m) => (m.on === "remind" ? { ...m, from: "approved" as const } : m)), earlier: { kind: payment as never, carry: ({ s, data }: { s: string; data: unknown }) => ({ s: s as "draft", data: data as Fields }) } };
  const after = yield* Effect.promise(() => Effect.runPromise(registryOf([{ product: "bank", words: [], kinds: [listed as unknown as AnyKind, budget as unknown as AnyKind] }])));
  const a = yield* admit(signed({ by: "scout", event: "remind" })).pipe(Effect.provideService(KindRegistry, after));
  assert.deepEqual([a.seq, a.outcome._tag], [4, "moved"]);
  const lines = yield* (yield* Timeline).read(0), read = worldAt(lines, () => [NONE], after, "2026-01-01T00:00:00.000Z" as Instant);
  assert.deepEqual([read.broken, read.own.get("payment/1" as NodeId)?.s], [[], "approved"]);
  assert.deepEqual(lines.slice(1).map((l) => l.tableVersions[0]), [kinds.get("payment" as KindId)!.machine, kinds.get("payment" as KindId)!.machine, after.kinds.get("payment" as KindId)!.machine]);
}));

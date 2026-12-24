// Durable work run whole: the real door, a timeline in memory, effect's own workflow engine, and a bank that counts.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Cause, Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { look } from "../client/index.ts";
import { Authority, Host } from "../door/door.ts";
import { none } from "../machine/kind-aspects.ts";
import type { Instant, KindId, NodeId, NodeKind, Parsed } from "../machine/machine.ts";
import { memoryTimeline } from "../ports/timeline-memory.ts";
import { memoryKeyring } from "../ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../ports/timeline.ts";
import { partDigest, payloadDigest, type Change, type Part } from "../reads/payload-parts.ts";
import { worldAt } from "../reads/world.ts";
import { KindRegistry, registryOf, type AnyKind } from "../registry/kind-registry.ts";
import { act, answerTo, layer, Lost, NotDone, perform, ProgramMissing, Runner, settle, processLayer } from "./durable.ts";
import { program } from "../runs/program.ts";
import { RUN, runNode, type RunKey } from "../runs/run-key.ts";
import type { RunData } from "../runs/run-kind.ts";

type Fields = Readonly<Record<string, unknown>>;
const parse = (raw: unknown): Parsed<Fields> => ({ ok: true, value: raw as Fields });
const row = { refuse_rule: null, parse } as const;
const day = 86_400_000;

const Transfer = program("bank/Transfer"), Remind = program("bank/Remind"), Heal = program("bank/Heal"), Audit = program("bank/Audit");
type Events = { propose: Fields; pay: Fields; heal: Fields; week: Fields; close: Fields };
const invoiceWith = (effects: NodeKind<"absent" | "open" | "paid", Fields, Events> extends infer K ? K extends { effects?: infer X } ? X : never : never): NodeKind<"absent" | "open" | "paid", Fields, Events> => ({
  id: "invoice" as KindId, source: "events",
  visibility: none("public-to-box"),
  states: {
    absent: { stage: "absent" }, paid: { stage: "done", absorbing: true },
    open: { stage: "open", timers: [{ timer: "weekly", fires: "week", due: (at) => new Date(Date.parse(at) + 7 * day).toISOString() as Instant }] },
  },
  initial: { s: "absent", data: {} },
  events: {
    propose: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "anyone writes an invoice" },
    pay: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "anyone sends an invoice's payment" },
    heal: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "anyone asks for a fix" },
    close: { ...row, class: "act", by: { who: "person" }, agent: "hold", why: "only a person closes an invoice" },
    week: { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "a week went by" },
  },
  moves: [
    { from: "absent", on: "propose", to: "open" }, { from: "open", on: "pay", to: "same" }, { from: "open", on: "heal", to: "same" },
    { from: "open", on: "week", to: "open" }, { from: "open", on: "close", to: "paid" },
  ],
  reduce: (data, e) => ({ ...data, ...e.payload }),
  effects,
});
const today = [
  { on: "pay", program: Transfer, bound: { seconds: 30 }, undo: "irreversible", approval: "person" },
  { on: "week", program: Remind, bound: { seconds: 30 }, undo: "reversible", approval: "none" },
  { on: "heal", program: Heal, bound: { seconds: 30 }, undo: "reversible", approval: "none" },
] as const;
const registryWith = (effects: Parameters<typeof invoiceWith>[0]) => Effect.runPromise(registryOf([
  { product: "bank", words: [], kinds: [invoiceWith(effects) as unknown as AnyKind] },
]));
const registry = await registryWith(today);

/** The world: what happened in it, and what it does when it is called. */
interface World { /** The last lines the host kept outside itself. */ shipped: number[]; /** The answer to an undo never comes. */ stuck: boolean; calls: string[]; money: number; hold: number; behave: Record<string, "ok" | "no" | "lost-after" | "lost-before" | "hangs" | "breaks">; says: Record<string, boolean | null | undefined>; during: Record<string, Effect.Effect<void>> }
const fresh = (): World => ({ shipped: [], stuck: false, calls: [], money: 0, hold: 0, behave: {}, says: {}, during: {} });
const call = (w: World, name: string, does: () => void) => Effect.gen(function* () {
  w.calls.push(name);
  const how = w.behave[name] ?? "ok";
  if (how === "no") return yield* new NotDone({ why: `${name} was declined` });
  if (how !== "lost-before") does();
  yield* w.during[name] ?? Effect.void;
  if (how === "hangs") return yield* Effect.never;
  if (how === "breaks") return yield* Effect.die("socket");
  if (how !== "ok") return yield* new Lost({ why: "the line dropped" });
});
const happened = (w: World, name: string, truth: () => boolean) => Effect.sync(() => { w.calls.push(`ask ${name}`); const s = w.says[name]; return s === undefined ? truth() : s; });

const signed = (e: Omit<Envelope, "payloadDigest" | "payload" | "traceparent" | "signature">, changes: readonly Change[]): Envelope => {
  const parts: Part[] = changes.map((c, i) => ({ salt: `${e.id}${i}`, text: JSON.stringify(c) })), digests = parts.map(partDigest);
  return { ...e, payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }), traceparent: null, signature: "x" };
};
let n = 0;
const by = (actor: string, event: string, o: { set?: Fields; on?: string; accepts?: number; declines?: number; seen?: number } = {}): Envelope => signed({
  id: `e${++n}`, source: "acme", time: "2026-01-01T00:00:00.000Z", actor, entryclass: actor === "ada" ? "act" : "draft",
  events: o.declines === undefined ? [{ node: o.on ?? "invoice/1", kind: (o.on ?? "invoice/1").split("/")[0]!, event, seen: o.seen ?? 99, override: null }] : [],
  accepts: o.accepts ?? null, declines: o.declines ?? null,
}, o.declines === undefined ? [{ set: o.set ?? {}, removed: [] }] : []);

/** Signs with the node as it stands, sends it through the door and starts what it owes. */
const say = ([actor, event, o = {}]: Parameters<typeof by>) => Effect.gen(function* () {
  const lines = yield* (yield* Timeline).read(0);
  return yield* act(by(actor, event, { ...o, seen: snapshotOf(lines).nodeSeq(o.on ?? "invoice/1") }));
});

const key = generateKeyPairSync("ed25519").privateKey;
/** A process: its engine, its tickets and its programs. Two processes over one store are a restart that lost the engine. */
const store = (w: World, alarms: (string | null)[], reg = registry) => Layer.mergeAll(
  Layer.succeed(Authority, { proves: () => Effect.void }), Layer.succeed(KindRegistry, reg),
  Layer.succeed(Host, { source: "acme", key, limits: { perSigner: { lines: 1000, windowSeconds: 60 }, envelopeBytes: 9000 }, keys: memoryKeyring(), ship: (seq) => Effect.sync(() => { w.shipped.push(seq); }) }),
  Layer.succeed(Runner, {
    sign: (r) => Effect.sync(() => signed({ id: r.id, source: r.source, time: r.time, actor: "runner", entryclass: "observation", events: r.events, accepts: null, declines: null }, r.changes)),
    alarm: (at) => Effect.sync(() => { alarms.push(at); }),
  }),
);
const programs = (w: World) => Layer.mergeAll(layer,
  perform(Transfer, Effect.fnUntraced(function* (_, step) {
    yield* step({ name: "hold", run: call(w, "hold", () => { w.hold++; }), happened: happened(w, "hold", () => w.hold > 0), undo: Effect.suspend(() => { w.calls.push("undo hold"); w.hold = 0; return w.stuck ? Effect.never : Effect.void; }) });
    yield* step({ name: "charge", run: call(w, "charge", () => { w.money++; }), happened: happened(w, "charge", () => w.money > 0), undo: "stays" });
    yield* step({ name: "receipt", run: call(w, "receipt", () => {}), happened: happened(w, "receipt", () => true), undo: "stays" });
  })),
  perform(Remind, (_, step) => step({ name: "email", run: call(w, "email", () => {}), happened: Effect.succeed(true), undo: "stays" })),
  perform(Audit, (_, step) => step({ name: "audit", run: call(w, "audit", () => {}), happened: Effect.succeed(true), undo: "stays" })),
  perform(Heal, Effect.fnUntraced(function* (k, step) {
    yield* step({ name: "draft", run: Effect.asVoid(Effect.orDie(say(["scout", "close"]))).pipe(Effect.provide(Layer.empty)) as never, happened: Effect.succeed(true), undo: "stays" });
    const lines = yield* (yield* Timeline).read(0).pipe(Effect.orDie);
    const answer = yield* answerTo(k.source, lines.find((l) => l.outcome._tag === "held")!.seq);
    w.calls.push(`answer ${answer.accepted}`);
  })) as never,
);
/** A failure with the whole cause in its message, because a tagged error has none of its own. */
const running = (body: Effect.Effect<void, unknown>) => Effect.runPromise(body.pipe(Effect.catchCause((c) => Effect.die(new Error(Cause.pretty(c))))));
const engine = () => Layer.mergeAll(layerMemory, processLayer);
const it = <R>(what: string, body: (w: World, alarms: (string | null)[]) => Effect.Effect<void, unknown, R>) => test(what, () => {
  const w = fresh(), alarms: (string | null)[] = [];
  const base = Layer.mergeAll(store(w, alarms), Layer.provideMerge(memoryTimeline(), TestClock.layer()));
  const all = Layer.provideMerge(programs(w), Layer.provideMerge(engine(), base));
  return running(body(w, alarms).pipe(Effect.provide(all as unknown as Layer.Layer<never>)) as Effect.Effect<void, unknown>);
});
/** Lets every fiber run until none has more to do now. */
/** Lets every fiber run until none has more to do. It counts turns of the event loop and no clock, so a busy machine changes nothing. */
const turn = Effect.promise(() => new Promise((r) => setTimeout(r, 0)));
const quiet = Effect.gen(function* () { for (let t = 0; t < 20; t++) { for (let i = 0; i < 40; i++) yield* Effect.yieldNow; yield* turn; } });
const later = (ms: number) => TestClock.adjust(ms).pipe(Effect.andThen(quiet));
const at0 = TestClock.setTime(Date.parse("2026-01-01T00:00:00.000Z"));
const runs = Effect.gen(function* () {
  const lines = yield* (yield* Timeline).read(0), reg = yield* KindRegistry;
  const now = yield* TestClock.testClockWith((c) => Effect.succeed(c.currentTimeMillisUnsafe()));
  const world = worldAt(lines, (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), reg, new Date(now).toISOString() as Instant);
  assert.deepEqual(world.broken, []);
  return [...world.own].filter(([id]) => id.startsWith(`${RUN}/`)).map(([id, s]) => ({ id: id as NodeId, s: s.s, data: s.data as RunData }));
});
const states = runs.pipe(Effect.map((r) => r.map((x) => x.s)));
const open = Effect.gen(function* () { yield* at0; yield* say(["ada", "propose"]); yield* quiet; });
const pay = say(["ada", "pay"]).pipe(Effect.andThen(quiet));

it("a line a person signed starts its program once, however often the host settles (models/side-effect, unkeyed)", (w) => Effect.gen(function* () {
  yield* open; yield* pay;
  for (let i = 0; i < 3; i++) { yield* settle(); yield* quiet; }
  assert.deepEqual([yield* states, w.calls, w.money], [["done"], ["hold", "charge", "receipt"], 1]);
}));

it("an agent's line starts nothing irreversible until a person approves the run, and the door refuses a start before it (models/side-effect, noapproval)", (w) => Effect.gen(function* () {
  yield* open; yield* say(["scout", "pay"]); yield* quiet;
  const [run] = yield* runs;
  assert.deepEqual([run!.s, w.calls, (yield* look({ actor: "ada", as: "act" })).node("invoice/1")?.causes], ["held", [], []]);
  yield* later(40 * day); yield* settle(); yield* quiet;
  assert.equal((yield* runs).find((r) => r.id === run!.id)!.s, "held");
  yield* say(["ada", "approve", { on: run!.id }]); yield* quiet;
  assert.deepEqual([(yield* runs).find((r) => r.id === run!.id)!.s, w.money], ["done", 1]);
}));

it("a person cancels a held run, and nothing was done", (w) => Effect.gen(function* () {
  yield* open; yield* say(["scout", "pay"]); yield* quiet;
  yield* say(["ada", "cancel", { on: (yield* runs)[0]!.id }]); yield* quiet;
  assert.deepEqual([yield* states, w.calls], [["cancelled"], []]);
}));

it("a lost answer is read back and never called again, and the program goes on (models/side-effect, blind)", (w) => Effect.gen(function* () {
  yield* open; w.behave = { charge: "lost-after" }; w.says["charge"] = null;
  yield* pay;
  assert.deepEqual([yield* states, w.money], [["reconciling"], 1]);
  yield* later(61_000);
  w.says = {};
  yield* later(3 * 60_000);
  assert.equal(w.calls.filter((c) => c === "charge").length, 1);
  assert.deepEqual([yield* states, w.money, w.calls.at(-1)], [["done"], 1, "receipt"]);
}));

it("a lost call that never happened fails the run, and the finished step before it is undone", (w) => Effect.gen(function* () {
  yield* open; w.behave = { charge: "lost-before" };
  yield* pay;
  const [run] = yield* runs;
  assert.deepEqual([run!.s, run!.data.stays, w.hold, w.money, w.calls], ["failed", [], 0, 0, ["hold", "charge", "ask charge", "undo hold"]]);
}));

it("a step that fails after one that stays says what still stands", (w) => Effect.gen(function* () {
  yield* open; w.behave = { receipt: "no" };
  yield* pay;
  const [run] = yield* runs;
  assert.deepEqual([run!.s, run!.data.stays, run!.data.why, w.hold, w.money], ["failed", ["charge"], "receipt was declined", 0, 1]);
}));

it("a call past its bound, and a call that breaks, are read back like any lost answer", (w) => Effect.gen(function* () {
  yield* open; w.behave = { hold: "breaks", charge: "hangs" };
  yield* pay;
  assert.deepEqual(yield* states, ["running"]);
  yield* later(31_000);
  assert.deepEqual([yield* states, w.money, w.calls], [["done"], 1, ["hold", "ask hold", "charge", "ask charge", "receipt"]]);
}));

it("a cancel stops the next step, undoes what can be undone and lists what stays (models/cancel, nocheck and nocomp)", (w) => Effect.gen(function* () {
  yield* open;
  const context = yield* Effect.context<never>();
  w.during["charge"] = Effect.gen(function* () { yield* say(["ada", "cancel", { on: (yield* runs)[0]!.id }]); }).pipe(Effect.orDie, Effect.provideContext(context)) as Effect.Effect<void>;
  yield* pay;
  const [run] = yield* runs;
  assert.deepEqual([run!.s, run!.data.stays, w.calls, w.hold], ["cancelled", ["charge"], ["hold", "charge", "undo hold"], 0]);
}));

it("a cancel while the world is being asked still stops the run", (w) => Effect.gen(function* () {
  yield* open; w.behave = { charge: "lost-after" }; w.says["charge"] = null;
  yield* pay;
  yield* say(["ada", "cancel", { on: (yield* runs)[0]!.id }]); yield* quiet;
  assert.deepEqual(yield* states, ["reconciling"]);
  w.says = {}; yield* later(61_000);
  const [run] = yield* runs;
  assert.deepEqual([run!.s, run!.data.stays, w.calls.includes("receipt"), w.hold], ["cancelled", ["charge"], false, 0]);
}));

it("each week is its own run, with no line between, and a second alarm finds the first (models/timer, unkeyed and nodue)", (w, alarms) => Effect.gen(function* () {
  yield* open;
  assert.equal(alarms.at(-1), "2026-01-08T00:00:00.000Z");
  yield* later(7 * day); yield* settle(); yield* quiet; yield* settle(); yield* quiet;
  assert.deepEqual([w.calls, alarms.at(-1)], [["email"], "2026-01-15T00:00:00.000Z"]);
  yield* later(7 * day); yield* settle(); yield* quiet;
  assert.deepEqual([w.calls, yield* states], [["email", "email"], ["done", "done"]]);
  // A host that slept through three weeks owes all three.
  yield* later(21 * day); yield* settle(); yield* quiet;
  assert.equal(w.calls.length, 5);
}));

it("a program waits on a person's answer to a draft for as long as it takes", (w) => Effect.gen(function* () {
  yield* open; yield* say(["scout", "heal"]); yield* quiet;
  yield* later(3 * day);
  assert.deepEqual(w.calls, []);
  const held = (yield* (yield* Timeline).read(0)).find((l) => l.outcome._tag === "held")!;
  yield* say(["ada", "close", { accepts: held.seq }]); yield* quiet;
  assert.deepEqual(w.calls, ["answer true"]);
}));

test("an engine that lost its memory asks the world about every step and calls nothing again (models/outside-work, nodoubt and askfirst)", () => {
  const w = fresh(), alarms: (string | null)[] = [];
  const base = Layer.mergeAll(store(w, alarms), Layer.provideMerge(memoryTimeline(), TestClock.layer()));
  const process = <A, E, R>(body: Effect.Effect<A, E, R>) => body.pipe(Effect.provide(Layer.provideMerge(programs(w), engine()) as unknown as Layer.Layer<never>));
  return running(Effect.gen(function* () {
    w.behave = { charge: "hangs" };
    yield* process(open.pipe(Effect.andThen(pay)));
    assert.deepEqual([yield* states, w.money], [["running"], 1]);
    w.behave = {}; w.calls = [];
    yield* process(settle().pipe(Effect.andThen(quiet)));
    assert.deepEqual([yield* states, w.money, w.calls], [["done"], 1, ["ask hold", "ask charge", "ask receipt"]]);
    // It forgets twice, the second time after it had gone on, and once more while a person's cancel was waiting.
    w.calls = []; w.money = 0; w.hold = 0; w.behave = { charge: "hangs" };
    yield* process(say(["ada", "pay"]).pipe(Effect.andThen(quiet)));
    w.behave = {}; w.says["receipt"] = null; // the world does not say yet
    yield* process(settle().pipe(Effect.andThen(quiet)));
    yield* process(settle().pipe(Effect.andThen(quiet)));
    const last = (yield* runs)[1]!;
    assert.equal(last.s, "reconciling");
    w.says["receipt"] = false;
    yield* process(say(["ada", "cancel", { on: last.id }]).pipe(Effect.andThen(quiet)));
    assert.deepEqual([(yield* runs)[1]!.s, (yield* runs)[1]!.data.stays, w.money, w.calls.filter((c) => !c.startsWith("ask"))], ["cancelled", ["charge"], 1, ["hold", "charge", "undo hold"]]);
    // And while it was undoing: the hold is gone by then, and the charge that stands is still named.
    w.calls = []; w.money = 0; w.hold = 0; w.says = {}; w.behave = { receipt: "no" }; w.stuck = true;
    yield* process(say(["ada", "pay"]).pipe(Effect.andThen(quiet)));
    assert.deepEqual([(yield* runs)[2]!.s, w.hold], ["running", 0]);
    w.stuck = false; w.says["receipt"] = false;
    yield* process(settle().pipe(Effect.andThen(quiet)));
    assert.deepEqual([(yield* runs)[2]!.s, (yield* runs)[2]!.data.stays, w.money], ["failed", ["charge"], 1]);
  }).pipe(Effect.provide(base)) as Effect.Effect<void>);
});

test("an engine that lost its memory while a run was held still starts it once it is approved", () => {
  const w = fresh(), base = Layer.mergeAll(store(w, []), Layer.provideMerge(memoryTimeline(), TestClock.layer()));
  const process = <A, E, R>(body: Effect.Effect<A, E, R>) => body.pipe(Effect.provide(Layer.provideMerge(programs(w), engine()) as unknown as Layer.Layer<never>));
  return running(Effect.gen(function* () {
    yield* process(open.pipe(Effect.andThen(say(["scout", "pay"])), Effect.andThen(quiet)));
    const [run] = yield* runs;
    assert.equal(run!.s, "held");
    yield* process(say(["ada", "approve", { on: run!.id }]).pipe(Effect.andThen(quiet)));
    assert.deepEqual([yield* states, w.calls], [["done"], ["hold", "charge", "receipt"]]);
  }).pipe(Effect.provide(base)) as Effect.Effect<void>);
});

test("a release that adds an effect starts nothing for the lines before it", async () => {
  const w = fresh(), alarms: (string | null)[] = [], next = await registryWith([...today, { on: "propose", program: Audit, bound: { seconds: 5 }, undo: "reversible", approval: "none" }]);
  const shared = Layer.provideMerge(memoryTimeline(), TestClock.layer());
  const under = <A, E, R>(reg: typeof registry, body: Effect.Effect<A, E, R>) => body.pipe(Effect.provide(Layer.provideMerge(programs(w), Layer.provideMerge(engine(), store(w, alarms, reg))) as unknown as Layer.Layer<never>));
  await running(Effect.gen(function* () {
    yield* under(registry, open);
    yield* under(next, settle().pipe(Effect.andThen(quiet)));
    assert.deepEqual(w.calls, []);
    yield* under(next, say(["ada", "propose", { on: "invoice/2" }]).pipe(Effect.andThen(quiet)));
    assert.deepEqual(w.calls, ["audit"]);
  }).pipe(Effect.provide(shared)) as Effect.Effect<void>);
});

it("a person rejects the draft a program waits on, and the program hears it", (w) => Effect.gen(function* () {
  yield* open; yield* say(["ada", "heal"]); yield* quiet;
  const held = (yield* (yield* Timeline).read(0)).find((l) => l.outcome._tag === "held")!;
  yield* act(by("ada", "close", { declines: held.seq })); yield* quiet;
  assert.deepEqual([yield* states, w.calls], [["done"], ["answer false"]]);
}));

it("the alarm is set to the earliest date any node waits on, and the last line is kept outside the host each time", (w, alarms) => Effect.gen(function* () {
  yield* open; yield* later(day); yield* say(["ada", "propose", { on: "invoice/2" }]);
  assert.equal(alarms.at(-1), "2026-01-08T00:00:00.000Z");
  w.shipped = [];
  yield* settle();
  assert.deepEqual(w.shipped, [2]);
}));

it("the door refuses to start a run that waits for a person, also before it says it is held", () => Effect.gen(function* () {
  yield* open;
  const lines = yield* (yield* Timeline).read(0);
  const key: RunKey = { source: "acme", node: "invoice/1" as NodeId, program: "bank/Transfer", cause: { _tag: "Line", envelope: lines[0]!.envelope.id, index: 0 }, table: lines[0]!.tableVersions[0]! };
  const report = (event: string, set: Fields) => act(signed({ id: `r/${event}`, source: "acme", time: "2026-01-01T00:00:00.000Z", actor: "runner", entryclass: "observation", accepts: null, declines: null, events: [{ node: runNode(key), kind: RUN, event, seen: 0, override: null }] }, [{ set, removed: [] }]));
  yield* report("owe", { key, needs_person: true, approved: false });
  assert.match(String(yield* Effect.flip(report("start", {}))), /a person has not approved it/);
}));

test("a new engine asks nothing about a finished run, and undoes no step the world says did not happen", () => {
  const w = fresh(), base = Layer.mergeAll(store(w, []), Layer.provideMerge(memoryTimeline(), TestClock.layer()));
  const process = <A, E, R>(body: Effect.Effect<A, E, R>) => body.pipe(Effect.provide(Layer.provideMerge(programs(w), engine()) as unknown as Layer.Layer<never>));
  return running(Effect.gen(function* () {
    yield* process(open.pipe(Effect.andThen(pay)));
    assert.deepEqual(yield* states, ["done"]);
    w.calls = [];
    yield* process(settle().pipe(Effect.andThen(quiet)));
    assert.deepEqual(w.calls, []);
    w.behave = { hold: "hangs" }; w.says = { hold: false };
    yield* process(pay);
    w.calls = [];
    yield* process(settle().pipe(Effect.andThen(quiet)));
    assert.deepEqual([yield* states, w.calls], [["done", "failed"], ["ask hold", "ask charge", "ask receipt"]]);
  }).pipe(Effect.provide(base)) as Effect.Effect<void>);
});

test("a timeline that owes a program this release does not have says which, and starts nothing", async () => {
  const w = fresh(), without = await registryWith(none("no-outside-world"));
  const shared = Layer.provideMerge(memoryTimeline(), TestClock.layer());
  const under = <A, E, R>(reg: typeof registry, body: Effect.Effect<A, E, R>) => body.pipe(Effect.provide(Layer.provideMerge(programs(w), Layer.provideMerge(engine(), store(w, [], reg))) as unknown as Layer.Layer<never>));
  await running(Effect.gen(function* () {
    w.behave = { hold: "hangs" };
    yield* under(registry, open.pipe(Effect.andThen(pay)));
    const missing = yield* Effect.flip(under(without, settle()));
    assert.deepEqual(missing, new ProgramMissing({ program: "bank/Transfer", node: "invoice/1" as NodeId }));
  }).pipe(Effect.provide(shared)) as Effect.Effect<void>);
});

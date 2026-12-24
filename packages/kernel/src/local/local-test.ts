// A whole model in one process: who it lets sign, what one reader is shown of it, and that its deadlines and its work run with nobody asking.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect, Fiber, Layer, Stream } from "effect";
import { TestClock } from "effect/testing";
import { act, localModel, look, perform, producer, program, sign, watch, type AnyKind, type Ask, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type Parsed, type Reader, type Signer } from "../index.ts";
import { memoryTimeline } from "../ports/timeline-memory.ts";
import { Timeline, type Line } from "../ports/timeline.ts";
import { registryOf } from "../registry/kind-registry.ts";

type Data = Readonly<Record<string, unknown>>;
const parse = (raw: unknown): Parsed<Data> => ({ ok: true, value: raw as Data }), days = (n: number) => (at: Instant) => new Date(Date.parse(at) + n * 86_400_000).toISOString() as Instant;
const anyone = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone may", parse } as const, clocked = { ...anyone, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" } as const;
const Call = program("desk/Call");
/** A letter its writer may read, and whoever it is to. Unanswered it is chased after a day, which starts a call, and dropped after two. */
const letter: NodeKind<"absent" | "sent" | "dropped", Data, Record<"send" | "note" | "chase" | "drop", Data>> = {
  id: "letter" as KindId, source: "events", joinable: true,
  visibility: { node: { who: "party", field: "with[]" as FieldPath }, history: { who: "party", field: "with[]" as FieldPath }, fields: { price: { who: "party", field: "owner" as FieldPath } } },
  states: { absent: { stage: "absent" }, sent: { stage: "open", timers: [{ timer: "drop", fires: "drop", due: days(2) }, { timer: "chase", fires: "chase", due: days(1) }] }, dropped: { stage: "gone" } },
  initial: { s: "absent", data: {} }, events: { send: { ...anyone, by: { who: "person" } }, note: anyone, chase: clocked, drop: clocked },
  moves: [{ from: "absent", on: "send", to: "sent" }, { from: ["sent", "dropped"], on: "note", to: "same" }, { from: "sent", on: "chase", to: "same" }, { from: "sent", on: "drop", to: "dropped" }],
  reduce: (d, e) => ({ ...d, ...e.payload }), produces: producer(["requires"], () => []),
  effects: [{ on: "chase", program: Call, bound: { seconds: 60 }, undo: "compensated", approval: "none" }],
};
const names = { ada: "act", ben: "act", scout: "draft", rover: "draft" } as const;
type Who = keyof typeof names;
const pairs = new Map([...Object.keys(names), "spare", "stranger"].map((n) => [n, generateKeyPairSync("ed25519")]));
const signer = (actor: string, as: Signer["as"], key = actor): Signer => ({ actor, as, key: pairs.get(key)!.privateKey }), reader = (actor: Who): Reader => ({ actor, as: names[actor] }) as Reader;
let calls = 0;
const model = (timeline?: ReturnType<typeof memoryTimeline>) => localModel({
  source: "desk", products: [{ product: "desk", words: [], kinds: [letter as unknown as AnyKind] }], ...(timeline ? { timeline } : {}),
  programs: perform(Call, () => Effect.sync(() => { calls++; })),
  signers: [...Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey })), { actor: "ada", as: "act", publicKey: pairs.get("spare")!.publicKey }],
});
type All = Layer.Success<ReturnType<typeof model>>;
/** Moves the clock, then lets what that woke run until it rests. */
const pass = (wait: Parameters<typeof TestClock.adjust>[0]) => Effect.andThen(TestClock.adjust(wait), Effect.replicateEffect(Effect.yieldNow, 500, { discard: true }));
const START = Date.parse("2026-01-01T00:00:00.000Z");
const run = (body: Effect.Effect<void, unknown, All>, timeline?: ReturnType<typeof memoryTimeline>, from = START) =>
  Effect.runPromise(Effect.andThen(TestClock.setTime(from), body.pipe(Effect.provide(model(timeline)))).pipe(Effect.provide(TestClock.layer())) as Effect.Effect<void, unknown>);
const it = (what: string, body: Effect.Effect<void, unknown, All>) => test(what, () => run(body));
const put = Effect.fnUntraced(function* (by: Signer, asks: readonly Ask[]) {
  const lines = yield* (yield* Timeline).lines, seen = (node: string) => lines.findLast((l) => l.nodeSeqs[node] !== undefined)?.nodeSeqs[node] ?? 0;
  return yield* act(yield* sign(by, { source: "desk", events: asks.map((a) => ({ seen: seen(a.node), ...a })) })).pipe(Effect.map((a): string => a.outcome._tag), Effect.catch((e) => Effect.succeed(`${e._tag}: ${(e as { why?: string }).why ?? e.message}`)));
});
const say = (who: Who, ...asks: readonly Ask[]) => put(signer(who, names[who]), asks);
const A = "letter/a", B = "letter/b", send = (node: string, set: Data = {}): Ask => ({ node, event: "send", set: { owner: "ada", with: ["ada"], ...set } });

it("only a known actor signs, as the class they are, with one of their own keys", Effect.gen(function* () {
  assert.equal(yield* put(signer("ada", "act", "stranger"), [send(A)]), "Unsigned: the signature is not theirs");
  assert.equal(yield* put(signer("scout", "act"), [send(A)]), "Unsigned: nobody here signs act as scout");
  assert.equal(yield* put(signer("ada", "act", "ben"), [send(A)]), "Unsigned: the signature is not theirs");
  assert.equal(yield* put(signer("ada", "act", "spare"), [send(A)]), "moved");
  assert.equal(yield* say("ada", send(B)), "moved");
}));

it("deadlines ring in turn and the work one starts is done, with nobody asking", Effect.gen(function* () {
  calls = 0;
  yield* say("ada", send(A));
  const s = Effect.map(look(reader("ada")), (v) => [v.node(A)!.s, v.node(A)!.due, calls]);
  assert.deepEqual(yield* s, ["sent", "2026-01-02T00:00:00.000Z", 0]);
  yield* pass("12 hours"); yield* say("ada", send(B));
  yield* pass("12 hours"); yield* pass("1 second");
  assert.deepEqual(yield* s, ["sent", "2026-01-03T00:00:00.000Z", 1]);
  yield* pass("12 hours"); yield* pass("1 second");
  assert.equal(calls, 2);
  yield* pass("2 days");
  assert.deepEqual(yield* s, ["dropped", null, 2]);
}));

test("a model that starts again does what came due while it was down", async () => {
  let kept: readonly Line[] = [];
  await run(Effect.gen(function* () { yield* say("ada", send(A)); kept = yield* (yield* Timeline).lines; }));
  calls = 0;
  await run(Effect.gen(function* () { yield* pass("1 second"); assert.equal(calls, 1); }), memoryTimeline(kept), START + 1.5 * 86_400_000);
  // Lines somebody changed are read by nobody.
  const torn = kept.map((l, i) => (i === 0 ? { ...l, recordedAt: "2026-01-01T00:00:00.001Z" } : l));
  const read = await Effect.runPromise(Effect.flatMap(Timeline, (t) => t.read(0)).pipe(Effect.flip, Effect.provide(memoryTimeline(torn))));
  assert.deepEqual([read._tag, (read as { seq?: number }).seq], ["ChainBroken", 1]);
});

it("a draft is shown to whoever may read all it is about, and to the agent that wrote it", Effect.gen(function* () {
  yield* say("ada", send(A, { with: ["ada", "ben"] })); yield* say("ada", send(B, { with: ["ada", "ben"], owner: "ben" }));
  yield* say("scout", { node: A, event: "note", set: { x: 1 } }, { node: B, event: "note", set: { x: 1 } });
  yield* say("scout", { node: B, event: "note", set: { x: 2 } });
  const drafts = (r: Reader | null) => Effect.map(look(r), (v) => v.waiting.map((w) => w.seq));
  assert.deepEqual([yield* drafts(reader("ada")), yield* drafts(reader("ben")), yield* drafts(reader("scout")), yield* drafts(reader("rover")), yield* drafts({ actor: "scout", as: "act" } as Reader), yield* drafts(null)], [[], [4], [3, 4], [], [], []]);
  yield* say("ada", { node: A, event: "note" });
  assert.deepEqual((yield* look(reader("scout"))).waiting.map((w) => w.stale), [true, false]);
}));

it("two nodes are compared for whoever may read all of both, and what moved a joined one is told with the kept one's", Effect.gen(function* () {
  const both = { with: ["ada", "ben"] };
  yield* say("ada", send(A, both)); yield* say("ada", send(B, both)); yield* say("ada", send("letter/c", { ...both, owner: "ben" }));
  const v = yield* look(reader("ada"));
  assert.deepEqual([v.asOne(A, B) === null, v.asOne(A, "letter/c"), v.asOne("letter/c", A)], [false, null, null]);
  yield* say("ada", { node: "same/s", event: "propose", set: { kept: A, other: B, why: "sent twice" } });
  assert.equal(yield* say("ada", { node: "same/s", event: "join", set: { ...v.asOne(A, B)! } }), "moved");
  const after = yield* look(reader("ada"));
  assert.deepEqual([after.node(B)?.id, after.node("letter/z"), after.node("nonsense"), after.nodes("no-such-kind")], [A, null, null, []]);
  assert.deepEqual([after.history(A), after.history("letter/c"), after.history("letter/z")].map((h) => h.map((x) => x.node)), [[A, B], ["letter/c"], []]);
  assert.deepEqual((yield* look(null)).history(A), []);
  assert.equal(after.own.get(A as NodeId)?.s, "sent");
}));

it("a watch gives what is there and then each change, and rests between", Effect.gen(function* () {
  yield* say("ada", send(A));
  const got: string[] = []; let looks = 0;
  const watching = yield* Effect.forkChild(watch(reader("ada"), (v) => { looks++; return v.node(A)?.s ?? "nothing"; }).pipe(Stream.runForEach((s) => Effect.sync(() => { got.push(s); }))));
  yield* pass("1 hour");
  assert.deepEqual([got, looks], [["sent"], 1]);
  yield* say("ada", send(B)); yield* pass("1 hour");
  assert.deepEqual([got, looks], [["sent"], 2]);
  yield* pass("3 days");
  assert.deepEqual(got, ["sent", "dropped"]);
  yield* Fiber.interrupt(watching);
}));

test("an actor holds a right when any one product says so", async () => {
  const kinds: readonly AnyKind[] = [], of = (...says: boolean[]) => Effect.runPromise(registryOf(says.map((yes, i) => ({ product: `p${i}`, words: [], kinds, holds: () => yes }))));
  const holds = async (...says: boolean[]) => (await of(...says)).holds("r", { kind: "agent", id: "scout", session: null }, () => []);
  assert.deepEqual([await holds(false, true), await holds(true, false), await holds(false, false), await holds()], [true, true, false, false]);
});

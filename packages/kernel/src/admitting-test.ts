// What the door does around the judgment: who signed, what an id sent twice gets, what waits, what is kept, and what a trace says. Each case is a rule that could be left out with every other test passing.
import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";
import test from "node:test";
import { Effect, Fiber, Layer, Ref } from "effect";
import { TestClock } from "effect/testing";
import { look, sign, type Ask, type Signer } from "./client/index.ts";
import { producer, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type Parsed } from "./machine/machine.ts";
import { memoryTimeline } from "./ports/timeline-memory.ts";
import { signedBytes, snapshotOf, StoreFailed, Timeline, type Envelope } from "./ports/timeline.ts";
import { memoryTracer } from "./ports/tracer.ts";
import { KindRegistry, type AnyKind } from "./registry/kind-registry.ts";
import { program } from "./runs/program.ts";
import { admit, Authority, checkSaved, Host, keepChecked, modelAt, Unsigned, type Finding, type HostShape } from "./door/door.ts";
import { forget, savedIn, writeWhenDue, type SavedStore } from "./door/saved.ts";

type Data = Readonly<Record<string, unknown>>;
const row = { refuse_rule: null, why: "a rule", agent: "hold", parse: (raw: unknown): Parsed<Data> => ({ ok: true, value: raw as Data }) } as const;
const later = (days: number) => (at: Instant) => new Date(Date.parse(at) + days * 86_400_000).toISOString() as Instant;
/** Somebody a business knows, whom their keeper alone may join to another. Trusting them starts work, and so does a day of silence, but not a day more. */
const contact: NodeKind<"absent" | "known" | "trusted", Data, Record<"meet" | "trust" | "quiet" | "silent" | "join" | "file", Data>> = {
  id: "contact" as KindId, source: "events", keepers: "owner" as FieldPath, joinable: true,
  states: { absent: { stage: "absent" }, trusted: { stage: "done" }, known: { stage: "open", timers: [{ timer: "day", fires: "quiet", due: later(1) }, { timer: "two", fires: "silent", due: later(2) }] } },
  initial: { s: "absent", data: {} },
  events: {
    meet: { ...row, class: "act", by: { who: "anyone" } }, trust: { ...row, class: "act", by: { who: "anyone" } }, join: { ...row, class: "act", by: { who: "anyone" } },
    file: { ...row, class: "act", by: { who: "person" }, right: "filing" },
    quiet: { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" }, silent: { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" },
  },
  moves: [{ from: "absent", on: "meet", to: "known" }, { from: "known", on: "trust", to: "trusted" }, ...(["join", "file", "quiet", "silent"] as const).map((on) => ({ from: "known" as const, on, to: "same" as const }))],
  reduce: (data, e) => ({ ...data, ...e.payload, ...(e.payload["at"] ? { gone: undefined } : {}) }),
  effects: [{ on: "trust", program: program("contact/Greet"), bound: { seconds: 1 }, undo: "compensated", approval: "none" }, { on: "quiet", program: program("contact/Call"), bound: { seconds: 1 }, undo: "compensated", approval: "none" }],
  produces: producer(["requires"], ({ data }) => (typeof data["needs"] === "string" ? [{ kind: "requires", on: data["needs"] as NodeId, at: "needs" as FieldPath }] : [])),
};
/** Nobody keeps a place, so anyone says that two are one. */
const { keepers: _, produces: _p, ...open } = contact, place = { ...open, id: "place" as KindId };
const products = [{ product: "book", words: [], kinds: [contact, place] as unknown as AnyKind[], holds: () => true }];
const as = { ada: "act", mal: "act", scout: "draft", rover: "draft", sync: "observation" } as const;
type Who = keyof typeof as;
const keys = new Map(Object.keys(as).map((n) => [n, generateKeyPairSync("ed25519")])), key = generateKeyPairSync("ed25519").privateKey;
const signer = (who: Who): Signer => ({ actor: who, as: as[who], key: keys.get(who)!.privateKey });
const proves = (e: Envelope) => (verify(null, Buffer.from(signedBytes(e)), keys.get(e.actor)!.publicKey, Buffer.from(e.signature, "base64")) ? Effect.void : Effect.fail(new Unsigned({ actor: e.actor, why: "not theirs" })));
/** The parts whose keys were destroyed, by their text. */
let gone: (text: string) => boolean = () => false;
let opens = 0;
const world = (over: Partial<HostShape> = {}, timeline = memoryTimeline()) => Layer.mergeAll(timeline, TestClock.layer(), KindRegistry.layer(products), Layer.succeed(Authority, { proves }), Layer.succeed(Host, {
  source: "acme", key, limits: { perSigner: { lines: 100, windowSeconds: 60 }, envelopeBytes: 10_000 }, ship: () => Effect.void, ...over,
  open: (payload) => Effect.sync(() => { opens++; const { digests, parts } = JSON.parse(payload) as { digests: string[]; parts: { text: string }[] }; return { digests, parts: parts.map((p) => (gone(p.text) ? null : p)) as never }; }),
}));
type All = Layer.Success<ReturnType<typeof world>>;
const it = (what: string, body: Effect.Effect<void, unknown, All>, over?: Partial<HostShape>) =>
  test(what, () => { gone = () => false; return Effect.runPromise(Effect.andThen(TestClock.setTime(Date.parse("2026-01-01T00:00:00.000Z")), body).pipe(Effect.provide(world(over)))); });
const days = (n: number) => TestClock.adjust(`${n * 24} hours`);

const seenOf = Effect.fnUntraced(function* (node: string) { return snapshotOf(yield* (yield* Timeline).lines).nodeSeq(node); });
const envelope = Effect.fnUntraced(function* (who: Who, asks: readonly Ask[], more: { accepts?: number; id?: string; time?: string; source?: string } = {}) {
  const events = yield* Effect.forEach(asks, Effect.fnUntraced(function* (a: Ask) { return { seen: yield* seenOf(a.node), ...a }; }));
  return yield* sign(signer(who), { source: "acme", events, ...more });
});
const no = (e: { readonly _tag: string }): string => { const x = e as { _tag: string; rule?: string; message?: string; why?: string }; return x._tag === "Refused" ? `${x.rule}: ${x.message}` : `${x._tag}: ${x.why ?? ""}`; };
const put = (e: Envelope) => admit(e).pipe(Effect.map((a): string => (a.outcome._tag === "refused" ? `line ${a.outcome.rule}` : a.outcome._tag)), Effect.catch((x) => Effect.succeed(no(x as never))));
const say = (who: Who, ...asks: readonly Ask[]) => Effect.flatMap(envelope(who, asks), put);
const declines = (who: Who, seq: number) => Effect.flatMap(sign(signer(who), { source: "acme", declines: seq }), put);
const A = "contact/a", B = "contact/b", C = "contact/c";
const meet = (node: string, set: Data = {}): Ask => ({ node, event: "meet", set: { owner: "ada", ...set } });
const model = Effect.gen(function* () { return yield* modelAt(yield* (yield* Timeline).lines, new Date(yield* Effect.clockWith((c) => c.currentTimeMillis)).toISOString() as Instant); });
const data = (id: string) => Effect.map(model, (w) => w.own.get(id as NodeId)?.data as Data);

it("a day no calendar has is not taken", Effect.gen(function* () {
  for (const time of ["2026-02-30T00:00:00.000Z", "2026-13-01T00:00:00.000Z"]) assert.match(yield* put(yield* envelope("ada", [meet(A)], { time })), /^Unsigned: its time is/, time);
}));

it("an old signature on another act answers nothing of the old one", Effect.gen(function* () {
  const first = yield* envelope("ada", [meet(A)], { id: "one" });
  assert.equal(yield* put(first), "moved");
  assert.match(yield* put({ ...first, time: "2026-01-02T00:00:00.000Z" }), /^Unsigned: not theirs/);
}));

it("an act with a part nobody can open is not taken", Effect.gen(function* () {
  gone = () => true;
  assert.match(yield* say("ada", meet(A)), /^Unsigned: the payload does not hold one readable part/);
}));

it("another model's report of a kind this one lacks is a line, and says it was read by no table", Effect.gen(function* () {
  assert.equal(yield* put(yield* envelope("sync", [{ node: "ship/1", event: "sail" }], { source: "elsewhere" })), "line unknown-kind");
  assert.deepEqual((yield* (yield* Timeline).lines)[0]?.tableVersions, [""]);
}));

it("an agent withdraws its own draft about what another keeps, and no other agent's", Effect.gen(function* () {
  yield* say("ada", meet(A));
  assert.equal(yield* say("scout", { node: A, event: "amend", set: { name: "x" } }), "held");
  assert.match(yield* declines("rover", 2), /^authority: only the agent that drafted it/);
  assert.equal(yield* declines("scout", 2), "line withdrawn");
}));

it("a draft of which any part was erased is shown without what it asks, and can still be declined", Effect.gen(function* () {
  yield* say("ada", meet(A));
  yield* say("scout", { node: A, event: "amend", set: { name: "secret" } }, { node: A, event: "amend", set: { x: 1 } });
  const asks = Effect.map(look({ actor: "ada", as: "act" }), (v) => v.waiting.map((w) => w.asks?.length ?? null));
  assert.deepEqual(yield* asks, [2]);
  gone = (text) => text.includes("secret");
  assert.deepEqual(yield* asks, [null]);
  assert.equal(yield* declines("ada", 2), "line rejected");
}));

it("an agent with a right decides on what it read, and on nothing older", Effect.gen(function* () {
  yield* say("ada", meet(A));
  assert.equal(yield* say("scout", { node: A, event: "file" }), "moved");
  assert.match(yield* say("scout", { node: A, event: "file", seen: 1 }), /^SubjectMoved/);
}));

it("a refusal says when to ask again where there is a when, and a trace says why it was one", Effect.gen(function* () {
  const { tracer, spans } = memoryTracer(), traced = (e: Envelope) => admit(e).pipe(Effect.withTracer(tracer));
  const last = () => spans.filter((s) => s.name === "kernel/admit").at(-1)!.attributes;
  const nothing = yield* Effect.flip(traced(yield* envelope("ada", [])));
  assert.deepEqual([last()["kernel.rule"], last()["kernel.node"], "hint" in nothing], ["no-event", null, false]);
  yield* traced(yield* envelope("ada", [meet(A)]));
  assert.deepEqual([last()["kernel.outcome"], last()["kernel.node"], "kernel.rule" in last()], ["moved", A, false]);
  yield* traced(yield* envelope("scout", [{ node: A, event: "amend", set: { name: "x" } }]));
  yield* traced(yield* sign(signer("ada"), { source: "acme", declines: 2 }));
  assert.deepEqual([last()["kernel.outcome"], last()["kernel.rule"], last()["kernel.node"]], ["refused", "rejected", null]);
  yield* Effect.flip(traced({ ...(yield* envelope("ada", [meet(B)])), signature: "" }));
  assert.equal(last()["kernel.rule"], "Unsigned");
  for (let i = 0; i < 97; i++) yield* say("mal", { node: `contact/m${i}`, event: "meet" });
  for (let i = 0; i < 3; i++) yield* say("mal", { node: `contact/n${i}`, event: "meet" });
  const full = yield* Effect.flip(admit(yield* envelope("mal", [meet(C)])));
  assert.match("hint" in full ? String(full.hint) : "", /^again after/);
}));

// ---------------------------------------------------------------- two nodes that are one thing

const S = "same/s";
const proposed = (kept: string, other: string, node = S): Ask => ({ node, event: "propose", set: { kept, other, why: "one address" } });
/** Everything that differs, as `look` would show it. */
const joins = Effect.fnUntraced(function* (node = S, change: (d: readonly string[]) => readonly string[] = (d) => d) {
  const { compare } = yield* Effect.promise(() => import("./graph/same.ts")), { own } = yield* model, pair = (own.get(node as NodeId)!.data as { same: never }).same;
  const read = compare(own, pair) ?? { saw: { kept: "", other: "" }, differs: [] };
  return { node, event: "join", set: { ...read, differs: change(read.differs) } } satisfies Ask;
});
const known = Effect.gen(function* () { yield* say("ada", meet(A, { name: "Ann", at: "x" })); yield* say("ada", meet(B, { name: "Annie", with: ["ada"] })); });

it("a model that keeps no fold checks its lines all the same", Effect.gen(function* () { yield* say("ada", meet(A)); assert.deepEqual(yield* checkSaved(), []); }));

it("a pair names two nodes, and each apart from the other", Effect.gen(function* () {
  for (const set of [{ kept: 5, other: B, why: "x" }, { kept: "nonsense", other: B, why: "x" }, { kept: A, other: "nonsense", why: "x" }, { kept: A, other: A, why: "x" }]) assert.match(yield* say("ada", { node: S, event: "propose", set }), /^no-event: .* cannot read this propose/, JSON.stringify(set));
}));

it("a relation names two nodes and ends after it begins, or never", Effect.gen(function* () {
  const at = (valid: unknown, on = B, dependent = A): Ask => ({ node: "relation/r", event: "propose", set: { edge: "requires", dependent, on, valid } });
  const from = "2026-01-02T00:00:00.000Z";
  for (const bad of [at({ from, to: from }), at(null, "nonsense"), at(null, B, "nonsense")]) assert.match(yield* say("scout", bad), /^no-event: .* cannot read this propose/);
  yield* known;
  assert.equal(yield* say("ada", at({ from, to: null }), { node: "relation/r", event: "assert" }), "moved");
  yield* say("ada", { node: "relation/r", event: "amend", set: { valid: { from, to: "2026-02-01T00:00:00.000Z" } } });
  assert.deepEqual(yield* data("relation/r"), { related: { edge: "requires", dependent: A, on: B, valid: { from, to: "2026-02-01T00:00:00.000Z" } }, observed: false });
}));

it("a join waits for the other's own work, and not for another's", Effect.gen(function* () {
  yield* known;
  yield* say("ada", meet(C)); yield* say("ada", { node: C, event: "trust" });
  yield* say("ada", proposed(A, C)); yield* say("ada", proposed(A, B, "same/t"));
  assert.match(yield* say("ada", yield* joins()), /^guard: work that contact\/c started has not ended, so cancel or close run\//);
  assert.equal(yield* say("ada", yield* joins("same/t", (d) => [...d].reverse())), "moved", "in any order");
}));

it("a refused join says which node nothing was written of, and what differs", Effect.gen(function* () {
  yield* say("ada", meet(A)); yield* say("ada", meet(B));
  yield* say("ada", proposed(A, B)); assert.match(yield* say("ada", yield* joins(S, () => ["name"])), /^guard: say what differs between contact\/a and contact\/b: nothing$/);
  yield* say("ada", meet("place/a"));
  for (const [i, [kept, other]] of ([["place/a", "place/c"], ["place/c", "place/a"]] as const).entries()) { yield* say("ada", proposed(kept, other, `same/${i}`)); assert.equal(yield* say("ada", yield* joins(`same/${i}`)), "guard: nothing was written of place/c"); }
}));

it("a pair is turned down with a reason, and a kind may have a join of its own", Effect.gen(function* () {
  yield* known; yield* say("ada", proposed(A, B));
  assert.equal(yield* say("mal", { node: S, event: "reject", set: { why: "two people" } }), "moved");
  yield* say("mal", meet(C, { owner: "mal", same: { kept: A, other: B } }));
  assert.equal(yield* say("mal", { node: C, event: "join" }), "moved");
}));

it("a join stands on what still opens of both, and on nothing a draft said", Effect.gen(function* () {
  yield* say("ada", meet(A)); yield* say("ada", { node: A, event: "amend", set: { name: "Ann" } }, meet(C)); yield* say("ada", meet(B));
  yield* say("scout", { node: B, event: "amend", set: { name: "secret" } });
  yield* say("ada", proposed(A, B)); const asked = yield* joins();
  gone = (text) => text.includes("Ann");
  assert.match(yield* say("ada", asked), /^guard: somebody contact\/a is about was erased/);
  gone = (text) => text.includes("secret");
  assert.equal(yield* say("ada", asked), "moved");
}));

it("a pair keeps every answer given of it, and a part names each deadline that passed for the other and has work, and no other", Effect.gen(function* () {
  yield* say("ada", meet(A)); yield* say("ada", meet(B, { needs: C }));
  yield* say("ada", proposed(A, B)); yield* say("ada", yield* joins());
  yield* days(0.5); yield* say("ada", meet(C)); yield* say("ada", meet("contact/d")); yield* say("ada", proposed(C, "contact/d", "same/t")); yield* say("ada", yield* joins("same/t"));
  assert.match(yield* say("ada", { node: S, event: "settle", set: { settled: ["x"] } }), /^guard: contact\/b brings no x\. It brings contact\/c$/);
  assert.match(yield* say("ada", { node: "same/t", event: "settle", set: { settled: ["x"] } }), /It brings nothing$/);
  yield* days(3);
  const part = (starts: readonly string[], leaves: readonly string[] = [], node = S): Ask => ({ node, event: "part", set: { why: "two people", starts, leaves } }), day = "day 2026-01-02T00:00:00.000Z";
  assert.match(yield* say("ada", part([])), /^guard: while they were joined day 2026-01-02T00:00:00.000Z passed, so say whether/);
  for (const never of [part([day], ["never"]), part([day, "never"])]) assert.match(yield* say("ada", never), /^guard: never did not pass while they were joined/);
  assert.equal(yield* say("ada", { node: S, event: "settle", set: { settled: [C] } }), "moved");
  assert.equal(yield* say("ada", part([day])), "moved");
  const { joined, parted, ...rest } = yield* data(S);
  assert.deepEqual(rest, { same: { kept: A, other: B }, why: "two people", settled: [C], starts: [day] });
  assert.deepEqual([joined, parted], ["2026-01-01T00:00:00.000Z", "2026-01-04T12:00:00.000Z"]);
}));

// ---------------------------------------------------------------- the kept fold

const store = (at: { mark: string }) => { const s = { text: null as string | null, writes: 0, reads: 0 }; return { s, store: { mark: Effect.sync(() => at.mark), read: Effect.sync(() => { s.reads++; return s.text; }), write: (t: string) => Effect.sync(() => { s.text = t; s.writes++; }) } satisfies SavedStore }; };

test("the fold is written once in so many lines, counted on over a start, and read from the store once", async () => {
  const { s, store: kept } = store({ mark: "m" }), timeline = memoryTimeline(), signs = { source: "acme", key };
  await Effect.runPromise(Effect.gen(function* () {
    const lines = yield* Timeline, run = (body: Effect.Effect<void, unknown, All>) => body.pipe(Effect.provide(world({ saved: savedIn(kept, signs, 4) }, Layer.succeed(Timeline, lines) as never)));
    yield* run(Effect.gen(function* () { for (const n of [1, 2, 3, 4, 5]) yield* say("ada", meet(`contact/${n}`, { at: "x" })); }));
    assert.deepEqual([s.writes, s.reads], [1, 1]);
    opens = 0;
    yield* run(Effect.gen(function* () { for (const n of [6, 7]) yield* say("ada", meet(`contact/${n}`)); }));
    assert.deepEqual([s.writes, s.reads], [1, 2]);
    yield* run(Effect.gen(function* () { for (const n of [8, 9]) yield* say("ada", meet(`contact/${n}`)); const w = yield* model; assert.equal(w.own.size, 9); }));
    assert.equal(s.writes, 2);
  }).pipe(Effect.provide(timeline)));
});

test("under another mark nothing is taken as it was, and the next acts are right", async () => {
  const at = { mark: "m" }, { store: kept } = store(at), saved = savedIn(kept, { source: "acme", key }, 2);
  await Effect.runPromise(Effect.gen(function* () {
    yield* say("ada", meet(A, { name: "Ann" }));
    gone = (text) => text.includes("Ann"); at.mark = "erased";
    assert.equal(yield* say("ada", meet(B)), "moved");
    assert.ok(!JSON.stringify([...(yield* model).own]).includes("Ann"));
    assert.deepEqual(yield* checkSaved(), []);
    yield* forget(saved); yield* writeWhenDue(saved);
    assert.equal(yield* say("ada", meet(C)), "moved");
    gone = () => false;
  }).pipe(Effect.provide(world({ saved }))));
});

test("the whole check names a node the kept fold has otherwise or has too many of", async () => {
  const saved = savedIn(store({ mark: "" }).store, { source: "acme", key });
  await Effect.runPromise(Effect.gen(function* () {
    yield* say("ada", meet(A)); yield* say("ada", meet(B)); yield* checkSaved();
    const { folded } = yield* Ref.get(saved.held), a = folded!.nodes.get(A as NodeId)!;
    const kept = (nodes: ReadonlyMap<NodeId, typeof a>) => Ref.update(saved.held, (h) => ({ ...h, folded: { ...folded!, nodes } }));
    yield* kept(new Map([...folded!.nodes, [C as NodeId, a]])); assert.deepEqual(yield* checkSaved(), [C]);
    yield* kept(new Map([...folded!.nodes, [A as NodeId, { ...a, broken: true }]])); assert.deepEqual(yield* checkSaved(), [A]);
  }).pipe(Effect.provide(world({ saved }))));
});

test("a model that keeps no fold is checked a minute after it starts and each day after, and whoever runs it hears", async () => {
  const found: Finding[] = [], broken = Layer.effect(Timeline, Effect.map(Timeline, (t) => ({ ...t, read: () => Effect.fail(new StoreFailed({ op: "read", cause: "torn" })) }))).pipe(Layer.provide(memoryTimeline()));
  await Effect.runPromise(Effect.gen(function* () {
    const running = yield* Effect.forkChild(keepChecked((f) => Effect.sync(() => { found.push(f); })));
    const after = Effect.fnUntraced(function* (wait: Parameters<typeof TestClock.adjust>[0]) { yield* TestClock.adjust(wait); return found.length; });
    assert.deepEqual([yield* after("59 seconds"), yield* after("1 second"), yield* after("23 hours"), yield* after("1 hour")], [0, 1, 1, 2]);
    assert.equal(found[0]?._tag, "Unread");
    yield* Fiber.interrupt(running);
  }).pipe(Effect.provide(world({}, broken as never))));
});

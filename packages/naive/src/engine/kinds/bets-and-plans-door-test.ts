/** A bet and the plan that tests it through the kernel's door: the claim and the standard are fixed before the evidence, and stay so. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host } from "../../../../kernel/src/door/index.ts";
import type { Instant, KindId, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { memoryKeyring } from "../../../../kernel/src/ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Part } from "../../../../kernel/src/reads/index.ts";
import { KindRegistry } from "../../../../kernel/src/registry/kind-registry.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { LIFECYCLE } from "../bets.ts";
import { shipped } from "../library.ts";
import { NEXT } from "../pre-registration.ts";
import { REGISTERED, registryFor } from "./index.ts";
import { eventsOf, recordFrom, type WriteEvent } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = { readonly actor: string; readonly entryclass: Envelope["entryclass"] };
const MAYA: By = { actor: "p-maya", entryclass: "act" }, AGENT: By = { actor: "strategy-agent", entryclass: "draft" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519");

const business = Layer.mergeAll(memoryTimeline(), TestClock.layer(), Layer.unwrap(Effect.map(shipped(), (library) => registryFor([], library))).pipe(Layer.provide(NodeFs)),
  Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "steadfast", key: host.privateKey, limits: { perSigner: { lines: 200, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<typeof business>>): Promise<A> => Effect.runPromise(body.pipe(Effect.provide(business)) as Effect.Effect<A, unknown>);

let n = 0;
const send = Effect.fnUntraced(function* (events: readonly WriteEvent[], by: By) {
  const now = snapshotOf(yield* (yield* Timeline).read(0));
  const parts: Part[] = events.map((e, i) => ({ salt: `${++n}.${i}`, text: JSON.stringify(e.change) })), digests = parts.map(partDigest);
  return yield* admit({
    id: `write-${++n}`, source: "steadfast", time: NOW, ...by, accepts: null, declines: null, traceparent: null, signature: "good",
    events: events.map((e) => ({ node: e.node, kind: e.kind, event: e.event, seen: now.nodeSeq(e.node), override: null })),
    payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }),
  }).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));
});
const write = (record: string, before: Fields | null, after: Fields, by: By = MAYA) => {
  const w = eventsOf(record, before, after);
  return "refuse" in w ? Effect.succeed(`unwritten: ${w.refuse}`) : send(w.events, by);
};
const world = Effect.gen(function* () {
  const w = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, NOW as Instant);
  assert.deepEqual(w.broken, []);
  return w;
});
const reads = (record: string, id: string) => Effect.map(world, (w) => recordFrom(record, id, w.own));
const causes = (kind: string, node: string) => Effect.map(world, (w) => w.nodes(kind)!.find((d) => d.id === node as NodeId)?.causes.map((c) => c.kind) ?? []);
const without = (o: Fields, ...keys: readonly string[]): Fields => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));

/** The coaching example Naive ships, taken back through what it was at each step. */
const shippedRecord = (path: string): Fields => JSON.parse(readFileSync(new URL(`../../records/examples/coaching/ventures/steadfast/strategy/${path}`, import.meta.url), "utf8")) as Fields;
const JUDGED = shippedRecord("pre-registration/paid-demand.json"), SUPPORTED = shippedRecord("bets/parents-pay-150.json");
const PLAN: Fields = { ...without(JUDGED, "results", "verdict", "deviations"), status: "registered" }, DRAFT: Fields = { ...without(PLAN, "registered_at", "registered_by"), status: "draft" };
const BET: Fields = { ...without(SUPPORTED, "resolution", "evidence", "status_by", "status_at"), status: "registered", confidence: (SUPPORTED["confidence"] as unknown[]).slice(0, 1) };
const PROPOSED: Fields = { ...without(BET, "registered_at", "registered_by"), status: "proposed" };
/** A registered plan against a registered bet, as most cases start. */
const planned = Effect.gen(function* () {
  assert.equal(yield* write("bet", null, BET), "moved");
  assert.equal(yield* write("pre-registration", null, PLAN), "moved");
});

test("a bet and its plan go from a first wording to a verdict, and each reads back as it was written", () => run(Effect.gen(function* () {
  assert.equal(yield* write("bet", null, PROPOSED), "moved");
  assert.equal(yield* write("pre-registration", null, DRAFT), "moved");
  assert.equal(yield* write("bet", PROPOSED, BET), "moved");
  assert.equal(yield* write("pre-registration", DRAFT, PLAN), "moved");
  const observed = { ...PLAN, deviations: JUDGED["deviations"], results: JUDGED["results"] };
  assert.equal(yield* write("pre-registration", PLAN, observed), "moved");
  assert.equal(yield* write("pre-registration", observed, JUDGED), "moved");
  assert.equal(yield* write("bet", BET, SUPPORTED), "moved");
  assert.deepEqual([yield* reads("pre-registration", "paid-demand"), yield* reads("bet", "parents-pay-150")], [JUDGED, SUPPORTED]);
})));

test("a plan is registered whole: a line for each measure, and who registered it", () => run(Effect.gen(function* () {
  yield* write("bet", null, BET);
  const loose = { ...PLAN, measures: [{ id: "said-yes", statement: "Parents who say yes" }], exclusions: [] };
  assert.match(yield* write("pre-registration", null, loose), /^guard: it is not ready to register: measure said-yes has no threshold.*no date it is judged by.*what does not count as evidence/);
  assert.match(yield* write("pre-registration", null, without(PLAN, "registered_by")), /^guard: .*does not say who registers it/);
  assert.equal(yield* write("pre-registration", null, PLAN), "moved");
})));

test("nothing is read before the standard is fixed", () => run(Effect.gen(function* () {
  yield* write("bet", null, BET);
  assert.match(yield* write("pre-registration", null, JUDGED), /^guard: a plan is registered before anything is read, and this one already carries: deviations; results; verdict/);
  yield* write("pre-registration", null, DRAFT);
  assert.match(yield* write("pre-registration", DRAFT, { ...DRAFT, results: JUDGED["results"] }), /^frozen: .*results/);
  assert.match(yield* write("bet", null, { ...SUPPORTED, id: "another" }), /^guard: a bet is registered before it is resolved/);
})));

test("the standard stays what it was registered as, for a person too, and what is added beside it is never taken back", () => run(Effect.gen(function* () {
  yield* planned;
  const measures = (PLAN["measures"] as Fields[]).map((m) => ({ ...m, threshold: { ...(m["threshold"] as Fields), value: 1 } }));
  assert.match(yield* write("pre-registration", PLAN, { ...PLAN, measures }), /^frozen: .*measures stays as it was/);
  assert.match(yield* write("pre-registration", PLAN, { ...PLAN, status: "judged", measures, results: JUDGED["results"], verdict: JUDGED["verdict"] }), /^frozen: /, "nor on the way to a verdict");
  const observed = { ...PLAN, results: JUDGED["results"] };
  yield* write("pre-registration", PLAN, observed);
  assert.match(yield* write("pre-registration", observed, { ...PLAN, results: (JUDGED["results"] as unknown[]).slice(1) }), /^append-only: .*results/);
  assert.deepEqual(yield* reads("pre-registration", "paid-demand"), observed);
})));

test("a verdict stands on results read after the plan was registered, each true to its own line", () => run(Effect.gen(function* () {
  yield* planned;
  const { verdict } = JUDGED as { verdict: Fields }, [yes, paid] = JUDGED["results"] as [Fields, Fields];
  const judge = (results: readonly Fields[]) => write("pre-registration", PLAN, { ...PLAN, status: "judged", verdict, results });
  assert.match(yield* judge([]), /^guard: it cannot be judged: none of its measures has a result/);
  assert.match(yield* judge([{ ...yes, measure: "sign-ups" }]), /none of its measures has a result/, "a result for a measure the plan never named counts for nothing");
  assert.match(yield* judge([{ ...yes, observed: 3 }, paid]), /^guard: .*said-yes says pass, and 3 against its line is a fail/);
  assert.match(yield* judge([{ ...yes, at: "2026-03-01T09:00:00Z" }]), /^guard: .*said-yes was observed at 2026-03-01T09:00:00Z, before the plan was registered/);
  assert.match(yield* write("pre-registration", PLAN, { ...PLAN, status: "judged", results: [yes] }), /nobody wrote its verdict/);
  const wrong = { ...PLAN, results: [{ ...yes, observed: 3 }] };
  assert.equal(yield* write("pre-registration", PLAN, wrong), "moved");
  assert.equal(yield* write("pre-registration", wrong, { ...PLAN, status: "judged", verdict, results: [...wrong.results, yes, paid] }), "moved", "a wrong entry stays, and a later one corrects it");
})));

test("a plan is registered only against claims a person registered, and they are not reworded while it counts", () => run(Effect.gen(function* () {
  assert.match(yield* write("pre-registration", null, PLAN), /^guard: a plan is registered against claims a person registered: parents-pay-150 is not written/);
  yield* write("bet", null, PROPOSED);
  assert.match(yield* write("pre-registration", null, PLAN), /parents-pay-150 is proposed/);
  yield* write("bet", PROPOSED, BET);
  assert.equal(yield* write("pre-registration", null, PLAN), "moved");
  const easier = { claim: { ...(BET["claim"] as Fields), comparator: ">" } };
  assert.match(yield* write("bet", BET, { ...BET, ...easier }), /^frozen: .*claim stays as it was/);
  const out = { ...BET, status: "withdrawn" };
  assert.equal(yield* write("bet", BET, out), "moved");
  assert.deepEqual(yield* causes("pre-registration", "pre-registration/paid-demand"), ["deprecated"], "the plan says its claim was withdrawn");
  assert.match(yield* write("bet", out, { ...out, ...easier }), /^frozen: /);
  assert.match(yield* write("bet", out, { ...BET, status: "proposed" }), /^guard: pre-registration\/paid-demand was registered against this claim/);
  assert.equal(yield* write("pre-registration", PLAN, { ...PLAN, status: "withdrawn" }), "moved");
  assert.equal(yield* write("bet", out, { ...BET, status: "proposed" }), "moved", "a plan that was withdrawn holds nobody to anything");
})));

test("what replaces a bet or a plan is one a person registered, that says so, and never what it replaced", () => run(Effect.gen(function* () {
  yield* planned;
  for (const [record, old] of [["pre-registration", PLAN], ["bet", BET]] as const) {
    const id = old["id"] as string, over = (by: string): Fields => ({ ...old, status: "superseded", superseded_by: by }), next: Fields = { ...old, id: `${id}-2`, supersedes: id, supersede_reason: "The price was wrong" };
    assert.match(yield* write(record, old, without(over("x"), "superseded_by")), /^guard: it is superseded by nothing/, record);
    assert.match(yield* write(record, old, over(`${id}-2`)), /nobody wrote it/);
    yield* write(record, null, { ...old, id: `${id}-3` });
    assert.match(yield* write(record, old, over(`${id}-3`)), /does not say it supersedes/);
    const waiting = record === "bet" ? { ...without(next, "registered_at", "registered_by"), status: "proposed" } : { ...without(next, "registered_at", "registered_by"), status: "draft" };
    yield* write(record, null, waiting);
    assert.match(yield* write(record, old, over(`${id}-2`)), /it is (proposed|draft), and what replaces this is one a person registered/);
    yield* write(record, waiting, next);
    assert.equal(yield* write(record, old, over(`${id}-2`)), "moved");
    assert.deepEqual(yield* reads(record, id), over(`${id}-2`));
    assert.match(yield* write(record, next, { ...next, status: "superseded", superseded_by: id }), /it is superseded, and what replaces this/);
  }
})));

test("an agent drafts and waits, and never puts odds on a bet or says how one came out", () => run(Effect.gen(function* () {
  const { confidence: _odds, ...wording } = PROPOSED;
  assert.equal(yield* write("bet", null, wording, AGENT), "held");
  assert.match(yield* write("bet", null, PROPOSED, AGENT), /^person-originates: .*confidence/);
  yield* write("bet", null, BET);
  assert.match(yield* write("bet", BET, SUPPORTED, AGENT), /^person-originates: /);
  assert.match(yield* write("bet", BET, { ...BET, status: "withdrawn" }, AGENT), /^person-originates: /);
  assert.equal(yield* write("bet", BET, { ...BET, evidence: SUPPORTED["evidence"] }, AGENT), "held");
  assert.equal(yield* write("pre-registration", null, PLAN, AGENT), "held");
  assert.equal(yield* reads("pre-registration", "paid-demand"), null);
})));

test("a bet that rests on a refuted one says so", () => run(Effect.gen(function* () {
  yield* write("bet", null, BET);
  yield* write("bet", null, { ...BET, id: "on-top", premises: ["parents-pay-150"] });
  assert.deepEqual(yield* causes("bet", "bet/on-top"), []);
  const { resolution } = SUPPORTED;
  assert.equal(yield* write("bet", BET, { ...BET, status: "refuted", resolution }), "moved");
  assert.deepEqual(yield* causes("bet", "bet/on-top"), ["unsupported"]);
  assert.equal(yield* write("bet", { ...BET, status: "refuted", resolution }, { ...BET, status: "registered", resolution }), "moved");
  assert.deepEqual(yield* causes("bet", "bet/on-top"), []);
})));

test("a program that waits for a plan starts once a person registered one", () => run(Effect.gen(function* () {
  const start = (id: string) => send([{ node: `workflow-run/${id}` as NodeId, kind: "workflow-run", event: "start", change: { set: { workflow: "strategy/1.1.2", version: "v1" }, removed: [] } }], MAYA);
  const plan = /no record is live at strategy\/pre-registration/;
  assert.match(yield* start("r1"), plan);
  yield* write("bet", null, BET);
  yield* write("pre-registration", null, DRAFT);
  assert.match(yield* start("r1"), plan, "a draft is no ground to stand on");
  yield* write("pre-registration", DRAFT, PLAN);
  assert.doesNotMatch(yield* start("r1"), plan);
})));

test("the kinds move as the router lets a folder's records move", () => {
  for (const [kind, next] of [["bet", LIFECYCLE], ["pre-registration", NEXT]] as const) {
    const { moves } = REGISTERED.get(kind as KindId)!.table;
    for (const [from, to] of Object.entries(next)) assert.deepEqual([...new Set(moves.filter((m) => m.from === from).map((m) => m.to))].sort(), [...to].filter((s) => s !== from).sort(), `${kind} ${from}`);
  }
});

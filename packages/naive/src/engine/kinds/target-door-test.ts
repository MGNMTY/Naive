/** The parts of a target architecture through the kernel's door: who accepts one, and what a target may say. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host } from "../../../../kernel/src/door/index.ts";
import { edgesOf } from "../../../../kernel/src/graph/model-graph.ts";
import type { Instant, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { memoryKeyring } from "../../../../kernel/src/ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Part } from "../../../../kernel/src/reads/index.ts";
import { KindRegistry } from "../../../../kernel/src/registry/kind-registry.ts";
import { runPromise } from "../../core/effect/run.ts";
import { ROOT } from "../../records/index.ts";
import { shipped } from "../library.ts";
import { registryFor, type Library } from "./index.ts";
import { eventsOf, recordFrom, type WriteEvent } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = Pick<Envelope, "actor" | "entryclass">;
const ANA: By = { actor: "ana", entryclass: "act" }, AGENT: By = { actor: "strategy-agent", entryclass: "draft" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519"), library = await runPromise(shipped());
const business = (own: Library) => Layer.mergeAll(memoryTimeline(), TestClock.layer(), registryFor([], own),
  Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 200, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<ReturnType<typeof business>>>, own: Library = library): Promise<A> =>
  Effect.runPromise(body.pipe(Effect.provide(business(own))) as Effect.Effect<A, unknown>);

let n = 0;
const send = Effect.fnUntraced(function* (events: readonly WriteEvent[], by: By) {
  const now = snapshotOf(yield* (yield* Timeline).read(0));
  const parts: Part[] = events.map((e, i) => ({ salt: `${++n}.${i}`, text: JSON.stringify(e.change) })), digests = parts.map(partDigest);
  return yield* admit({
    id: `write-${++n}`, source: "magnanimity", time: NOW, ...by, accepts: null, declines: null, traceparent: null, signature: "good",
    events: events.map((e) => ({ node: e.node, kind: e.kind, event: e.event, seen: now.nodeSeq(e.node), override: null })),
    payloadDigest: payloadDigest(digests), payload: JSON.stringify({ digests, parts }),
  }).pipe(Effect.map((a) => a.outcome._tag as string), Effect.catchTag("Refused", (e) => Effect.succeed(`${e.rule}: ${e.message}`)));
});
const write = (record: string, before: Fields | null, after: Fields | null, by: By = ANA) => {
  const w = eventsOf(record, before, after);
  return "refuse" in w ? Effect.succeed(`not written: ${w.refuse}`) : send(w.events, by);
};
const world = Effect.gen(function* () {
  const w = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, NOW as Instant);
  assert.deepEqual(w.broken, []);
  return w;
});
const target = (id = "business") => Effect.map(world, (w) => recordFrom("target-architecture", id, w.own));

const BY_ANA = { accepted_by: "ana", accepted_at: NOW };
const customer = { id: "customer-type", slot: { anatomy: "business-model" }, origin: { kind: "original" }, value: "solo founders" };
const plan = (...parts: readonly Fields[]): Fields => ({ level: "business", parts });
const CUSTOMER = "target-part/business#customer-type";

test("a person writes a target, and it reads back part by part as they wrote it", () => run(Effect.gen(function* () {
  assert.equal(yield* write("target-architecture", null, plan(customer)), "moved");
  assert.deepEqual(yield* target(), plan(customer));
  assert.equal((yield* world).own.get(CUSTOMER as NodeId)?.s, "proposed");
  assert.equal(yield* write("target-architecture", plan(customer), plan({ ...customer, ...BY_ANA })), "moved");
  assert.deepEqual(yield* target(), plan({ ...customer, ...BY_ANA }));
  assert.equal((yield* world).own.get(CUSTOMER as NodeId)?.s, "accepted");
})));

test("a person accepts a part in their own name, and in nobody else's", () => run(Effect.gen(function* () {
  yield* write("target-architecture", null, plan(customer));
  for (const as of [{ accepted_by: "ben", accepted_at: NOW }, { accepted_by: "ana" }])
    assert.match(yield* write("target-architecture", plan(customer), plan({ ...customer, ...as })), /^guard: whoever accepts a part is who it says accepted it/);
  assert.match(yield* send([{ node: CUSTOMER as NodeId, kind: "target-part", event: "accept", change: null }], ANA), /^guard: .*it says nobody, and ana accepts it/);
  assert.deepEqual(yield* target(), plan(customer));
})));

test("an agent accepts no part and removes none a person accepted, and its other writes wait", () => run(Effect.gen(function* () {
  const accepted = { ...customer, ...BY_ANA };
  yield* write("target-architecture", null, plan(customer));
  const fire = (event: string, set: Fields = {}) => send([{ node: CUSTOMER as NodeId, kind: "target-part", event, change: { set, removed: [] } }], AGENT);
  assert.match(yield* fire("accept", { accepted_by: "strategy-agent", accepted_at: NOW }), /^door-elsewhere: only a person accepts a part/);
  assert.equal(yield* fire("withdraw"), "held");
  yield* write("target-architecture", plan(customer), plan(accepted));
  assert.match(yield* fire("remove"), /^door-elsewhere: part customer-type was accepted by ana/);
  assert.equal(yield* fire("revise", { value: "enterprises" }), "held");
  assert.equal(yield* write("target-architecture", plan(accepted), plan(accepted, { ...customer, id: "price" }), AGENT), "held");
  assert.deepEqual(yield* target(), plan(accepted));
})));

test("a part fills a slot its target has, on a target that lists it", () => run(Effect.gen(function* () {
  const refused = (part: Fields) => write("target-architecture", null, plan({ ...customer, ...part }));
  assert.match(yield* refused({ slot: { anatomy: "moonshots" } }), /^guard: .*moonshots is not a sub-matrix/);
  assert.match(yield* refused({ slot: { product_anatomy: "price" } }), /^guard: .*which only a product target has/);
  assert.match(yield* refused({ value: undefined }), /^guard: .*with no value/);
  assert.match(yield* refused({ origin: { kind: "adopted", block: "nobody/nothing" } }), /^guard: .*not a block of the pattern library/);
  assert.match(yield* refused({ slot: undefined }), /^guard: a part says the slot it fills/);
  assert.match(yield* send([{ node: CUSTOMER as NodeId, kind: "target-part", event: "add", change: { set: customer, removed: [] } }], ANA), /^guard: no target lists the part customer-type/);
  assert.equal(yield* target(), null);
})));

test("a business whose slots were never read gains no part", () => run(Effect.gen(function* () {
  assert.match(yield* write("target-architecture", null, plan(customer)), /^guard: the slots a target has could not be read/);
}), {}));

test("a linked part names a record the business holds, and rests on it", () => run(Effect.gen(function* () {
  const part = { id: "first-customers", slot: { record: "strategy/goals/first-ten" }, origin: { kind: "original" } };
  assert.match(yield* write("target-architecture", null, plan(part)), /^guard: first-customers links goal\/first-ten, which the business does not hold/);
  assert.equal(yield* write("goal", null, { id: "first-ten", kind: "objective", statement: "Ten founders use it", status: "proposed" }), "moved");
  assert.equal(yield* write("target-architecture", null, plan(part)), "moved");
  const edges = edgesOf(yield* KindRegistry.pipe(Effect.map((r) => r.kinds)))((yield* world).own).filter((e) => e.dependent.includes("target-") || e.on.includes("target-")).map((e) => `${e.dependent} ${e.kind} ${e.on}`).sort();
  assert.deepEqual(edges, ["target-architecture/business contains target-part/business#first-customers", "target-part/business#first-customers on goal/first-ten"]);
})));

test("the concept of operations links the purpose the business holds", () => run(Effect.gen(function* () {
  const conops = { id: "concept-of-operations", slot: { record: "strategy/telos" }, origin: { kind: "original" } }, whole = { ...plan(), concept_of_operations: conops };
  assert.match(yield* write("target-architecture", null, whole), /^guard: concept-of-operations links the telos, which the business does not hold/);
  yield* write("goal", null, { id: "why", kind: "venture", statement: "Founders build alone and well", status: "proposed" });
  assert.equal(yield* write("target-architecture", null, whole), "moved");
  assert.deepEqual(yield* target(), whole);
})));

test("an accepted part keeps its slot, and a person changes what it says", () => run(Effect.gen(function* () {
  const accepted = { ...customer, ...BY_ANA }, then = { ...accepted, value: "small teams" };
  yield* write("target-architecture", null, plan(accepted));
  assert.match(yield* write("target-architecture", plan(accepted), plan({ ...accepted, slot: { anatomy: "team" } })), /^frozen: .*slot/);
  assert.equal(yield* write("target-architecture", plan(accepted), plan(then)), "moved");
  assert.deepEqual(yield* target(), plan(then));
  assert.match(yield* write("target-architecture", plan(then), plan(customer)), /^not written: .*does not go from accepted to proposed/);
})));

test("a part taken off its target is gone, and one added again starts from its own words", () => run(Effect.gen(function* () {
  const accepted = { ...customer, ...BY_ANA, why: "they feel it first" };
  yield* write("target-architecture", null, plan(accepted));
  assert.equal(yield* write("target-architecture", plan(accepted), plan()), "moved");
  assert.deepEqual((yield* world).own.get(CUSTOMER as NodeId), { s: "absent", data: { id: "customer-type" }, causes: [] });
  assert.equal(yield* write("target-architecture", plan(), plan(customer)), "moved");
  assert.deepEqual(yield* target(), plan(customer));
  assert.equal(yield* write("target-architecture", plan(customer), null), "moved");
  assert.equal((yield* world).own.get(CUSTOMER as NodeId)?.s, "absent");
})));

test("a product's target is its own, beside the business's", () => run(Effect.gen(function* () {
  const price = { id: "customer-type", slot: { product_anatomy: "promise_delivery" }, origin: { kind: "original" }, value: "monthly" };
  const naive: Fields = { level: "product", product: "naive", parent: "strategy/target", parts: [price] };
  yield* write("target-architecture", null, plan(customer));
  assert.equal(yield* write("target-architecture", null, naive), "moved");
  assert.deepEqual([yield* target(), yield* target("product-naive")], [plan(customer), naive]);
})));

test("the targets of the example business go through the door and read back as they were written", () => run(Effect.gen(function* () {
  const at = join(ROOT, "packages/naive/src/records/examples/coaching/ventures/steadfast"), MAYA: By = { actor: "p-maya", entryclass: "act" };
  const file = (route: string) => JSON.parse(readFileSync(join(at, `${route}.json`), "utf8")) as Fields;
  const targets = ["strategy/target/business", "strategy/target/products/coaching"].map(file);
  const routes = new Set(targets.flatMap((t) => [t["concept_of_operations"], ...(t["parts"] as readonly Fields[])]).flatMap((p) => { const r = (p as { slot?: { record?: string } } | undefined)?.slot?.record; return r ? [r] : []; }));
  if (routes.delete("strategy/telos")) assert.equal(yield* write("goal", null, { id: "why", kind: "venture", statement: "The end everything else serves", status: "proposed" }, MAYA), "moved");
  for (const route of routes) {
    assert.ok(existsSync(join(at, `${route}.json`)), route);
    assert.equal(yield* write(/^strategy\/(\w+)s\//.exec(route)![1]!, null, file(route), MAYA), "moved", route);
  }
  for (const t of targets) assert.equal(yield* write("target-architecture", null, t, MAYA), "moved");
  assert.deepEqual([yield* target(), yield* target("product-coaching")], targets);
})));

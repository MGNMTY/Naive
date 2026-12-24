/** A gap between a target and what the business is now, through the kernel's door: a reading is compared with the business's own nodes, and a choice is the answer a person gave. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import { admit, Authority, Host } from "../../../../kernel/src/door/index.ts";
import type { Instant, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { memoryTimeline } from "../../../../kernel/src/ports/timeline-memory.ts";
import { memoryKeyring } from "../../../../kernel/src/ports/keyring.ts";
import { snapshotOf, Timeline, type Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { partDigest, payloadDigest, worldAt, type Part } from "../../../../kernel/src/reads/index.ts";
import { KindRegistry } from "../../../../kernel/src/registry/kind-registry.ts";
import { runPromise } from "../../core/effect/run.ts";
import { shipped } from "../library.ts";
import { registryFor, type Library } from "./index.ts";
import { eventsOf, pinsOf, type WriteEvent } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = Pick<Envelope, "actor" | "entryclass">;
const ANA: By = { actor: "ana", entryclass: "act" }, AGENT: By = { actor: "strategy-agent", entryclass: "draft" }, READER: By = { actor: "naive:evidence", entryclass: "observation" };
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

const BY_ANA = { accepted_by: "ana", accepted_at: NOW };
const customer = { id: "customer-type", slot: { anatomy: "business-model" }, origin: { kind: "original" }, value: "solo founders" };
const plan = (...parts: readonly Fields[]): Fields => ({ level: "business", parts });
const CUSTOMER = "target-part/business#customer-type";

const accepted = { ...customer, ...BY_ANA };
const ICP: Fields = { id: "first", customer_type: "solo founders" }, OTHER: Fields = { ...ICP, customer_type: "agencies" };
const fire = (event: string, set: Fields, by: By = READER, id = "g1") => send([{ node: `gap/${id}` as NodeId, kind: "gap", event, change: { set, removed: [] } }], by);
/** The version one node has now. */
const now = (record: string, id: string, node: string) => Effect.map(world, (w) => pinsOf(record, id, w.own).find((p) => p.id === node)?.version);
/** What the evidence reader sends after it read the ICP: the part and the field, each at the version it has now. */
const reading = Effect.fnUntraced(function* (more: Fields = {}) {
  return { part: CUSTOMER, version: yield* now("target-architecture", "business", CUSTOMER), cites: [{ node: "icp/first", version: yield* now("icp", "first", "icp/first"), at: "customer_type" }], ...more };
});
/** One reading, asked of the reader's own name unless another sends it. */
const read = Effect.fnUntraced(function* (event: "evidence-matches" | "evidence-differs", more: Fields = {}, by: By = READER, id = "g1") { return yield* fire(event, yield* reading(more), by, id); });
const at = (id = "g1") => Effect.map(world, (w) => w.own.get(`gap/${id}` as NodeId)?.s);
/** A business whose target says solo founders, and whose ICP says what `icp` says. */
const begin = Effect.fnUntraced(function* (icp: Fields) {
  assert.equal(yield* write("target-architecture", null, plan(accepted)), "moved");
  assert.equal(yield* write("icp", null, icp), "moved");
});
const ask = (id: string) => write("decision-record", null, { id, status: "open", question: "Change the thing, or the target?", class: "strategy-or-constitution" });
const answer = (id: string, said: string, more: Fields = {}, by: By = ANA) => send([{ node: `decision/${id}` as NodeId, kind: "decision", event: "decide", change: { set: { answer: said, ...more }, removed: [] } }], by);
const WHY = { reasons: [{ kind: "for", claim: "agencies pay for it today" }] };

test("a reading is compared with the business's own records, so a match they do not show is refused (models/gap-reading, claimed.cfg)", () => run(Effect.gen(function* () {
  yield* begin(OTHER);
  assert.match(yield* read("evidence-matches"), /^guard: the baseline differs: the fields it names do not hold "solo founders"/);
  assert.match(yield* read("evidence-matches", { cites: [] }), /^guard: the baseline is unknown/);
  assert.match(yield* read("evidence-differs", { cites: [{ node: "icp/nobody", version: "aa", at: "customer_type" }] }), /^guard: icp\/nobody is not written/);
  assert.match(yield* read("evidence-differs", { cites: [{ node: "icp/first", at: "customer_type" }] }), /^guard: the reading does not say which version of icp\/first it read/);
  assert.equal(yield* read("evidence-differs"), "moved");
  assert.equal(yield* write("icp", OTHER, ICP), "moved");
  assert.match(yield* read("evidence-differs"), /^guard: the baseline matches/);
  assert.equal(yield* at(), "open");
})));

test("only the evidence reader reads a gap, and only on a part a person accepted, as it says now", () => run(Effect.gen(function* () {
  yield* write("target-architecture", null, plan(customer));
  yield* write("icp", null, ICP);
  assert.match(yield* read("evidence-matches"), /^guard: no person has accepted target-part\/business#customer-type/);
  yield* write("target-architecture", plan(customer), plan(accepted));
  for (const by of [AGENT, ANA, { actor: "runner", entryclass: "observation" } as const]) assert.match(yield* read("evidence-matches", {}, by), /^(wrong-party|authority): /, by.actor);
  assert.match(yield* read("evidence-matches", { version: "aa" }), /^guard: .*has changed since it was read/);
  assert.match(yield* read("evidence-matches", { part: undefined }), /^guard: a reading names the part/);
  assert.equal(yield* read("evidence-matches"), "moved");
  assert.equal(yield* at(), "met");
})));

test("a person's choice is the answer on the question the gap asks, and an agent makes none", () => run(Effect.gen(function* () {
  yield* begin(OTHER);
  assert.match(yield* read("evidence-differs", { question: "q1" }), /^guard: q1 is not filed/);
  yield* ask("q1");
  yield* read("evidence-differs", { question: "q1" });
  const choose = (what: string, by: By = ANA, of = "q1") => fire(what, { decision: of }, by);
  assert.match(yield* choose("change-the-thing"), /^guard: no person has answered change-the-thing on the question this gap asks \(q1\)/);
  assert.equal(yield* answer("q1", "change-the-thing"), "moved");
  assert.match(yield* choose("change-the-target"), /^guard: no person has answered change-the-target/);
  assert.match(yield* choose("change-the-thing", ANA, "q2"), /^guard: no person has answered/);
  assert.match(yield* choose("change-the-thing", AGENT), /^door-elsewhere: /);
  assert.equal(yield* choose("change-the-thing"), "moved");
  assert.equal(yield* at(), "changing_thing");
  assert.match(yield* read("evidence-matches"), /^guard: the baseline differs/);
  yield* write("icp", OTHER, ICP);
  assert.equal(yield* read("evidence-matches"), "moved");
  assert.equal(yield* at(), "met");
})));

test("changing the target needs the person's reason, read off their decision", () => run(Effect.gen(function* () {
  yield* begin(OTHER);
  yield* ask("q1");
  yield* read("evidence-differs", { question: "q1" });
  yield* answer("q1", "change-the-target");
  assert.match(yield* fire("change-the-target", { decision: "q1", reason: "because I say so" }, ANA), /^guard: changing the target needs a reason/);
  assert.equal(yield* at(), "open");
})));

test("a changed target ends its gap, and the part has a new one once it says something new (models/gap-reading, same-words.cfg)", () => run(Effect.gen(function* () {
  yield* begin(OTHER);
  yield* ask("q1");
  yield* read("evidence-differs", { question: "q1" });
  yield* answer("q1", "change-the-target", WHY);
  assert.equal(yield* fire("change-the-target", { decision: "q1" }, ANA), "moved");
  assert.match(yield* read("evidence-differs"), /^no-row: /);
  assert.match(yield* read("evidence-differs", {}, READER, "g2"), /^guard: a person changed the target here, and target-part\/business#customer-type still says what it said then/);
  assert.equal(yield* write("target-architecture", plan(accepted), plan({ ...accepted, value: "agencies" })), "moved");
  assert.equal(yield* read("evidence-matches", {}, READER, "g2"), "moved");
  assert.deepEqual([yield* at(), yield* at("g2")], ["target_changed", "met"]);
})));

test("a part has one gap at a time, and a question asks about one gap", () => run(Effect.gen(function* () {
  yield* begin(OTHER);
  yield* ask("q1");
  yield* read("evidence-differs", { question: "q1" });
  assert.match(yield* read("evidence-differs", {}, READER, "g2"), /^guard: gap\/g1 is already the gap on target-part\/business#customer-type/);
  yield* ask("q2");
  assert.match(yield* read("evidence-differs", { question: "q2" }), /^guard: this gap already asks q1/);
  const price = { ...accepted, id: "who-else" };
  yield* write("target-architecture", plan(accepted), plan(accepted, price));
  const PRICE = "target-part/business#who-else", more = { part: PRICE, version: yield* now("target-architecture", "business", PRICE) };
  assert.match(yield* read("evidence-differs", { ...more, question: "q1" }, READER, "g2"), /^guard: q1 already asks about gap\/g1/);
  assert.equal(yield* read("evidence-differs", { ...more, question: "q2" }, READER, "g2"), "moved");
  assert.match(yield* read("evidence-differs", more), /^guard: this gap is on target-part\/business#customer-type/);
})));

test("a gap that opens again asks again, because the last answer was about the last time (models/gap-reading, old-answer.cfg)", () => run(Effect.gen(function* () {
  yield* begin(OTHER);
  yield* ask("q1");
  yield* read("evidence-differs", { question: "q1" });
  yield* answer("q1", "change-the-thing");
  yield* fire("change-the-thing", { decision: "q1" }, ANA);
  yield* write("icp", OTHER, ICP);
  yield* read("evidence-matches");
  yield* write("icp", ICP, OTHER);
  assert.match(yield* read("evidence-differs", { question: "q1" }), /^guard: q1 is already decided/);
  assert.equal(yield* read("evidence-differs"), "moved");
  assert.match(yield* fire("change-the-thing", { decision: "q1" }, ANA), /^guard: .*because it asks none yet/);
  yield* ask("q2");
  assert.equal(yield* read("evidence-differs", { question: "q2" }), "moved");
})));

test("a gap goes stale when its part or its evidence moves, and nobody chooses on it until it is read again (models/gap-reading, stale-choice.cfg)", () => run(Effect.gen(function* () {
  yield* begin(OTHER);
  yield* ask("q1");
  yield* read("evidence-differs", { question: "q1" });
  yield* answer("q1", "change-the-thing");
  assert.equal(yield* write("target-architecture", plan(accepted), plan({ ...accepted, value: "small teams" })), "moved");
  assert.match(yield* fire("change-the-thing", { decision: "q1" }, ANA), /^guard: this gap was read before something it rests on changed: .*target-part\/business#customer-type/);
  assert.equal(yield* read("evidence-differs"), "moved");
  yield* write("icp", OTHER, { ...OTHER, customer_type: "studios" });
  assert.match(yield* fire("change-the-thing", { decision: "q1" }, ANA), /^guard: .*icp\/first/);
  yield* read("evidence-differs");
  assert.equal(yield* fire("change-the-thing", { decision: "q1" }, ANA), "moved");
})));

test("a gap on a linked part is what its record's status says", () => run(Effect.gen(function* () {
  const part = { id: "first-ten", slot: { record: "strategy/goals/ten" }, origin: { kind: "original" }, ...BY_ANA }, TEN = "target-part/business#first-ten";
  const goal = { id: "ten", kind: "objective", statement: "Ten founders use it", status: "active" };
  yield* write("goal", null, goal);
  yield* write("target-architecture", null, plan(part));
  const of = (event: string, cites = true) => Effect.gen(function* () {
    return yield* fire(event, { part: TEN, version: yield* now("target-architecture", "business", TEN), cites: cites ? [{ node: "goal/ten", version: yield* now("goal", "ten", "goal/ten") }] : [] });
  });
  assert.match(yield* of("evidence-matches"), /^guard: the baseline is unknown: the goal is active: not settled yet/);
  assert.match(yield* of("evidence-differs", false), /^guard: first-ten links goal\/ten, so a reading of it reads that record/);
  assert.equal(yield* of("evidence-differs"), "moved");
})));

test("a gap whose part was taken off its target is read no more", () => run(Effect.gen(function* () {
  yield* begin(ICP);
  yield* read("evidence-matches");
  assert.match(yield* fire("part-removed", {}), /^guard: target-part\/business#customer-type is still on its target/);
  yield* write("target-architecture", plan(accepted), plan());
  assert.match(yield* fire("part-removed", {}, ANA), /^(wrong-party|authority): /);
  assert.equal(yield* fire("part-removed", {}), "moved");
  assert.equal(yield* at(), "unread");
  yield* write("target-architecture", plan(), plan(accepted));
  assert.equal(yield* read("evidence-matches"), "moved");
})));

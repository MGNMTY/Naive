/** A program's run through the kernel's door: it starts once what it needs is there, only the runner says how it goes, and only a person answers, gives up or reruns it. */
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
import { NodeFs } from "../../core/effect/fs.ts";
import { shipped } from "../library.ts";
import type { OwnGround } from "../prerequisites.ts";
import { registryFor } from "./index.ts";
import { eventsOf, type WriteEvent } from "./record-events.ts";
import type { RunData } from "./workflow-run.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = { readonly actor: string; readonly entryclass: Envelope["entryclass"] };
const ANA: By = { actor: "ana", entryclass: "act" }, AGENT: By = { actor: "products-agent", entryclass: "draft" }, RUNNER: By = { actor: "runner", entryclass: "observation" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519");
/** The Products function's first program, which needs a customer, a problem, a goal and the meeting that settled them. */
const PRODUCTS = "products/2.1.1";

const business = (own: OwnGround) => Layer.mergeAll(memoryTimeline(), TestClock.layer(), Layer.unwrap(Effect.map(shipped(own), (library) => registryFor([], library))).pipe(Layer.provide(NodeFs)),
  Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 200, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<ReturnType<typeof business>>>, own: OwnGround = {}): Promise<A> =>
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
const write = (record: string, before: Fields | null, after: Fields, by: By = ANA) => {
  const w = eventsOf(record, before, after);
  return "refuse" in w ? Effect.succeed(`unwritten: ${w.refuse}`) : send(w.events, by);
};
/** One event of one run. */
const fire = (id: string, event: string, set: Fields, by: By = RUNNER) => send([{ node: `workflow-run/${id}` as NodeId, kind: "workflow-run", event, change: { set, removed: [] } }], by);
const own = Effect.gen(function* () {
  const w = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, NOW as Instant);
  assert.deepEqual(w.broken, []);
  return w.own;
});
const at = (id: string) => Effect.map(own, (o) => { const s = o.get(`workflow-run/${id}` as NodeId); return s ? { s: s.s, ...(s.data as RunData) } : null; });

const MEETING = { id: "first", title: "Strategy", goal: "Agree the strategy", workflow: "strategy/1.1.1", agenda: [] };
const HELD = { ...MEETING, status: "closed", outcome: { reached: "yes", summary: "Agreed" } }, GOAL = { id: "ten", title: "Ten paying founders" };
/** The ground the Products function's first program stands on. */
const ground = Effect.gen(function* () {
  assert.equal(yield* write("icp", null, { id: "solo-founders", name: "Solo founders" }), "moved");
  assert.equal(yield* write("validation-problem", null, { statement: "A founder alone does thirteen jobs" }), "moved");
  assert.equal(yield* write("goal", null, { ...GOAL, status: "active" }), "moved");
  assert.equal(yield* write("meeting", null, HELD), "moved");
});
const begun = (id: string) => fire(id, "start", { workflow: PRODUCTS, version: "v1" }, AGENT);

test("a program does not start before what it needs is there, for a person too, and says all it waits for", () => run(Effect.gen(function* () {
  const why = yield* fire("r1", "start", { workflow: PRODUCTS }, ANA);
  assert.match(why, /^guard: products\/2\.1\.1 waits for 4 things: /);
  for (const part of [/strategy\/goals/, /strategy\/icp/, /strategy\/problem/, /no meeting has walked strategy\/1\.1\.1/]) assert.match(why, part);
  yield* ground;
  assert.equal(yield* begun("r1"), "moved", "the function's agent starts it");
  assert.deepEqual(yield* at("r1"), { s: "running", workflow: PRODUCTS, settled: [], waiting: [], failed: null, reason: null, children: [], version: "v1" });
})));

test("the sender's word that a program is ready counts for nothing", () => run(Effect.gen(function* () {
  assert.match(yield* fire("r1", "start", { workflow: PRODUCTS, prerequisites: true }, AGENT), /^guard: .* waits for/);
  assert.match(yield* fire("r1", "start", { workflow: "products/no-such-program" }, ANA), /^guard: products\/no-such-program is no program/);
  assert.match(yield* fire("r1", "start", {}, ANA), /^guard: a start names the program it runs/);
  yield* ground;
  assert.equal(yield* begun("r1"), "moved");
})));

test("a goal nobody agreed, and a meeting that closed without its goal, are not ground to stand on", () => run(Effect.gen(function* () {
  yield* write("icp", null, { id: "solo-founders" });
  yield* write("validation-problem", null, { statement: "Too many jobs" });
  yield* write("goal", null, { ...GOAL, status: "proposed" });
  yield* write("meeting", null, { ...HELD, outcome: { reached: "partly", summary: "No goal yet" } });
  assert.match(yield* begun("r1"), /waits for 2 things: no record is live at strategy\/goals.*closed without reaching its goal \(partly\)/);
  assert.equal(yield* write("goal", { ...GOAL, status: "proposed" }, { ...GOAL, status: "active" }), "moved");
  assert.match(yield* begun("r1"), /waits for one thing: the meeting that walked strategy\/1\.1\.1/);
  assert.equal(yield* write("meeting", null, { ...HELD, id: "second" }), "moved");
  assert.equal(yield* begun("r1"), "moved");
})));

test("a record taken out of use is no ground for the next run, and does not stop the one under way", () => run(Effect.gen(function* () {
  yield* ground;
  assert.equal(yield* begun("r1"), "moved");
  assert.equal(yield* send([{ node: "icp/solo-founders" as NodeId, kind: "icp", event: "retire", change: null }], ANA), "moved");
  assert.match(yield* begun("r2"), /waits for one thing: no record is live at strategy\/icp/);
  assert.equal(yield* fire("r1", "step-start", { step: "a", after: [], version: "v1" }), "moved");
})));

test("a business opens and adds to what a program waits for", async () => {
  const mine = (more: object): OwnGround => ({ config: { set_by: { person: "ana", at: NOW }, workflows: { [PRODUCTS]: more } } });
  await run(Effect.gen(function* () { assert.equal(yield* begun("r1"), "moved"); }), mine({ off: ["meeting strategy/1.1.1", "record strategy/goals", "strategy/icp", "strategy/problem"] }));
  await run(Effect.gen(function* () {
    yield* ground;
    assert.match(yield* begun("r1"), /waits for one thing: the venture has no decision build-it/);
    yield* write("decision-record", null, { id: "build-it", question: "Build it?", status: "open", class: "experience-design" });
    assert.match(yield* begun("r1"), /decision build-it is open: only a person decides it/);
  }), mine({ decisions: ["build-it"] }));
});

test("the runner reports each step, a person answers theirs, and the run finishes", () => run(Effect.gen(function* () {
  yield* ground;
  yield* begun("r1");
  for (const [event, set] of [["step-start", { step: "a", after: [] }], ["step-done", { step: "a" }], ["await-person", { step: "ask" }]] as const) assert.equal(yield* fire("r1", event, { ...set, version: "v1" }), "moved", event);
  assert.equal((yield* at("r1"))?.s, "waiting");
  assert.match(yield* fire("r1", "answer", { step: "ask" }, AGENT), /^person-originates: /);
  assert.match(yield* fire("r1", "answer", { step: "ask" }), /^authority: /);
  assert.equal(yield* fire("r1", "answer", { step: "ask", version: "v1" }, ANA), "moved");
  assert.equal(yield* fire("r1", "finish", { steps: ["a", "ask"], version: "v1" }), "moved");
  const { s, settled } = (yield* at("r1"))!;
  assert.deepEqual([s, settled], ["finished", ["a", "ask"]]);
})));

test("only the runner says how a run goes: an agent, a person and another system are turned away", () => run(Effect.gen(function* () {
  yield* ground;
  yield* begun("r1");
  for (const by of [AGENT, ANA, { actor: "clock", entryclass: "observation" } as const]) assert.match(yield* fire("r1", "step-done", { step: "a" }, by), /^(wrong-party|authority): /, by.actor);
  assert.deepEqual((yield* at("r1"))?.settled, []);
})));

test("a rerun carries only what the run it reruns settled, whatever the write says", () => run(Effect.gen(function* () {
  yield* ground;
  yield* begun("r1");
  const again = (carried: readonly string[], more: Fields = {}) => fire("r2", "rerun", { workflow: PRODUCTS, from: "r1", step: "b", carried, ...more }, ANA);
  yield* fire("r1", "step-done", { step: "a" });
  assert.match(yield* again(["a"]), /^guard: the run r1 is still running/);
  yield* fire("r1", "step-fail", { step: "b", why: "no evidence" });
  assert.match(yield* again(["a", "b"], { proven: ["a", "b"] }), /^guard: a rerun carries only the steps that still prove, and b does not/);
  assert.match(yield* again(["a"], { workflow: "strategy/1.1.1" }), /^guard: r1 ran products\/2\.1\.1, and a rerun runs the same program/);
  assert.match(yield* fire("r3", "rerun", { workflow: PRODUCTS, from: "no-such-run", step: "b", carried: [] }, ANA), /^guard: there is no run no-such-run/);
  assert.equal(yield* again(["a"]), "moved");
  assert.deepEqual((yield* at("r2"))?.settled, ["a"]);
})));

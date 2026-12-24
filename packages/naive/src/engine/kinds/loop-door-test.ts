/** A reasoning loop through the kernel's door: it works for one step of one program run, only the runner says how it goes, and the run reads it back. */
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
import { registryFor } from "./index.ts";
import type { LoopData } from "./reasoning-loop.ts";
import type { WriteEvent } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = { readonly actor: string; readonly entryclass: Envelope["entryclass"] };
const ANA: By = { actor: "ana", entryclass: "act" }, AGENT: By = { actor: "products-agent", entryclass: "draft" }, RUNNER: By = { actor: "runner", entryclass: "observation" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519");
/** The business's programs need nothing before they start, so each test is about the loop alone. */
const business = Layer.mergeAll(memoryTimeline(), TestClock.layer(), registryFor([], { lock: () => null }),
  Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 200, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<typeof business>>): Promise<A> =>
  Effect.runPromise(body.pipe(Effect.provide(business)) as Effect.Effect<A, unknown>);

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
const RUN = "workflow-run", LOOP = "reasoning-loop";
/** One event of one node. */
const fire = (kind: string, id: string, event: string, set: Fields = {}, by: By = RUNNER) => send([{ node: `${kind}/${id}` as NodeId, kind, event, change: { set, removed: [] } }], by);
const world = Effect.gen(function* () {
  const w = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, NOW as Instant);
  assert.deepEqual(w.broken, []);
  return w;
});
const at = (kind: string, id: string) => Effect.map(world, (w) => { const s = w.own.get(`${kind}/${id}` as NodeId); return s ? { s: s.s, ...(s.data as Partial<LoopData>) } : null; });

/** The program run r1, started by the function's agent. */
const begun = Effect.gen(function* () { assert.equal(yield* fire(RUN, "r1", "start", { workflow: "strategy/1.1.1" }, AGENT), "moved"); });
const loop = (id: string, more: Fields = {}, by: By = RUNNER) => fire(LOOP, id, "begin", { run: "r1", step: "find-rivals", budget: 2, ...more }, by);
/** One call the model asked for, answered by the door and told back to the model. */
const turn = Effect.fnUntraced(function* (id: string, outcome: string) {
  assert.equal(yield* fire(LOOP, id, "call-tool", { tool: "write__competitor", route: "strategy/competitor/[id]" }), "moved");
  assert.equal(yield* fire(LOOP, id, "router-answers", { outcome }), "moved");
  return yield* fire(LOOP, id, "feed", { outcome });
});

test("a loop runs a step from its first question to an output that passed, and reads back as it went", () => run(Effect.gen(function* () {
  yield* begun;
  assert.equal(yield* loop("a"), "moved");
  assert.equal(yield* turn("a", "held"), "moved");
  assert.equal(yield* fire(LOOP, "a", "answer", { valid: true }), "moved");
  assert.deepEqual(yield* at(LOOP, "a"), { s: "done", run: "r1", step: "find-rivals", budget: 2, calls: 2, pending: null, fed: 1, invalid: 0, why: null });
})));

test("a loop begins only for a run that is under way, on a step not settled, with calls to spend", () => run(Effect.gen(function* () {
  assert.match(yield* loop("a"), /^guard: there is no program run r1 /);
  yield* begun;
  assert.match(yield* loop("a", { step: "" }), /^guard: a loop names the program run and the step/);
  for (const budget of [0, 1.5, "8", undefined]) assert.match(yield* loop("a", { budget }), /^guard: a loop begins with the number of model calls/, String(budget));
  yield* fire(RUN, "r1", "step-done", { step: "read-the-goal" });
  assert.match(yield* loop("a", { step: "read-the-goal" }), /^guard: the step read-the-goal of r1 is already settled/);
  assert.equal(yield* loop("a"), "moved");
})));

test("only the runner says how a loop goes", () => run(Effect.gen(function* () {
  yield* begun;
  for (const by of [AGENT, ANA, { actor: "clock", entryclass: "observation" } as const]) assert.match(yield* loop("a", {}, by), /^(wrong-party|authority): /, by.actor);
  yield* loop("a");
  for (const by of [AGENT, ANA]) assert.match(yield* fire(LOOP, "a", "answer", { valid: true }, by), /^(wrong-party|authority): /, by.actor);
  assert.equal((yield* at(LOOP, "a"))?.s, "asking");
})));

test("what the door said goes back to the model as it was said", () => run(Effect.gen(function* () {
  yield* begun;
  yield* loop("a");
  yield* fire(LOOP, "a", "call-tool", { tool: "t", route: "r" });
  yield* fire(LOOP, "a", "router-answers", { outcome: "refused" });
  assert.match(yield* fire(LOOP, "a", "feed", { outcome: "written" }), /^guard: the router said refused and the model is told written/);
  assert.equal(yield* fire(LOOP, "a", "feed", { outcome: "refused" }), "moved");
})));

test("the calls a loop was given are never passed", () => run(Effect.gen(function* () {
  yield* begun;
  yield* loop("a");
  assert.match(yield* fire(LOOP, "a", "budget-out"), /^guard: the loop has 2 model call/);
  yield* turn("a", "written");
  yield* fire(LOOP, "a", "answer", { valid: false, why: "no name" });
  for (const [event, set] of [["call-tool", { tool: "t", route: "r" }], ["answer", { valid: true }]] as const) assert.match(yield* fire(LOOP, "a", event, set), /^guard: .*budget of 2 model calls is spent/, event);
  assert.equal(yield* fire(LOOP, "a", "budget-out"), "moved");
})));

test("a person stops a loop in their own name, and an agent never does", () => run(Effect.gen(function* () {
  yield* begun;
  yield* loop("a");
  assert.match(yield* fire(LOOP, "a", "stop", { by: "products-agent" }, AGENT), /^person-originates: /);
  assert.match(yield* fire(LOOP, "a", "stop", { by: "ben" }, ANA), /^guard: a stop names the person who sends it, ana/);
  assert.equal(yield* fire(LOOP, "a", "stop", { by: "ana" }, ANA), "moved");
  assert.deepEqual([(yield* at(LOOP, "a"))?.s, (yield* at(LOOP, "a"))?.why], ["stopped", "ana stopped the loop"]);
})));

test("a step is not reported done while its loop is open, nor on a loop with no output that passed", () => run(Effect.gen(function* () {
  yield* begun;
  yield* loop("a", { budget: 1 });
  const report = fire(RUN, "r1", "step-done", { step: "find-rivals" });
  assert.match(yield* report, /^guard: the loop on find-rivals is still asking/);
  yield* fire(LOOP, "a", "answer", { valid: false, why: "no name" });
  yield* fire(LOOP, "a", "budget-out");
  assert.match(yield* report, /^guard: no loop on find-rivals ended with an output that passed/);
  assert.equal(yield* fire(RUN, "r1", "step-done", { step: "read-the-goal" }), "moved", "a step no loop ran is as it was");
  yield* loop("b", { budget: 1 });
  yield* fire(LOOP, "b", "answer", { valid: true });
  assert.equal(yield* report, "moved", "a second loop on the step passed");
})));

test("a run given up makes no more model calls, and its loop ends with it", () => run(Effect.gen(function* () {
  yield* begun;
  yield* loop("a");
  yield* fire(LOOP, "a", "call-tool", { tool: "t", route: "r" });
  assert.match(yield* fire(LOOP, "a", "run-ended"), /^guard: the program run r1 is still under way/);
  assert.equal(yield* fire(RUN, "r1", "abandon", { reason: "wrong market" }, ANA), "moved");
  yield* fire(LOOP, "a", "router-answers", { outcome: "written" });
  assert.equal(yield* fire(LOOP, "a", "feed", { outcome: "written" }), "moved", "the call that was out is still answered");
  for (const [event, set] of [["call-tool", { tool: "t", route: "r" }], ["answer", { valid: true }]] as const) assert.match(yield* fire(LOOP, "a", event, set), /^guard: the program run r1 is abandoned/, event);
  assert.equal(yield* fire(LOOP, "a", "run-ended"), "moved");
  assert.equal((yield* at(LOOP, "a"))?.s, "cut-off");
  assert.match(yield* loop("b"), /^guard: the program run r1 is abandoned/);
})));

test("a run contains the loops its steps ran", () => run(Effect.gen(function* () {
  yield* begun;
  yield* loop("a");
  const inside = Effect.map(world, (w) => w.depends("workflow-run/r1" as NodeId, "contains").map((n) => `${n.id} ${n.own.s}`));
  assert.deepEqual(yield* inside, ["reasoning-loop/a asking"]);
  yield* fire(LOOP, "a", "stop", { by: "ana" }, ANA);
  assert.deepEqual(yield* inside, ["reasoning-loop/a stopped"]);
  assert.equal((yield* at(RUN, "r1"))?.s, "running", "a loop a person stopped leaves the run to go on");
})));

/** The loop's due programs through the kernel's door: how far it goes on its own, what a person answered and how the last run went are read off the business, never taken from the sender. */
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
import { modeOver, type LoopConfig } from "../loop-mode.ts";
import { registryFor } from "./index.ts";
import type { OccurrenceData } from "./loop-occurrence.ts";
import { eventsOf, type WriteEvent } from "./record-events.ts";

type Fields = Readonly<Record<string, unknown>>;
type By = { readonly actor: string; readonly entryclass: Envelope["entryclass"] };
const ANA: By = { actor: "ana", entryclass: "act" }, AGENT: By = { actor: "products-agent", entryclass: "draft" }, RUNNER: By = { actor: "runner", entryclass: "observation" }, EVIDENCE: By = { actor: "naive:evidence", entryclass: "observation" };
const NOW = "2026-12-23T12:00:00.000Z", host = generateKeyPairSync("ed25519");
/** A business whose programs need nothing before they start, with the loop's mode as a person set it. */
const business = (loops: LoopConfig | undefined) => Layer.mergeAll(memoryTimeline(), TestClock.layer(), registryFor([], { lock: () => null, mode: modeOver(loops) }),
  Layer.succeed(Authority, { proves: () => Effect.void }),
  Layer.succeed(Host, { source: "magnanimity", key: host.privateKey, limits: { perSigner: { lines: 200, windowSeconds: 60 }, envelopeBytes: 1_000_000 }, keys: memoryKeyring(), ship: () => Effect.void }));
const run = <A,>(body: Effect.Effect<A, unknown, Layer.Success<ReturnType<typeof business>>>, loops: LoopConfig | undefined): Promise<A> =>
  Effect.runPromise(body.pipe(Effect.provide(business(loops))) as Effect.Effect<A, unknown>);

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
const PROGRAM = "strategy/1.1.1", SET = { set_by: { person: "ana", at: NOW } }, ASK: LoopConfig = { mode: "ask", ...SET }, AUTO: LoopConfig = { mode: "auto", ...SET };
/** One event of one node. */
const fire = (kind: string, id: string, event: string, set: Fields = {}, by: By = AGENT) => send([{ node: `${kind}/${id}` as NodeId, kind, event, change: { set, removed: [] } }], by);
const occurrence = (id: string, event: string, set: Fields = {}, by: By = AGENT) => fire("loop-occurrence", id, event, set, by);
const world = Effect.gen(function* () {
  const w = worldAt(yield* (yield* Timeline).read(0), (l) => JSON.parse(l.envelope.payload).parts.map((p: Part) => JSON.parse(p.text)), yield* KindRegistry, NOW as Instant);
  assert.deepEqual(w.broken, []);
  return w;
});
const at = (id: string) => Effect.map(world, (w) => { const s = w.own.get(`loop-occurrence/${id}` as NodeId); return s ? { s: s.s, ...(s.data as OccurrenceData) } : null; });

const QUESTION = { question: "Start strategy/1.1.1 now?", class: "experience-design" };
/** The question filed about one occurrence, and a person's answer to it. */
const file = Effect.fnUntraced(function* (id: string) {
  const w = eventsOf("decision-record", null, { ...QUESTION, id, status: "open" });
  assert.ok(!("refuse" in w));
  assert.equal(yield* send(w.events, ANA), "moved");
});
const answer = (id: string, said: string, by: By = ANA) => fire("decision", id, "decide", { answer: said }, by);
/** A run of the program that began and ended. */
const ran = Effect.fnUntraced(function* (id: string, end: "finish" | "fail") {
  assert.equal(yield* fire("workflow-run", id, "start", { workflow: PROGRAM }), "moved");
  assert.equal(yield* (end === "finish" ? fire("workflow-run", id, "finish", { steps: [] }, RUNNER) : fire("workflow-run", id, "step-fail", { step: "a", why: "no evidence" }, RUNNER)), "moved");
});
const first = { workflow: PROGRAM, after: null };

test("the loop asks, a person answers start, and the loop starts the run it names", () => run(Effect.gen(function* () {
  yield* file("q1");
  assert.equal(yield* occurrence("o1", "ask", { ...first, question: "q1" }), "moved");
  assert.match(yield* occurrence("o1", "start", { run: "r1" }), /^guard: no person has answered start/);
  assert.equal(yield* answer("q1", "start"), "moved");
  assert.equal(yield* occurrence("o1", "start", { run: "r1" }), "moved");
  assert.deepEqual(yield* at("o1"), { s: "started", workflow: PROGRAM, after: null, question: "q1", run: "r1" });
}), ASK));

test("the sender's word on the mode, the answer or the last run counts for nothing", () => run(Effect.gen(function* () {
  yield* file("q1");
  const claims = { mode: "auto", answer: "start", failed: false, lastRun: null };
  assert.match(yield* occurrence("o1", "start", { ...first, run: "r1", ...claims }), /^guard: in ask mode the loop does not start/);
  yield* occurrence("o1", "ask", { ...first, question: "q1" });
  assert.match(yield* occurrence("o1", "start", { run: "r1", ...claims }), /^guard: /);
  assert.match(yield* occurrence("o1", "skip", { answer: "skip" }), /^guard: no person has answered skip/);
}), ASK));

test("a business with no mode, or a mode nobody set, starts nothing on its own", async () => {
  for (const loops of [undefined, { mode: "manual", ...SET }, { mode: "auto" }] as const) await run(Effect.gen(function* () {
    yield* file("q1");
    assert.match(yield* occurrence("o1", "ask", { ...first, question: "q1" }), /^guard: in manual mode/);
    assert.match(yield* occurrence("o1", "start", { ...first, run: "r1" }), /^guard: in manual mode/);
  }), loops);
});

test("auto starts a due program, and asks first once its last run failed", () => run(Effect.gen(function* () {
  assert.equal(yield* occurrence("o1", "start", { ...first, run: "r1" }), "moved");
  yield* ran("r1", "fail");
  assert.match(yield* occurrence("o2", "start", { workflow: PROGRAM, after: "r1", run: "r2" }), /^guard: its last run failed, so the loop asks/);
  yield* file("q2");
  assert.equal(yield* occurrence("o2", "ask", { workflow: PROGRAM, after: "r1", question: "q2" }), "moved");
  yield* answer("q2", "skip");
  assert.match(yield* occurrence("o2", "start", { run: "r2" }), /^guard: /);
  assert.equal(yield* occurrence("o2", "skip"), "moved");
}), AUTO));

test("an answer acts once: each run is followed by one occurrence, and each question asks about one", () => run(Effect.gen(function* () {
  yield* file("q1");
  yield* occurrence("o1", "ask", { ...first, question: "q1" });
  yield* file("q2");
  assert.match(yield* occurrence("o2", "ask", { ...first, question: "q2" }), /^guard: loop-occurrence\/o1 already follows nothing/);
  yield* answer("q1", "start");
  yield* occurrence("o1", "start", { run: "r1" });
  assert.match(yield* occurrence("o1", "start", { run: "r2" }), /^no-row: /);
  yield* ran("r1", "fail");
  assert.match(yield* occurrence("o2", "ask", { workflow: PROGRAM, after: "r1", question: "q1" }), /^guard: q1 already asks about loop-occurrence\/o1/);
  assert.equal(yield* occurrence("o2", "ask", { workflow: PROGRAM, after: "r1", question: "q2" }), "moved");
}), ASK));

test("an occurrence follows a run of its own program that ended, with none under way", () => run(Effect.gen(function* () {
  yield* ran("r1", "finish");
  const opens = (more: Fields) => occurrence("o1", "start", { workflow: PROGRAM, run: "r9", ...more });
  assert.match(yield* opens({ workflow: undefined }), /^guard: an occurrence names the program/);
  assert.match(yield* opens({ after: null }), /^guard: strategy\/1\.1\.1 has run before/);
  assert.match(yield* opens({ after: "r7" }), /^guard: strategy\/1\.1\.1 has no run r7/);
  assert.match(yield* opens({ after: "r1", run: "r1" }), /^guard: the run r1 is already there/);
  yield* fire("workflow-run", "r2", "start", { workflow: PROGRAM });
  assert.match(yield* opens({ after: "r1" }), /^guard: strategy\/1\.1\.1 is already under way \(workflow-run\/r2\)/);
  yield* fire("workflow-run", "r2", "finish", { steps: [] }, RUNNER);
  assert.equal(yield* opens({ after: "r2" }), "moved");
}), AUTO));

test("a started occurrence fails only when its own run did, and only the evidence reader says so", () => run(Effect.gen(function* () {
  yield* occurrence("o1", "start", { ...first, run: "r1" });
  assert.match(yield* occurrence("o1", "run-failed", {}, EVIDENCE), /^guard: the run r1 has not failed/);
  yield* ran("r1", "fail");
  for (const by of [AGENT, ANA, RUNNER]) assert.match(yield* occurrence("o1", "run-failed", {}, by), /^(wrong-party|authority): /, by.actor);
  assert.equal(yield* occurrence("o1", "run-failed", {}, EVIDENCE), "moved");
  assert.equal((yield* at("o1"))?.s, "failed");
}), AUTO));

test("an agent does not answer the question for the person", () => run(Effect.gen(function* () {
  yield* file("q1");
  yield* occurrence("o1", "ask", { ...first, question: "q1" });
  assert.equal(yield* answer("q1", "start", AGENT), "held");
  assert.match(yield* occurrence("o1", "start", { run: "r1" }), /^guard: no person has answered start/);
}), ASK));

test("an occurrence waits on its question and holds the run it started", () => run(Effect.gen(function* () {
  yield* file("q1");
  yield* occurrence("o1", "ask", { ...first, question: "q1" });
  yield* answer("q1", "start");
  yield* occurrence("o1", "start", { run: "r1" });
  yield* fire("workflow-run", "r1", "start", { workflow: PROGRAM });
  const w = yield* world, O = "loop-occurrence/o1" as NodeId;
  assert.deepEqual([w.depends(O, "naive:decides"), w.depends(O, "contains")].map((on) => on.map((n) => `${n.id} ${n.own.s}`)), [["decision/q1 decided"], ["workflow-run/r1 running"]]);
}), ASK));

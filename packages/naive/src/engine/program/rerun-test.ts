// Running a process again from one of its steps, kept in a business's own folder (./rerun.ts). Each case names the rule of
// docs/master/B15-programs/models/rerun/Rerun.tla it holds the runner to. The engine is the in-memory one, and no model is
// asked. The same on a real Postgres, with processes that die: ../../interfaces/tests/rerun-on-postgres-test.ts.
//   node packages/naive/src/engine/program/rerun-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { useRouter } from "../../core/effect/router-port.ts";
import { due, type WorkflowRun } from "../due.ts";
import { runStateOf } from "../kinds/workflow-run.ts";
import type { Instant } from "../../../../statechart/src/machine.ts";
import { process as programFor, activity, every, met, has } from "./program.ts";
import { APPROVE, boxes, buying, caring, CASES, ORDER, ORDERS, REPLY, RETURN, SUPPLIER, SUPPLIERS, wants } from "./rerun-for-tests.ts";
import { mayCarry } from "./rerun.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";
import { runLine } from "./start.ts";

const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-rerun-")), writes: string[] = [];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity" });
  put(`${CASES}/case-1.json`, wants);
  useRouter((a) => Effect.sync(() => { writes.push(a.route ?? ""); put(`${a.route}.json`, a.input); return { ok: true }; }));
  const rt = ManagedRuntime.make(programLayer(buying, dir, {}, layerMemory));
  const run = (opts: Parameters<typeof runProgram>[2] = {}) => rt.runPromise(runProgram(buying, dir, opts));
  const end = (t: RunTrace) => run({ answer: { run: t.run!, wait: t.waitsOn!, answer: "end" } });
  const read = (rel: string) => JSON.parse(readFileSync(join(dir, `${rel}.json`), "utf8")) as Record<string, unknown>;
  return { dir, put, writes, run, end, read, stop: () => rt.dispose() };
};
/** The activities whose tasks a run ran. */
const worked = (t: RunTrace): readonly string[] => [...new Set(t.lines.filter((l) => l.op !== undefined).map((l) => l.activity))];
const metIn = (t: RunTrace): readonly string[] => [...new Set(t.lines.filter((l) => l.state === "met").map((l) => l.activity))];
const again = (old: RunTrace, step: string) => ({ from: old.run!, step, by: "test-person", met: metIn(old) });

test("it takes over the steps before the named one, and none that rests on it (CarriesNothingBuiltOnIt, rr-order)", () => {
  const ids = Object.keys(buying.activities);
  assert.deepEqual(mayCarry(buying, ids, ORDER), [SUPPLIER], "the return is listed first and reads the order");
  assert.deepEqual(mayCarry(buying, ids, APPROVE), [RETURN, SUPPLIER, ORDER]);
  assert.deepEqual(mayCarry(buying, ids, RETURN), []);
  const bare = { exit: every(ORDERS, "is there", () => null), tasks: {} };
  const named = programFor({ id: "4.2.5", level: 3 }, { activities: { a: activity({ title: "A", entry: met("c"), ...bare }), b: activity({ title: "B", entry: has(CASES), ...bare }), c: activity({ title: "C", entry: has(CASES), ...bare }), d: activity({ title: "D", entry: met("a"), ...bare }) } });
  assert.deepEqual(mayCarry(named, ["a", "b", "c", "d"], "c"), ["b"], "a waits for c by name");
  assert.deepEqual(mayCarry(named, ["a", "b", "c", "d"], "d"), ["a", "b", "c"]);
});

test("a step that rests on one listed after the named step is not taken over, because every step after the named one runs again", () => {
  const bare = { exit: every(ORDERS, "is there", () => null), tasks: {} };
  const p = programFor({ id: "4.2.5", level: 3 }, { activities: { a: activity({ title: "A", entry: met("c"), ...bare }), b: activity({ title: "B", entry: has(CASES), ...bare }), c: activity({ title: "C", entry: has(CASES), ...bare }) } });
  assert.deepEqual(mayCarry(p, ["a", "b", "c"], "b"), []);
});

test("two activities that read each other's records keep the order of the program", () => {
  const p = programFor({ id: "4.2.5", level: 3 }, { activities: { a: activity({ title: "A", entry: met("b"), exit: every(ORDERS, "", () => null), tasks: {} }), b: activity({ title: "B", entry: met("a"), exit: every(ORDERS, "", () => null), tasks: {} }) } });
  assert.deepEqual(mayCarry(p, ["a", "b"], "b"), ["a"]);
});

test("a rerun is a new run that takes over what still passes and runs the rest (CarriesOnlyProven, TheNamedStepRuns)", async () => {
  const b = business();
  try {
    const old = await b.run();
    assert.equal(old.outcome, "waiting", old.why);
    await b.end(old);
    b.put(`${SUPPLIERS}/sup-1.json`, { ...boxes, name: "TEST Other boxes" });
    const next = await b.run({ rerun: again(old, ORDER) });
    assert.notEqual(next.run, old.run);
    assert.deepEqual(worked(next).toSorted(), [RETURN, ORDER, APPROVE], "everything but the supplier is done again");
    assert.equal(next.lines.find((l) => l.activity === SUPPLIER)?.carried, old.run);
    assert.equal(b.read(`${ORDERS}/po-1`)["note"], "from TEST Other boxes", "the order is worked out from the records as they are now");
    assert.deepEqual(next.rerun, { from: old.run, step: ORDER, by: "test-person" });
  } finally { await b.stop(); }
});

test("a step before it whose records no longer pass runs again (rr-trusts)", async () => {
  const b = business();
  try {
    const old = await b.run();
    await b.end(old);
    b.put(`${SUPPLIERS}/sup-1.json`, { ...boxes, status: "suspended" });
    const next = await b.run({ rerun: again(old, ORDER) });
    assert.ok(worked(next).includes(SUPPLIER), JSON.stringify(next.lines.map((l) => l.note)));
    assert.ok(!next.lines.some((l) => l.carried));
  } finally { await b.stop(); }
});

test("a step before it that was worked out from one that runs again runs again too (rr-chain)", async () => {
  const b = business();
  try {
    const old = await b.run();
    await b.end(old);
    b.put(`${SUPPLIERS}/sup-1.json`, { ...boxes, status: "suspended" });
    const next = await b.run({ rerun: again(old, APPROVE) });
    assert.ok(!next.lines.some((l) => l.carried && l.activity === ORDER), "the order still says whom it is from, and that supplier no longer passes");
    assert.match(next.lines.find((l) => l.activity === ORDER)?.note ?? "", /runs again, because it rests on 4\.2\.4\.2/);
  } finally { await b.stop(); }
});

test("a step the old run never met is not taken over, though its records pass now", async () => {
  const b = business();
  try {
    const old = await b.run();
    await b.end(old);
    const next = await b.run({ rerun: { ...again(old, ORDER), met: [] } });
    assert.ok(worked(next).includes(SUPPLIER));
  } finally { await b.stop(); }
});

test("a rerun is refused while a run is open, and whoever carries an open rerun on goes on from the same step (OneRunOpen, StaysARerun)", async () => {
  const b = business();
  try {
    const old = await b.run();
    await assert.rejects(b.run({ rerun: again(old, ORDER) }), /under way already/);
    await b.end(old);
    const next = await b.run({ rerun: again(old, ORDER) });
    await assert.rejects(b.run({ rerun: again(old, ORDER) }), /under way already/);
    // A new engine, as a new process has: the run is replayed from its file, which says it is a rerun.
    const rt = ManagedRuntime.make(programLayer(buying, b.dir, {}, layerMemory));
    try {
      const done = await rt.runPromise(runProgram(buying, b.dir, { answer: { run: next.run!, wait: next.waitsOn!, answer: "confirm", by: "test-person" } }));
      assert.equal(done.run, next.run);
      assert.equal(done.outcome, "done", done.why);
      assert.equal(done.lines.find((l) => l.activity === SUPPLIER)?.carried, old.run);
      const line = runLine(buying, done, "2026-12-26T10:00:00Z") as WorkflowRun;
      assert.deepEqual(line.rerun, { from: old.run, step: ORDER, by: "test-person" });
      assert.deepEqual(line.carried, [SUPPLIER]);
      assert.ok(line.steps!.includes(SUPPLIER) && line.steps!.includes(ORDER));
    } finally { await rt.dispose(); }
  } finally { await b.stop(); }
});

test("a rerun that is refused leaves the open run as it was, though its record has ended", async () => {
  const b = business(), rt = ManagedRuntime.make(programLayer(caring, b.dir, {}, layerMemory));
  try {
    const run = (opts: Parameters<typeof runProgram>[2] = {}) => rt.runPromise(runProgram(caring, b.dir, { subject: "case-1", ...opts }));
    const open = await run();
    assert.equal(open.outcome, "waiting", open.why);
    b.put(`${CASES}/case-1.json`, { ...wants, severity: "P3", status: "closed" });
    await assert.rejects(run({ rerun: { from: "an-older-run", step: REPLY, by: "test-person", met: [] } }), /under way already/);
    const ended = await run();
    assert.deepEqual([ended.run, ended.outcome, ended.rerun], [open.run, "ended", undefined], "the open run is closed as the run it is");
  } finally { await rt.dispose(); await b.stop(); }
});

test("a rerun that finished is the last run of its process, so the schedule does not ask for one more", () => {
  const line: WorkflowRun = { workflow: "f/p", at: "2026-06-10T00:00:00.000Z", outcome: "done", by: "f-agent", rerun: { from: "old", step: ORDER }, carried: [SUPPLIER] };
  const [entry] = due([{ key: "f/p", function: "f", title: "P", triggers: [{ kind: "schedule", every: "weekly" }] }], [{ ...line, at: "2026-06-01T00:00:00.000Z", outcome: "failed", rerun: undefined }, line], [], "2026-06-11T00:00:00.000Z");
  assert.deepEqual([entry?.status, entry?.last_done], ["not-due", line.at]);
});

test("the workflow-run kind reads the line as a rerun that settled what it took over", () => {
  const st = runStateOf({ outcome: "done", at: "2026-12-26T10:00:00Z" as Instant, rerun: { from: "old", step: ORDER }, steps: [{ step: SUPPLIER, verdict: "reasoned", person: false, carried: true }, { step: ORDER, verdict: "proven", person: false }] });
  assert.equal(st.s, "finished");
  assert.deepEqual(st.data.settled, [SUPPLIER, ORDER]);
});

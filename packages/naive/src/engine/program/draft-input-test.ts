// A program treats an input in draft as missing (EE-496; B7, docs/master/B7-ownership-and-master-records/record-draft.md,
// DR-10): its entry guards, its exit checks and its tasks do not see it, and the reason names the draft and what is still to
// fill. A draft of a record type the program writes is its own work, so it is seen. An import of a type that exists only in
// draft raises no request.
//
//   node packages/naive/src/engine/program/draft-input-test.ts
//
// Frozen by build spec draft-reads-as-missing (docs/master/builds/draft-reads-as-missing.json).
import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { Effect, Exit, ManagedRuntime, Option } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../../core/effect/fs.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../records/types/research-synthesis.record.ts";
import { importRecord, RecordMissing } from "./import.ts";
import { activity, every, has, leftOut, met, process, seenBy, task, writtenTypes, type Check, type Program, type ReadRec } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

const DIR = `${tmpdir()}/naive-draft-input-test`;
const GOALS = "strategy/goals", PROBLEM = "strategy/problem", REQUESTS = "operations/requests";
const GOAL_FILE = `${DIR}/strategy/goals/first.json`;
const gaps = { id: "first", status: "proposed" };
const whole = { id: "first", statement: "Open a second studio", kind: "venture" };
const asRequest = { id: "permit", wants: "obligation", from: "1.1.3.1", about: "A kiln permit", basis: ["strategy/goals/first"], status: "requested" };

const element = { id: "1.1.3", level: 3 };
/** One activity that reads the goals and the problem and asks the model for a request. */
const asks = (entry = has(GOALS), exit: Check = every(REQUESTS, "says what it is about", (r) => r.value.about ? null : "about nothing")) => process(element, {
  maxTries: 1,
  activities: {
    "1.1.3.1": activity({
      title: "Ask", entry, exit,
      tasks: { "1.1.3.1.N1": task.worker.generate({ title: "Ask", reads: [GOALS, PROBLEM], writes: REQUESTS, schema: Request.schema, prompt: { id: "ask", text: "ASK." } }) },
    }),
  },
});

/** Runs a program on an in-memory business. The door writes each record at its route, then does what `after` says. */
const run = async (p: Program, files: Record<string, unknown>, after: (args: RouterArgs) => Record<string, unknown> = () => ({})) => {
  const calls: RouterArgs[] = [], prompts: string[] = [];
  useRouter((args) => Effect.gen(function* () {
    calls.push(args);
    const fs = yield* VentureFs;
    yield* fs.writeText(`${DIR}/${args.route}.json`, JSON.stringify(args.input));
    for (const [path, body] of Object.entries(after(args))) yield* fs.writeText(path, JSON.stringify(body));
    return { ok: true };
  }));
  const model = ModelFake((a) => { prompts.push(a.messages[0]?.content ?? ""); return { text: JSON.stringify([asRequest]), calls: [], usage: null, model: "fake" }; });
  const fs = MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, JSON.stringify(v)])));
  const rt = ManagedRuntime.make(programLayer(p, DIR, { fs, model }, layerMemory));
  try {
    const trace: RunTrace = await rt.runPromise(runProgram(p, DIR));
    return { trace, calls, prompts };
  } finally { await rt.dispose(); }
};

test("an activity whose input is only a draft does not open, and the run says which draft and what is still to fill", async () => {
  const { trace, calls } = await run(asks(), { [GOAL_FILE]: gaps });
  assert.equal(trace.outcome, "waiting");
  assert.match(trace.why, /^1\.1\.3\.1 waits on strategy\/goals exists; strategy\/goals\/first\.json is in draft.*still to fill: statement, kind$/);
  assert.equal(calls.length, 0, "nothing was written, and no request was raised");
});
test("the same record completed is still a draft, and out of draft it opens the activity", async () => {
  assert.match((await run(asks(), { [GOAL_FILE]: { ...whole, status: "proposed" } })).trace.why, /is in draft.*nothing is still to fill/);
  assert.equal((await run(asks(), { [GOAL_FILE]: { ...whole, status: "active" } })).trace.outcome, "done");
});
test("a missing input with no draft is reported in the words it had", async () => {
  assert.equal((await run(asks(), {})).trace.why, "1.1.3.1 waits on strategy/goals exists");
  assert.match((await run(asks(), { [GOAL_FILE]: gaps })).trace.why, /draft/);
});
test("a type with a live record is not blamed when the activity waits on another", async () => {
  const both = asks(has(GOALS, PROBLEM));
  const drafted = { [`${DIR}/strategy/goals/later.json`]: { ...gaps, id: "later" } };
  assert.equal((await run(both, { [GOAL_FILE]: { ...whole, status: "active" }, ...drafted })).trace.why, "1.1.3.1 waits on strategy/goals and strategy/problem exist");
  assert.match((await run(both, drafted)).trace.why, /later\.json is in draft/);
});
test("a task never reads an input in draft, so no model works from one", async () => {
  const { trace, prompts } = await run(asks(has(PROBLEM)), { [`${DIR}/strategy/problem.json`]: { id: "problem", statement: "No kiln" }, [GOAL_FILE]: { ...whole, status: "proposed" } });
  assert.equal(trace.outcome, "done");
  assert.match(prompts[0] ?? "", /No kiln/);
  assert.doesNotMatch(prompts[0] ?? "", /Open a second studio/);
});
test("an exit check does not see an input in draft, and its failure names the draft", async () => {
  const resting: Check = { says: "a goal exists", reads: [GOALS], check: (f) => (f.records.get(GOALS) ?? []).length ? { ok: true, why: "it does" } : { ok: false, why: "it rests on no goal" } };
  const p = asks(has(PROBLEM), resting), problem = { [`${DIR}/strategy/problem.json`]: { id: "problem" } };
  const { trace } = await run(p, { ...problem, [GOAL_FILE]: gaps });
  assert.equal(trace.waitsOn, "end-or-retry/1.1.3.1/1");
  assert.ok(trace.lines.some((l) => l.state === "unmet" && /^exit check fails: it rests on no goal; strategy\/goals\/first\.json is in draft.*still to fill: statement, kind$/.test(l.note)), JSON.stringify(trace.lines));
});
test("a draft of a type the program writes is its own work: its check finds the request it raised, which nobody has approved", async () => {
  const { trace } = await run(asks(), { [GOAL_FILE]: { ...whole, status: "active" } });
  assert.equal(trace.outcome, "done");
  assert.equal(trace.lines.find((l) => l.op === "write")?.note, "through the door");
  assert.equal(writtenTypes(asks()).has(REQUESTS), true);
});
test("a record put back to draft while an activity runs keeps it from being met, and shuts the next one that reads it", async () => {
  const first = asks();
  const p = process(element, { ...first, activities: { ...first.activities, "1.1.3.2": activity({ title: "Read again", entry: has(GOALS), exit: every(GOALS, "is there", () => null), tasks: {} }) } });
  const back = () => ({ [GOAL_FILE]: { ...whole, status: "proposed" } });
  const { trace } = await run(p, { [GOAL_FILE]: { ...whole, status: "active" } }, back);
  assert.deepEqual(trace.lines.filter((l) => l.state).map((l) => `${l.activity} ${l.state}`), ["1.1.3.1 open", "1.1.3.1 waiting", "1.1.3.1 waiting"]);
  assert.equal(trace.outcome, "waiting");
  assert.match(trace.lines.find((l) => l.state === "waiting")?.note ?? "", /^not met: strategy\/goals\/first\.json is in draft/);
  assert.equal(trace.waitsOn, "end-or-retry/1.1.3.1/1");
  assert.match(trace.why, /1\.1\.3\.1 waits on strategy\/goals exists; strategy\/goals\/first\.json is in draft/);
  assert.match(trace.why, /1\.1\.3\.2 waits on strategy\/goals exists; strategy\/goals\/first\.json is in draft/);
});

test("a type is the program's own when any task writes it, and an input otherwise", () => {
  const prompt = { id: "p", text: "P" }, tasks = {
    "1.1.3.1.N1": task.code.compute({ title: "c", reads: [GOALS], writes: "industries", compute: () => [] }),
    "1.1.3.1.N2": task.code.sources({ title: "s", of: ["purpose/competitor"] }),
    "1.1.3.1.N3": task.person({ title: "p", reads: ["validation/research-syntheses"], writes: "validation/research-syntheses", asks: prompt, confirm: { status: "approved" } }),
    "1.1.3.1.N4": task.worker.judge({ title: "j", judges: "it/connections", question: prompt, answers: ["yes", "no"] }),
  };
  const p = process(element, { activities: { "1.1.3.1": activity({ title: "All", entry: met("x"), exit: every(GOALS, "x", () => null), tasks }) } });
  assert.deepEqual([...writtenTypes(p)].toSorted(), ["industries", "purpose/competitor", "validation/research-syntheses"]);
});
test("a record read before this rule carries no mark, so a run picked up again sees what it saw", () => {
  const old: ReadonlyMap<string, readonly ReadRec[]> = new Map([[GOALS, [{ id: "first", value: gaps }]]]);
  const now: ReadonlyMap<string, readonly ReadRec[]> = new Map([[GOALS, [{ id: "first", value: gaps, draft: "first is in draft" }]]]);
  assert.equal(seenBy(asks(), old).records.get(GOALS)?.length, 1);
  const seen = seenBy(asks(), now);
  assert.equal(seen.records.get(GOALS)?.length, 0);
  assert.equal(leftOut(seen, [GOALS]), "; first is in draft");
  assert.equal(leftOut(seen, [PROBLEM]), "");
});

/** The file system is all an import asks for here, so nothing else is provided. */
const runExit = <A, E, R>(e: Effect.Effect<A, E, R>) => Effect.runPromiseExit(e as Effect.Effect<A, E>);
const importer = { element: "1.1.3", run: "r1" }, today = "2026-12-22";
const imports = async (type: Parameters<typeof importRecord>[1], files: Record<string, unknown>, required = true) => {
  const calls: RouterArgs[] = [];
  useRouter((args) => Effect.sync(() => { calls.push(args); return { ok: true }; }));
  const fs = MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, JSON.stringify(v)])));
  const exit = await runExit(importRecord(DIR, type, importer, { required, today }).pipe(Effect.provide(fs)));
  const err = Exit.isFailure(exit) ? exit.cause.reasons.map((r) => (r as { error?: unknown }).error).find((e) => e instanceof RecordMissing) : undefined;
  return { exit, err, calls };
};
test("an import of a type that exists only in draft fails, names the draft and raises no request to write it again", async () => {
  const { err, calls } = await imports(Goal, { [GOAL_FILE]: gaps });
  assert.ok(err instanceof RecordMissing);
  assert.equal(err.request, null);
  assert.equal(err.drafts.length, 1);
  assert.match(err.message, /goal is missing for 1\.1\.3@r1: strategy\/goals\/first\.json is in draft.*still to fill: statement, kind$/);
  assert.equal(calls.length, 0);
});
test("with no record at all the import still raises its one request, and an optional draft is none", async () => {
  const none = await imports(Goal, {});
  assert.equal(none.err?.request, "wants-goal");
  assert.deepEqual(none.err?.drafts, []);
  assert.equal(none.calls.length, 1);
  const optional = await imports(ResearchSynthesis, { [`${DIR}/validation/research-syntheses/s.json`]: { id: "s", status: "draft" } }, false);
  assert.ok(Exit.isSuccess(optional.exit) && Option.isNone(optional.exit.value));
  assert.equal(optional.calls.length, 0);
});
test("an import gives the live records and leaves the drafts out", async () => {
  const { exit } = await imports(Goal, { [GOAL_FILE]: gaps, [`${DIR}/strategy/goals/live.json`]: { ...whole, id: "live", status: "active" } });
  assert.ok(Exit.isSuccess(exit));
  assert.deepEqual(Option.getOrThrow(exit.value).map((r) => r.id), ["live"]);
});
test("an open request, itself not yet approved, is still found, so a second importer joins it", async () => {
  const open = { id: "wants-goal", wants: "goal", from: "1.1.1", about: "goal is missing", basis: ["1.1.1@r0"], status: "requested", raised: today };
  const { calls } = await imports(Goal, { [`${DIR}/operations/requests/wants-goal.json`]: open });
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0]?.input, { ...open, basis: ["1.1.1@r0", "1.1.3@r1"] });
  assert.equal((await imports(Goal, { [`${DIR}/operations/requests/wants-goal.json`]: open, [GOAL_FILE]: gaps })).calls.length, 0, "the record is there now, in draft");
});

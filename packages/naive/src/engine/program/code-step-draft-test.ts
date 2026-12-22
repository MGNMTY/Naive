// A code step, and a test of need, open the business's files themselves, and an input in draft is not there for them
// either (EE-496; B7, docs/master/B7-ownership-and-master-records/record-draft.md, section 7.1). An input in draft
// that did not stop a task or an import is said to be left out.
//
//   node packages/naive/src/engine/program/code-step-draft-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, Exit, ManagedRuntime, Option } from "effect";
import * as WorkflowEngine from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs, memoryFs, readJson } from "../../core/effect/fs.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter } from "../../core/effect/router-port.ts";
import { runSync } from "../../core/effect/run.ts";
import { Connection } from "../../records/types/connection.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Meeting } from "../../records/types/meeting.record.ts";
import { Request } from "../../records/types/request.record.ts";
import type { CodeStep } from "../element-code/types.ts";
import { gatherFacts, judge } from "../prerequisites.ts";
import { readsAsMissing } from "../record-draft.ts";
import { recordsUnder, readRecord } from "../workflow-facts.ts";
import { importRecord } from "./import.ts";
import { withoutDrafts } from "./live-files.ts";
import { activity, asWhen, every, has, process, task, type Activity } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const DIR = "/v", GOALS = "strategy/goals", PROBLEM = "strategy/problem", REQUESTS = "operations/requests", SYNTHESES = "validation/research-syntheses";
const goal = (id: string, status: string) => ({ id, statement: "Open a second studio", kind: "venture", status });
const asked = { id: "permit", wants: "obligation", from: "1.1.3.1", about: "A kiln permit", basis: ["strategy/goals/first"], status: "requested" };
const synthesis = { id: "s", title: "Kilns", status: "draft" };
const problem = { "strategy/problem.json": { id: "problem", statement: "No kiln" } };
const element = { id: "1.1.3", level: 3 };
const from = { element: null, from: "strategy/code-step-draft", step: "s1" };
const texts = (files: Readonly<Record<string, unknown>>) => Object.fromEntries(Object.entries(files).map(([k, v]) => [`${DIR}/${k}`, JSON.stringify(v)]));

/** A step written as the shipped ones are: it is given the folder, and counts the goals it finds there. */
const countGoals: CodeStep = { ...from, kind: "body", run: (ctx) => Effect.map(recordsUnder<{ id: string }>(ctx.dir, GOALS), (gs) => ({ ok: true, why: `goals: ${gs.map((g) => g.record.id).join(", ") || "none"}` })) };
const goalsExist: CodeStep = { ...from, kind: "test", run: (ctx) => Effect.map(recordsUnder(ctx.dir, GOALS), (gs) => ({ holds: gs.length > 0, why: `${gs.length} goals` })) };
const writesRequest = { "1.1.3.1.N9": task.code.compute({ title: "Ask", reads: [PROBLEM, GOALS], writes: REQUESTS, compute: () => [] }) };

const run = async (a: Partial<Activity>, files: Readonly<Record<string, unknown>>) => {
  useRouter(() => Effect.succeed({ ok: true }));
  const p = process(element, { maxTries: 1, activities: { "1.1.3.1": activity({ title: "Read", entry: has(PROBLEM), exit: every(PROBLEM, "is there", () => null), tasks: {}, ...a }) } });
  const rt = ManagedRuntime.make(programLayer(p, DIR, { fs: MemoryFs(texts({ ...problem, ...files })), model: ModelFake(() => ({ text: null, calls: [], usage: null, model: "fake" })) }, WorkflowEngine.layerMemory));
  try { return await rt.runPromise(runProgram(p, DIR)); } finally { await rt.dispose(); }
};
const rule = { tasks: { "1.1.3.1.N1": task.code.rule("Count", countGoals) } };

test("a rule task does not find an input in draft, and its line says which one was left out", async () => {
  const line = (await run(rule, { "strategy/goals/first.json": goal("first", "proposed"), "strategy/goals/second.json": goal("second", "active") })).lines.find((l) => l.task === "1.1.3.1.N1");
  assert.match(line?.note ?? "", /goals: second; strategy\/goals\/first\.json is in draft/);
});
test("a test of need does not count an input in draft, so what rests on one is not needed yet", async () => {
  const when = { when: [asWhen(goalsExist)] };
  const { lines } = await run(when, { "strategy/goals/first.json": goal("first", "proposed") });
  assert.match(lines.at(-1)?.note ?? "", /^not needed now .*: 0 goals; strategy\/goals\/first\.json is in draft/);
  assert.match((await run(when, { "strategy/goals/first.json": goal("first", "active") })).lines.at(-1)?.note ?? "", /^exit check passes/);
});
test("a code step finds the drafts of a type the program's own tasks write, and so does its exit check", async () => {
  const own: CodeStep = { ...from, kind: "body", run: (ctx) => Effect.map(readRecord<{ id: string }>(ctx.dir, `${SYNTHESES}/s.json`), (r) => ({ ok: true, why: `found ${r?.id ?? "nothing"}` })) };
  const files = { "validation/research-syntheses/s.json": synthesis }, tasks = { "1.1.3.1.N1": task.code.rule("Find", own) };
  const writes = { "1.1.3.1.N9": task.code.compute({ title: "Sum up", reads: [PROBLEM], writes: SYNTHESES, compute: () => [] }) };
  const note = async (t: Activity["tasks"]) => (await run({ tasks: t }, files)).lines.find((l) => l.task === "1.1.3.1.N1")?.note ?? "";
  assert.match(await note({ ...tasks, ...writes }), /found s$/);
  assert.equal((await run({ exit: every(SYNTHESES, "has a title", (r) => r.value.title ? null : "no title"), tasks: writes }, files)).outcome, "done", "its exit check sees the draft too");
  assert.match(await note(tasks), /found nothing; validation\/research-syntheses\/s\.json is in draft/);
});
test("a request just raised and a planned meeting are complete and only wait, so nothing reads them as missing; a declared connection is a draft", async () => {
  const meeting = { id: "weekly", status: "planned" }, connection = { id: "bank", status: "declared" };
  assert.equal(readsAsMissing(Request, "operations/requests/permit.json", asked), null);
  assert.equal(readsAsMissing(Meeting, "operations/meetings/weekly.json", meeting), null);
  assert.match(readsAsMissing(Connection, "it/connections/bank.json", connection) ?? "", /it\/connections\/bank\.json is in draft/);
  // A program that reads a request and writes none: its entry guard, its exit check and an import all find it.
  const { outcome, why } = await run({ entry: has(REQUESTS), exit: every(REQUESTS, "says what it is about", (r) => r.value.about ? null : "about nothing") }, { "operations/requests/permit.json": asked });
  assert.equal(outcome, "done", why);
  const found = await Effect.runPromise(importRecord(DIR, Request, { element: "1.1.3", run: "r1" }, { required: true, today: "2026-12-22" }).pipe(Effect.provide(MemoryFs(texts({ "operations/requests/permit.json": asked })))) as Effect.Effect<Option.Option<readonly { id: string }[]>>);
  assert.deepEqual(Option.getOrThrow(found).map((r) => r.id), ["permit"]);
});
test("a task whose optional input is in draft goes on without it, and says so", async () => {
  const { lines, outcome } = await run({ tasks: writesRequest }, { "strategy/goals/first.json": { id: "first", status: "proposed" } });
  assert.equal(outcome, "done");
  assert.match(lines.find((l) => l.task === "1.1.3.1.N9" && l.op === "read")?.note ?? "", /^read strategy\/problem, strategy\/goals; strategy\/goals\/first\.json is in draft, so it does not count yet, still to fill: statement, kind$/);
});

test("every way a step can open a file gives the same answer, and a file that can never be a draft is untouched", async () => {
  const p = process(element, { activities: { "1.1.3.1": activity({ title: "Read", entry: has(PROBLEM), exit: every(PROBLEM, "x", () => null), tasks: {} }) } });
  const seen = withoutDrafts(p, DIR, memoryFs(texts({ ...problem, "strategy/goals/first.json": goal("first", "proposed"), "strategy/goals/second.json": goal("second", "active") })));
  const at = `${DIR}/strategy/goals/first.json`, all = <A, E>(e: Effect.Effect<A, E>) => Effect.runPromiseExit(e);
  assert.deepEqual(await all(seen.fs.exists(at)), Exit.succeed(false));
  assert.deepEqual(await all(seen.fs.stat(at)), Exit.succeed(null));
  assert.ok(Exit.isFailure(await all(seen.fs.readText(at))) && Exit.isFailure(await all(seen.fs.readBytes(at))));
  assert.ok(Exit.isFailure(await all(readJson(at).pipe(Effect.provideService(VentureFs, seen.fs)))));
  assert.deepEqual(await all(seen.fs.list(`${DIR}/strategy/goals`)), Exit.succeed(["second.json"]));
  assert.deepEqual(await all(Effect.map(seen.fs.listEntries(`${DIR}/strategy/goals`), (es) => es.map((e) => e.name))), Exit.succeed(["second.json"]));
  assert.deepEqual(await all(Effect.map(seen.fs.listTree(DIR), (xs) => xs.filter((x) => x.endsWith(".json")))), Exit.succeed(["strategy/goals/second.json", "strategy/problem.json"]));
  assert.equal(seen.left().length, 1);
});

test("an import of an optional input that exists only in draft is none, and a warning names the draft", async () => {
  const said: string[] = [], real = { log: console.log, warn: console.warn, error: console.error };
  const keep = (...a: unknown[]) => { said.push(a.map(String).join(" ")); };
  const optional = (files: Readonly<Record<string, unknown>>) => Effect.runPromise(importRecord(DIR, Goal, { element: "1.1.3", run: "r1" }, { required: false, today: "2026-12-22" }).pipe(Effect.provide(MemoryFs(texts(files)))) as Effect.Effect<Option.Option<unknown>>);
  Object.assign(console, { log: keep, warn: keep, error: keep });
  try {
    assert.ok(Option.isNone(await optional({})));
    assert.deepEqual(said, [], "no record at all is not a draft left out");
    assert.ok(Option.isNone(await optional({ "strategy/goals/first.json": goal("first", "proposed") })));
  } finally { Object.assign(console, real); }
  assert.match(said.join("\n"), /goal is left out for 1\.1\.3@r1: strategy\/goals\/first\.json is in draft/);
});

test("the reason names a draft by the path a person writes to, whatever folder the layout keeps it in", () => {
  const dir = mkdtempSync(join(tmpdir(), "draft-layout-")), ref = { kind: "record", ref: GOALS } as const;
  try {
    for (const [path, body] of Object.entries({ "venture.json": { id: "kiln", layout: "structured" }, "k-base/strategy/goals/first.json": goal("first", "proposed") })) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), JSON.stringify(body));
    }
    assert.match(JSON.stringify(judge([ref], runSync(gatherFacts(dir, [ref])))), /: strategy\/goals\/first\.json is in draft/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

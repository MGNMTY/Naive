// A person's no is kept with its reason, and a later run asks again only when something it rested on changed, or on the day
// they named (EE-644, docs/master/B15-programs/no-is-kept.md), on the real runner, the real door and a folder. The model is
// a stand-in, and the person is played by the test. External Relationships met it on 12.2.1.1. The rules are those of
// docs/master/B15-programs/models/kept-no/KeptNo.tla.
//   node packages/naive/src/engine/program/no-is-kept-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runPromise } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { due, readRuns, type DueProgram, type WorkflowRun } from "../due.ts";
import { create, modify, placeOf } from "./acts.ts";
import { leaving } from "./ask-first.ts";
import { activity, every, has, process as program, task, type Facts, type Program, type Task } from "./program.ts";
import type { RunTrace, Said } from "./run.ts";
import { startRun } from "./start.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier), UP = "13.2.3.1", ASK = "Who answers for this project?", NOT_NOW = "we do not change over this year";
const DAY1 = "2026-06-01T09:00:00.000Z", DAY2 = "2026-06-02T09:00:00.000Z", DAY9 = "2026-06-09T09:00:00.000Z";
const buying = (f: Facts): string => `TEST ONLY: change over to ${String(f.records.get(SUPPLIERS)?.[0]?.value["name"])}`;
const sponsored = every(PROJECTS, "has a sponsor", (r) => (r.value["sponsor"] ? null : "has none"));
const of = (tasks: readonly Task[], exit = sponsored): Program => program({ id: "13.2.3", level: 3 }, {
  maxTries: 1,
  activities: { [UP]: activity({ title: "Set up a project", entry: has(SUPPLIERS), exit, tasks: Object.fromEntries(tasks.map((t, n) => [`${UP}.N${n + 1}`, t])) }) },
});
const who = task.person({ title: "Say who answers for it", act: create(Project), reads: [Supplier], asks: { id: "sponsor", text: ASK }, fill: ["sponsor"], confirm: {} });
/** Code works the project out from the supplier's name, and a person says who answers for it. */
const byCode = of([leaving(task.code.compute({ title: "Set the project up", act: create(Project), reads: [Supplier], compute: (f) => [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: buying(f) } }] }), ["sponsor"]), who]);
/** The same, and a model writes it, in other words each time. */
const byModel = of([leaving(task.worker.generate({ title: "Set the project up", act: create(Project), reads: [Supplier], fills: ["id", "name", "purpose"], prompt: { id: "13.2.3.1/plan", text: "What is the project?" } }), ["sponsor"]), who]);
/** A person says yes to each project that is there. A no writes nothing. */
const goAhead = of([task.person({ title: "Say yes", act: modify(Project, ["status"]), reads: [Project], asks: { id: "go", text: "Go ahead with this?" }, only: (r) => r.value["status"] === "proposed", confirm: { status: "active" } })],
  every(PROJECTS, "is active", (r) => (r.value["status"] === "active" ? null : `${r.id} is not active`)));
const project = (id: string, more: Record<string, unknown> = {}) => ({ id, name: `TEST ${id}`, purpose: "TEST ONLY", sponsor: "ana", manager: "ben", status: "proposed", ...more });

type Ran = { readonly trace: RunTrace; readonly line: WorkflowRun | null };
const business = (p: Program) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-kept-no-"));
  const put = (rel: string, v: unknown) => { const at = ventureFile(dir, rel); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  const supplier = (more: Record<string, unknown> = {}) => put(`${SUPPLIERS}/sup-1.json`, { id: "sup-1", name: "Boxes Ltd", status: "approved", ...more });
  supplier();
  let written = 0;
  const answers = { get "13.2.3.1/plan"() { return [JSON.stringify([{ id: "boxes", name: "TEST boxes", purpose: `TEST ONLY, in words ${++written}` }])]; } };
  /** Each call is one the loop or a person makes on that day, with nothing carried over but the folder. */
  const on = async (day: string, how: Parameters<typeof startRun>[2] = {}): Promise<Ran> => {
    process.env["NAIVE_NOW"] = day;
    const s = await runPromise(startRun(p, dir, { saved: { answers }, ...how }));
    assert.ok(s.kind === "ran", JSON.stringify(s));
    return { trace: s.trace, line: s.recorded };
  };
  const says = (day: string, r: Ran, said: Said & { readonly records?: Readonly<Record<string, Said>> }, by = "ana") => on(day, { answer: { ...said, run: r.trace.run!, wait: String(r.trace.waitsOn), by } });
  return {
    dir, put, supplier, on, says, model: () => written,
    /** Says no, and ends the run where it asks to try again. */
    no: async (day: string, r: Ran, said: Omit<Said, "answer"> = { why: NOT_NOW }): Promise<Ran> => {
      const n = await says(day, r, { answer: "reject", ...said });
      return n.trace.waitsOn?.startsWith("end-or-retry/") ? on(day, { answer: { run: n.trace.run!, wait: n.trace.waitsOn, answer: "end" } }) : n;
    },
    lines: () => runPromise(readRuns(dir)),
    has: (id: string): boolean => existsSync(ventureFile(dir, `${PROJECTS}/${id}.json`)),
    read: (id: string): Record<string, unknown> => JSON.parse(readFileSync(ventureFile(dir, `${PROJECTS}/${id}.json`), "utf8")),
    held: () => { const at = ventureFile(dir, "_drafts"); return existsSync(at) ? readdirSync(at) : []; },
  };
};
const told = (r: Ran): string => r.trace.lines.map((l) => l.note.replaceAll("\n", " ")).join("; ");
/** The question a run stands at, or a failure that says what it did instead. */
const question = (r: Ran) => {
  const q = r.trace.lines.findLast((l) => l.wait === r.trace.waitsOn)?.question;
  assert.ok(q?.kind === "confirm", `nobody was asked. The run is ${r.trace.outcome}: ${told(r)}`);
  return q;
};
/** A run that asked nobody anything, and closed. */
const quiet = (r: Ran): Ran => {
  assert.deepEqual([r.trace.outcome, r.trace.waitsOn], ["waiting", undefined], `somebody was asked: ${JSON.stringify(r.trace.lines.findLast((l) => l.wait === r.trace.waitsOn)?.question)}`);
  return r;
};

test("the next run asks nobody the same again, and says who said no, when, why, and what it waits for", async () => {
  const b = business(byCode), first = await b.on(DAY1); question(first);
  await b.no(DAY1, first);
  const next = quiet(await b.on(DAY2));
  assert.notEqual(next.trace.run, first.trace.run, "a run of its own");
  assert.match(next.trace.why, /ana said no to boxes on 2026-06-01: we do not change over this year/);
  assert.match(next.trace.why, /asked again when/);
  assert.equal(next.line?.outcome, "incomplete", "a no is no failure");
  assert.ok(next.line?.waits_for?.includes(SUPPLIERS), JSON.stringify(next.line));
});

test("the no goes on from run to run", async () => {
  const b = business(byCode);
  await b.no(DAY1, await b.on(DAY1));
  for (const day of [DAY2, DAY2, DAY9]) assert.match(quiet(await b.on(day)).trace.why, /ana said no to boxes on 2026-06-01/);
});

test("it asks again once what the no rested on has changed, and says what changed and what they said before", async () => {
  const b = business(byCode);
  await b.no(DAY1, await b.on(DAY1));
  b.supplier({ name: "Crates Ltd" });
  const next = await b.on(DAY2), q = question(next);
  assert.equal(q.records[0]?.value["purpose"], "TEST ONLY: change over to Crates Ltd");
  assert.match(told(next), /asked again.*sup-1 changed since ana said no on 2026-06-01: we do not change over this year/);
});

test("a change that leaves the question word for word as it was asks nobody", async () => {
  const b = business(byCode);
  await b.no(DAY1, await b.on(DAY1));
  b.supplier({ notes: "TEST ONLY: they moved" });
  quiet(await b.on(DAY2));
  b.supplier({ name: "Crates Ltd" });
  question(await b.on(DAY9));
});

test("a day they name brings the question back on that day, and not before", async () => {
  const b = business(byCode);
  await b.no(DAY1, await b.on(DAY1), { why: NOT_NOW, until: "2026-06-09" });
  assert.match(quiet(await b.on(DAY2)).trace.why, /or on 2026-06-09/);
  const then = await b.on(DAY9);
  assert.equal(question(then).records[0]?.id, "boxes");
  assert.match(told(then), /2026-06-09.*ana named/);
});

test("a day that is none, or has passed, or goes with a yes, is sent back and said, never dropped", async () => {
  const b = business(byCode);
  let r = await b.on(DAY2);
  for (const [said, why] of [[{ answer: "reject", why: NOT_NOW, until: "next year" }, /next year is no day/], [{ answer: "reject", why: NOT_NOW, until: "2026-02-31" }, /2026-02-31 is no day/], [{ answer: "reject", why: NOT_NOW, until: "2026-06-02" }, /has come already/], [{ answer: "confirm", fill: { sponsor: "ana" }, until: "2026-06-09" }, /only a no/]] as const) {
    r = await b.says(DAY2, r, said);
    assert.match(String(question(r).records[0]?.back), why);
  }
  assert.equal(b.has("boxes"), false);
});

test("while nothing changed the model is not asked to write it again", async () => {
  const b = business(byModel), first = await b.on(DAY1); question(first);
  await b.no(DAY1, first);
  const before = b.model();
  quiet(await b.on(DAY2));
  assert.equal(b.model(), before, "the model wrote it again");
  b.supplier({ name: "Crates Ltd" });
  question(await b.on(DAY9));
  assert.equal(b.model(), before + 1);
});

test("a no to a record that is there is kept too, and a new record is asked about alone", async () => {
  const b = business(goAhead);
  b.put(`${PROJECTS}/one.json`, project("one"));
  await b.no(DAY1, await b.on(DAY1));
  quiet(await b.on(DAY2));
  b.put(`${PROJECTS}/two.json`, project("two"));
  const next = await b.on(DAY2);
  assert.deepEqual(question(next).records.map((r) => r.id), ["two"]);
  const done = await b.says(DAY2, next, { answer: "confirm" });
  assert.deepEqual([done.trace.waitsOn, b.read("two")["status"], b.read("one")["status"]], [undefined, "active", "proposed"], told(done));
  b.put(`${PROJECTS}/one.json`, project("one", { purpose: "TEST ONLY: half the price" }));
  assert.deepEqual(question(await b.on(DAY9)).records.map((r) => r.id), ["one"]);
});

test("a no answers the question it was said to: another question about the same record is still put, in that run and in the next", async () => {
  const two = of([
    task.person({ title: "Go ahead", act: modify(Project, ["status"]), reads: [Project], asks: { id: "go", text: "Go ahead with this?" }, only: (r) => r.value["status"] === "proposed", confirm: { status: "active" } }),
    task.person({ title: "Drop it", act: modify(Project, ["status"]), reads: [Project], asks: { id: "drop", text: "Drop this for good?" }, only: (r) => r.value["status"] === "proposed", confirm: { status: "cancelled" } }),
  ], every(PROJECTS, "is settled", (r) => (r.value["status"] === "proposed" ? "is open" : null)));
  const b = business(two);
  b.put(`${PROJECTS}/one.json`, project("one"));
  const go = await b.on(DAY1), drop = await b.says(DAY1, go, { answer: "reject", why: NOT_NOW });
  assert.deepEqual([question(go).text, question(drop).text], ["Go ahead with this?", "Drop this for good?"]);
  await b.on(DAY1, { answer: { run: drop.trace.run!, wait: String(drop.trace.waitsOn), answer: "end" } });
  const next = await b.on(DAY2);
  assert.equal(question(next).text, "Drop this for good?", "the no to going ahead stands, and the other question was never answered");
  await b.no(DAY2, next, { why: "not yet" });
  assert.deepEqual(quiet(await b.on(DAY9)).trace.noes?.map((n) => n.asks).toSorted(), ["13.2.3.1.N1", "13.2.3.1.N2"]);
});

test("a draft the door held is not asked about again after a no", async () => {
  const mine = { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY", sponsor: "ana" };
  const b = business(of([task.code.compute({ title: "Name them", act: modify(Project, ["manager"]), reads: [Project], compute: (f) => (f.records.get(PROJECTS) ?? []).filter((r) => r.value["manager"] === undefined).map((r) => ({ id: r.id, value: { ...r.value, manager: "cas" } })) })],
    every(PROJECTS, "has somebody who runs it", (r) => (r.value["manager"] ? null : "has nobody"))));
  b.put(`${PROJECTS}/boxes.json`, mine);
  const first = await b.on(DAY1);
  assert.equal(question(first).records[0]?.value["manager"], "cas");
  await b.no(DAY1, first, { why: "not Cas" });
  quiet(await b.on(DAY2));
  assert.deepEqual([b.read("boxes"), b.held().filter((x) => x.endsWith(".draft"))], [mine, []]);
});

test("a no given before the person ends the run at another question is kept", async () => {
  const b = business(goAhead);
  for (const id of ["one", "two"]) b.put(`${PROJECTS}/${id}.json`, project(id));
  const both = await b.on(DAY1), left = await b.says(DAY1, both, { answer: "reject", records: { one: { answer: "reject", why: NOT_NOW } } });
  assert.deepEqual(question(left).records.map((r) => r.id), ["two"]);
  await b.on(DAY1, { answer: { run: left.trace.run!, wait: String(left.trace.waitsOn), answer: "end" } });
  assert.deepEqual(question(await b.on(DAY2)).records.map((r) => r.id), ["two"]);
});

test("a yes to the changed question ends the no", async () => {
  const b = business(byCode);
  await b.no(DAY1, await b.on(DAY1));
  b.supplier({ name: "Crates Ltd" });
  const done = await b.says(DAY2, await b.on(DAY2), { answer: "confirm", fill: { sponsor: "ana" } });
  assert.deepEqual([done.trace.outcome, b.read("boxes")["sponsor"]], ["done", "ana"], told(done));
  assert.deepEqual(done.line?.noes ?? [], []);
  rmSync(ventureFile(b.dir, `${PROJECTS}/boxes.json`));
  b.supplier();
  question(await b.on(DAY9));
});

test("a person who changes their mind runs it again, and is asked", async () => {
  const b = business(byCode);
  await b.no(DAY1, await b.on(DAY1));
  const next = quiet(await b.on(DAY2));
  question(await b.on(DAY2, { rerun: { run: next.trace.run!, step: UP, by: "ana" } }));
});

test("the loop starts it when what the no rested on is written or on the day, and not otherwise", async () => {
  const p: DueProgram = { key: "capabilities/13.2.3", function: "capabilities", title: "TEST", triggers: [{ kind: "request" }] } as DueProgram;
  const b = business(byCode);
  const status = (written: Parameters<typeof due>[2], day: string, runs: readonly WorkflowRun[]) => due([p], runs, written, day)[0]!;
  await b.no(DAY1, await b.on(DAY1), { why: NOT_NOW, until: "2026-06-09" });
  for (const again of [false, true]) {
    if (again) quiet(await b.on(DAY2));
    const runs = await b.lines(), still = status([], DAY2, runs);
    assert.notEqual(still.status, "due", still.why);
    assert.match(still.why, /said no/);
    const news = status([{ route: `${SUPPLIERS}/sup-1`, at: "2026-06-03T00:00:00.000Z" }], "2026-06-03T09:00:00.000Z", runs), day = status([], DAY9, runs);
    assert.deepEqual([news.status, day.status], ["due", "due"], `${news.why} | ${day.why}`);
    assert.match(day.why, /2026-06-09/);
  }
});

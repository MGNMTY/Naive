// A process that changes records of a kind looks once more, before it says done, for ones that appeared since it read
// them. Without it, a record another process makes a moment too late is passed over and both runs say done.
//   node packages/naive/src/engine/program/look-again-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { runSession } from "../../core/effect/program-run.ts";
import { record } from "../../core/provenance.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import "../../router/router.ts";
import { create, modify, own, placeOf, type Act } from "./acts.ts";
import { activity, every, process as program, task, type Program, type Rec } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

const byRun = (dir: string, rel: string) => record(dir, { entity: rel, route: rel.replace(/\.json$/, ""), activity: "write", agent: { kind: "agent", id: "a", via: "program", session: runSession({ run: "other", task: "N1" }) } });
const PROJECTS = placeOf(Project);
const always = { says: "always", reads: [], holds: () => true };
const anything = every(PROJECTS, "is there", () => null);
const project = (id: string) => ({ id, name: `TEST ${id}`, purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet" });
const business = (p: Program, model: ReturnType<typeof ModelFake> = ModelFake(() => assert.fail("no model is asked"))) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-look-again-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); if (rel.startsWith(PROJECTS)) byRun(dir, rel); };
  put("venture.json", { id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(`${PROJECTS}/p-1.json`, project("p-1"));
  const rt = ManagedRuntime.make(programLayer(p, dir, { model }, layerMemory));
  return { appears: (id: string) => put(`${PROJECTS}/${id}.json`, project(id)), manager: (id: string) => (JSON.parse(readFileSync(join(dir, `${PROJECTS}/${id}.json`), "utf8")) as { manager: string }).manager, say: (t: RunTrace, said: Said) => rt.runPromise(runProgram(p, dir, { answer: { run: t.run!, wait: t.waitsOn!, by: "ana", ...said } })), run: (o: { subject?: string } = {}) => rt.runPromise(runProgram(p, dir, o)), end: () => rt.dispose() };
};
/** One activity that names a manager on every project it is shown. `during` runs after the task has read. */
const names = (during: (_go: number) => void, act: Act = modify(Project, ["manager"])) => {
  let goes = 0;
  const work = activity({ title: "Name a manager", entry: always, exit: anything, tasks: { "13.2.2.1.N1": task.code.compute({ title: "Name one", act, reads: [], compute: (f) => {
    during(++goes);
    return (f.records.get(PROJECTS) ?? []).filter((r) => !act.ids || act.ids.some((start) => r.id.startsWith(start))).map((r): Rec => ({ id: r.id, value: { ...r.value, manager: "Test Manager" } }));
  } }) } });
  return { work, goes: () => goes };
};
const only = (activities: Program["activities"], over: object = {}): Program => program({ id: "13.2.2", level: 3 }, { activities, ...over });

test("a record that appears after a process read is found before the process says done, and changed too", async () => {
  const w = names((go) => { if (go === 1) b.appears("p-2"); }), b = business(only({ "13.2.2.1": w.work }));
  const did = await b.run();
  assert.deepEqual([did.outcome, b.manager("p-1"), b.manager("p-2")], ["done", "Test Manager", "Test Manager"]);
  assert.ok(did.lines.some((l) => /p-2/.test(l.note ?? "") && /since/.test(l.note ?? "")), "the run says which record appeared");
  await b.end();
});

test("a record that appears while a later activity works is found before the process says done", async () => {
  const w = names(() => {});
  let later = 0;
  const b = business(only({
    "13.2.2.1": w.work,
    "13.2.2.2": activity({ title: "Later", entry: { says: "a manager is named", reads: [PROJECTS], holds: (f) => (f.records.get(PROJECTS) ?? []).some((r) => r.value["manager"] === "Test Manager") }, exit: anything, tasks: { "13.2.2.2.N1": task.code.compute({ title: "Work on", act: create(Supplier), reads: [], compute: () => { if (++later === 1) b.appears("p-2"); return []; } }) } }),
  }));
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.manager("p-2"), "Test Manager");
  await b.end();
});

test("when nothing appears the work is done once", async () => {
  const w = names(() => {}), b = business(only({ "13.2.2.1": w.work }));
  assert.deepEqual([(await b.run()).outcome, w.goes()], ["done", 1]);
  await b.end();
});

test("a record the run made itself is no news to it", async () => {
  const w = names(() => {}), b = business(only({
    "13.2.2.1": w.work,
    "13.2.2.2": activity({ title: "Make one", entry: always, exit: anything, tasks: { "13.2.2.2.N1": task.code.compute({ title: "Make it", act: create(Project), reads: [], compute: () => [{ id: "p-own", value: project("p-own") }] }) } }),
  }));
  assert.deepEqual([(await b.run()).outcome, w.goes()], ["done", 1]);
  await b.end();
});

test("a process that says how its records are named looks again only for those", async () => {
  const w = names((go) => { if (go === 1) b.appears("other-1"); if (go === 1) b.appears("p-2"); }, modify(Project, ["manager"], { ids: ["p-"] })), b = business(only({ "13.2.2.1": w.work }));
  assert.equal((await b.run()).outcome, "done");
  assert.deepEqual([b.manager("p-2"), b.manager("other-1"), w.goes()], ["Test Manager", "nobody yet", 2]);
  await b.end();
  const quiet = names((go) => { if (go === 1) q.appears("other-1"); }, modify(Project, ["manager"], { ids: ["p-"] })), q = business(only({ "13.2.2.1": quiet.work }));
  assert.deepEqual([(await q.run()).outcome, quiet.goes()], ["done", 1]);
  await q.end();
});

test("a run for one record does not take up the others that appear", async () => {
  const w = names((go) => { if (go === 1) b.appears("p-2"); }), b = business(only({ "13.2.2.1": w.work }, { subject: Project }));
  assert.deepEqual([(await b.run({ subject: "p-1" })).outcome, w.goes(), b.manager("p-2")], ["done", 1, "nobody yet"]);
  await b.end();
});

test("when records keep appearing the run stops after its tries and asks a person, and never goes on for ever", async () => {
  const w = names((go) => { b.appears(`p-${go + 1}`); }), b = business(only({ "13.2.2.1": w.work }, { maxTries: 3 }));
  const did = await b.run();
  assert.deepEqual([did.outcome, did.waitsOn, w.goes()], ["waiting", "end-or-retry/13.2.2.1/1", 3]);
  await b.end();
});

test("when records keep appearing after the work passed its check, the run asks a person after its tries too", async () => {
  let n = 1;
  const w = names(() => {}), coming = { ...w.work, exit: every(PROJECTS, "is there", (r) => { if (r.id === "p-1") b.appears(`p-${++n}`); return null; }) };
  const b = business(only({ "13.2.2.1": coming }, { maxTries: 3 })), did = await b.run();
  assert.deepEqual([did.outcome, did.waitsOn, w.goes()], ["waiting", "end-or-retry/13.2.2.1/1", 3]);
  await b.end();
});

/** A person names the manager of every project that has none. */
const personNames = activity({ title: "Name a manager", entry: always, exit: anything, tasks: { "13.2.2.1.N1": task.person({
  title: "Name one", act: modify(Project, ["status", "manager"]), reads: [Project], asks: { id: "name", text: "Who manages it?" }, confirm: { status: "active" }, fill: ["manager"], only: (r) => r.value["status"] === "proposed",
}) } });
const asks = (t: RunTrace): readonly string[] => t.lines.filter((l) => l.wait !== undefined).map((l) => l.note?.split("reject ").at(-1) ?? "");

test("a person is asked about a record that appeared while they answered, and not again about the one they settled", async () => {
  const b = business(only({ "13.2.2.1": personNames })), first = await b.run();
  b.appears("p-2");
  const second = await b.say(first, { answer: "confirm", fill: { manager: "Test Manager" } });
  assert.deepEqual([second.outcome, asks(second)], ["waiting", ["p-1", "p-2"]]);
  assert.equal((await b.say(second, { answer: "confirm", fill: { manager: "Other Manager" } })).outcome, "done");
  assert.deepEqual([b.manager("p-1"), b.manager("p-2")], ["Test Manager", "Other Manager"]);
  await b.end();
});

test("a person who said no to one record is not asked about it again because another appeared", async () => {
  const b = business(only({ "13.2.2.1": personNames })), first = await b.run();
  b.appears("p-2");
  const second = await b.say(first, { answer: "reject" });
  assert.deepEqual(asks(second), ["p-1", "p-2"]);
  await b.end();
});

test("a model that is asked once for each record is asked only for the one that appeared", async () => {
  const about: string[] = [], model = ModelFake((a) => {
    const id = /p-\d/.exec(JSON.stringify(a))![0]; about.push(id); if (about.length === 1) b.appears("p-2");
    return { text: JSON.stringify([{ id, manager: "Test Manager" }]), calls: [], usage: null, model: "test" };
  });
  const b = business(only({ "13.2.2.1": activity({ title: "Name a manager", entry: always, exit: anything, tasks: { "13.2.2.1.N1": task.worker.generate({
    title: "Name one", act: modify(Project, ["manager"]), fills: ["manager"], reads: [Project], prompt: { id: "name", text: "NAME" }, each: (f) => (f.records.get(PROJECTS) ?? []).map((r) => ({ about: r.id, inputs: { project: r.id }, fixed: { id: r.id } })),
  }) } }) }), model);
  assert.equal((await b.run()).outcome, "done");
  assert.deepEqual([about, b.manager("p-1"), b.manager("p-2")], [["p-1", "p-2"], "Test Manager", "Test Manager"]);
  await b.end();
});

test("a record another process wrote is no news to a task that reads back only its own", async () => {
  let goes = 0;
  const work = activity({ title: "Name a manager on its own projects", entry: always, exit: anything, tasks: { "13.2.2.1.N1": task.code.compute({ title: "Name one", act: modify(Project, ["manager"]), reads: [own(Project, ["p-"])], compute: (f) => {
    if (++goes === 1) { b.appears("other-1"); b.appears("p-2"); }
    return (f.records.get(PROJECTS) ?? []).map((r): Rec => ({ id: r.id, value: { ...r.value, manager: "Test Manager" } }));
  } }) } }), b = business(only({ "13.2.2.1": work }));
  const did = await b.run();
  assert.deepEqual([did.outcome, goes, b.manager("p-1"), b.manager("p-2"), b.manager("other-1")], ["done", 2, "Test Manager", "Test Manager", "nobody yet"]);
  assert.ok(!did.lines.some((l) => /other-1 appeared|other-1, /.test(l.note ?? "")), "the run went back for another process's record");
  await b.end();
});

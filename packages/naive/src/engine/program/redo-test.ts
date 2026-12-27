// A record changes while a run waits for a person: the steps that rest on it are done again, then the person is asked again
// (EE-583), on the real runner, the real door and a folder, with a new program for each call. The person is played by the
// test, and no model is asked. The rules are those of docs/master/B15-programs/models/redo/Redo.tla.
//   node packages/naive/src/engine/program/redo-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { runSession } from "../../core/effect/program-run.ts";
import { record } from "../../core/provenance.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Project } from "../../records/types/project.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { ASK, boxes, PROJECTS, REQUESTS, SET_UP, settingUp, SUPPLIERS } from "./beside-for-tests.ts";
import { activity, every, met, process as program, task, type Program } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const PLAN = `${PROJECTS}/boxes`, PAY = `${REQUESTS}/pay-boxes`, SUPPLIER = `${SUPPLIERS}/sup-1`, GOALS = placeOf(Goal);
const OTHER = { ...boxes, name: "TEST Other boxes" }, FOR_OTHER = "TEST ONLY for TEST Other boxes", FOR_BOXES = "TEST ONLY for TEST Boxes";
const notes = (t: RunTrace): string => t.lines.map((l) => `${l.activity} ${l.note}`).join("\n");

const business = (p: Program = settingUp) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-redo-")), at = (rel: string) => ventureFile(dir, `${rel}.json`);
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), JSON.stringify(v)); };
  const get = (rel: string): Value => JSON.parse(readFileSync(at(rel), "utf8")) as Value;
  put("venture", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  put(SUPPLIER, boxes);
  const run = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, {}));
    try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); }
  };
  const says = (t: RunTrace, answer: Said["answer"]) => run({ answer: { run: t.run!, wait: String(t.waitsOn), answer, by: "ana" } });
  const drafts = (): readonly string[] => (existsSync(ventureFile(dir, "_drafts")) ? readdirSync(ventureFile(dir, "_drafts")).filter((f) => f.endsWith(".draft")) : []);
  return { dir, put, get, run, says, drafts, has: (rel: string) => existsSync(at(rel)) };
};
const question = (t: RunTrace) => {
  const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question;
  assert.ok(q?.kind === "confirm", `nobody was asked: ${t.outcome}\n${notes(t)}`);
  return q;
};

test("a run that is looked at does again what rests on the changed record, and then asks about that (NothingOldIsAsked)", async () => {
  const b = business(), old = await b.run();
  assert.equal(question(old).records[0]?.value["purpose"], FOR_BOXES);
  b.put(SUPPLIER, OTHER);
  const next = await b.run(), q = question(next);
  assert.equal(next.run, old.run, "the same run goes on");
  assert.equal(q.records[0]?.value["purpose"], FOR_OTHER, notes(next));
  assert.match(q.records[0]?.back ?? "", /sup-1 changed/, "it says what changed");
  assert.equal(b.get(PLAN)["purpose"], FOR_OTHER);
  const done = await b.says(next, "confirm");
  assert.deepEqual([done.outcome, b.get(PLAN)["status"], b.get(PAY)["about"]], ["done", "active", FOR_OTHER], notes(done));
});

test("a yes to the old work is not taken: the work is done again, and asked about again (NoYesToOldWork)", async () => {
  const b = business(), old = await b.run();
  b.put(SUPPLIER, OTHER);
  const next = await b.says(old, "confirm"), q = question(next);
  assert.deepEqual([q.records[0]?.value["purpose"], b.get(PLAN)["status"], b.has(PAY)], [FOR_OTHER, "proposed", false], notes(next));
  assert.match(q.records[0]?.back ?? "", /sup-1 changed/);
  assert.equal((await b.says(next, "confirm")).outcome, "done");
  assert.equal(b.get(PAY)["about"], FOR_OTHER);
});

test("a change that leaves the work as it was asks nobody twice: the yes is taken", async () => {
  const b = business(), old = await b.run();
  b.put(SUPPLIER, { ...boxes, supplies: ["boxes", "tape"] });
  const done = await b.says(old, "confirm");
  assert.deepEqual([done.outcome, b.get(PLAN)["purpose"], b.get(PLAN)["status"]], ["done", FOR_BOXES, "active"], notes(done));
});

/** `settingUp`, with a goal beside it that rests on nothing, and a question after the project is approved. */
const LATER = "13.2.7.4", ALONE = "13.2.7.5";
const counted = { alone: 0 };
const longer: Program = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: {
  [ALONE]: activity({ title: "Write what rests on nothing", entry: { says: "always", reads: [], holds: () => true }, exit: every(GOALS, "is there", () => null, 0), tasks: {
    [`${ALONE}.N1`]: task.code.compute({ title: "Count", act: modify(Goal, ["statement"]), reads: [Goal], compute: () => { counted.alone++; return []; } }),
  } }),
  ...settingUp.activities,
  [LATER]: activity({ title: "Agree the request", entry: met(ASK), exit: every(REQUESTS, "is approved", (r) => (r.value["status"] === "approved" ? null : "is not")), tasks: {
    [`${LATER}.N1`]: task.person({ title: "Say yes to the money", act: modify(Request, ["status"]), reads: [Request], asks: { id: "money", text: "Ask for this money?" }, confirm: { status: "approved" } }),
  } }),
} });

test("what a person approved earlier in the run stays in force, its new version is put to them first, and what follows is done again too (InForceUntilYes, InOrder)", async () => {
  const b = business(longer), first = await b.run(), money = await b.says(first, "confirm");
  assert.equal(question(money).records[0]?.id, "pay-boxes", notes(money));
  b.put(SUPPLIER, OTHER);
  const again = await b.run(), q = question(again);
  assert.deepEqual([q.records[0]?.id, q.records[0]?.value["purpose"]], ["boxes", FOR_OTHER], notes(again));
  assert.equal(b.get(PLAN)["purpose"], FOR_BOXES, "what they approved stands until they say yes");
  const then = await b.says(again, "confirm"), r = question(then);
  assert.deepEqual([r.records[0]?.id, r.records[0]?.value["about"], b.get(PLAN)["purpose"]], ["pay-boxes", FOR_OTHER, FOR_OTHER], notes(then));
  const done = await b.says(then, "confirm");
  assert.deepEqual([done.outcome, b.get(PAY)["status"], b.drafts().length], ["done", "approved", 0], notes(done));
});

test("a no to the new version leaves everything as it was, and the question that waited is put as before", async () => {
  const b = business(longer), money = await b.says(await b.run(), "confirm");
  b.put(SUPPLIER, OTHER);
  const then = await b.says(await b.run(), "reject"), r = question(then);
  assert.deepEqual([r.records[0]?.id, r.records[0]?.value["about"], b.get(PLAN)["purpose"], b.drafts().length], ["pay-boxes", FOR_BOXES, FOR_BOXES, 0], notes(then));
  assert.equal(money.run, then.run);
  assert.equal((await b.says(then, "confirm")).outcome, "done");
});

test("a step that rests on nothing that changed is not done again (OnlyWhatRests)", async () => {
  const b = business(longer), before = counted.alone;
  await b.run();
  const once = counted.alone;
  assert.ok(once > before);
  b.put(SUPPLIER, OTHER);
  const t = await b.run();
  assert.equal(t.lines.filter((l) => l.task === `${ALONE}.N1` && /worked out/.test(l.note)).length, 1, notes(t));
});

test("it changes again while it is asked again, and is done again once more", async () => {
  const b = business(), old = await b.run();
  b.put(SUPPLIER, OTHER);
  await b.run();
  b.put(SUPPLIER, { ...boxes, name: "TEST Third boxes" });
  const t = await b.run();
  assert.equal(t.run, old.run);
  assert.equal(question(t).records[0]?.value["purpose"], "TEST ONLY for TEST Third boxes", notes(t));
  assert.equal((await b.says(t, "confirm")).outcome, "done");
});

test("a new version the step's own check refuses opens its activity again, and does not end as done", async () => {
  const picky = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { ...settingUp.activities,
    [SET_UP]: { ...settingUp.activities[SET_UP]!, exit: every(PROJECTS, "is not for Other boxes", (r) => (/Other/.test(String(r.value["purpose"])) ? "is for Other boxes" : null)) } } });
  const b = business(picky), old = await b.run();
  b.put(SUPPLIER, OTHER);
  const t = await b.says(await b.run(), "confirm");
  assert.equal(t.run, old.run);
  assert.notEqual(t.outcome, "done", notes(t));
  assert.ok(t.lines.some((l) => l.activity === SET_UP && l.state === "unmet"), notes(t));
});

test("a record that changes again while a step is done again is not missed (rd-late.cfg)", async () => {
  // The rule itself changes the supplier once, right after it read it, which stands in for somebody who writes just then.
  let late: (() => void) | null = null;
  const p = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: { ...settingUp.activities,
    [SET_UP]: { ...settingUp.activities[SET_UP]!, tasks: { [`${SET_UP}.N1`]: task.code.compute({ title: "Say what it is for", act: create(Project), reads: [Supplier], compute: (f) => {
      const name = String(f.records.get(SUPPLIERS)?.[0]?.value["name"]);
      if (name === OTHER.name) { late?.(); late = null; }
      return [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: `TEST ONLY for ${name}`, sponsor: "ana", manager: "ben", status: "proposed" } }];
    } }) } } } });
  const b = business(p);
  await b.run();
  b.put(SUPPLIER, OTHER);
  late = () => b.put(SUPPLIER, { ...boxes, name: "TEST Third boxes" });
  const t = await b.run();
  assert.equal(question(t).records[0]?.value["purpose"], "TEST ONLY for TEST Third boxes", notes(t));
});

/** Sets a project up, and then cannot write the request while the supplier is called TEST Boxes. */
const stuck: Program = program({ id: settingUp.id, level: 3 }, { maxTries: 1, activities: {
  [SET_UP]: settingUp.activities[SET_UP]!,
  [ASK]: activity({ title: "Ask for the money", entry: met(SET_UP), exit: every(REQUESTS, "is there", () => null), tasks: {
    [`${ASK}.N1`]: task.code.compute({ title: "Write the request", act: create(Request), reads: [Project, Supplier], compute: (f) => f.records.get(SUPPLIERS)?.[0]?.value["name"] === boxes["name"] ? [] :
      (f.records.get(PROJECTS) ?? []).map((o) => ({ id: `pay-${o.id}`, value: { id: `pay-${o.id}`, wants: "money", about: String(o.value["purpose"]), from: "13.2.7", status: "requested" } })) }),
  } }),
} });

test("a run out of tries goes on when a person changed what its stuck step reads, and what rests on it is done again first", async () => {
  const b = business(stuck), old = await b.run();
  assert.match(String(old.waitsOn), /^end-or-retry\//, notes(old));
  assert.equal((await b.run()).waitsOn, old.waitsOn, "nothing changed, so nothing is tried");
  b.put(SUPPLIER, OTHER);
  const done = await b.run();
  assert.deepEqual([done.run, done.outcome, b.get(PLAN)["purpose"], b.get(PAY)["about"]], [old.run, "done", FOR_OTHER, FOR_OTHER], notes(done));
});

test("a program's run that changed what the stuck step reads wakes nobody", async () => {
  const b = business(stuck), old = await b.run();
  b.put(SUPPLIER, OTHER);
  record(b.dir, { entity: `${SUPPLIER}.json`, route: SUPPLIER, activity: "write", agent: { kind: "agent", id: "a", via: "program", session: runSession({ run: "other", task: "N1" }) } });
  assert.equal((await b.run()).waitsOn, old.waitsOn);
});

test("a retry a person gives does again what rests on a record that changed, whoever changed it", async () => {
  const b = business(stuck), old = await b.run();
  b.put(SUPPLIER, OTHER);
  record(b.dir, { entity: `${SUPPLIER}.json`, route: SUPPLIER, activity: "write", agent: { kind: "agent", id: "a", via: "program", session: runSession({ run: "other", task: "N1" }) } });
  const done = await b.run({ answer: { run: old.run!, wait: String(old.waitsOn), answer: "retry" } });
  assert.deepEqual([done.outcome, b.get(PLAN)["purpose"], b.get(PAY)["about"]], ["done", FOR_OTHER, FOR_OTHER], notes(done));
});

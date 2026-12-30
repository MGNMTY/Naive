// Work that waits for something to happen lacks no part of a record, so nobody is asked to change one that is right as it
// stands: a month without a complaint is no reason to call an ordinary question a complaint. The entry guard says so with
// `rests` (./program.ts), and the runner (./run.ts) then asks only for a record of a type that has none. The runner, the
// door and the folder are the real ones. The process is made up for the test and asks no model.
//   node packages/naive/src/engine/program/rests-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { Goal } from "../../records/types/goal.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { create, own, placeOf } from "./acts.ts";
import { activity, both, every, ofOwn, process as program, task, type Facts, type Guard } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const REQUIREMENTS = placeOf(Requirement), GOALS = placeOf(Goal), REQUESTS = placeOf(Request);
const values = (f: Facts, place: string) => (f.records.get(place) ?? []).map((r) => r.value);
const binds: Guard = { says: "a requirement binds the assets function", reads: [REQUIREMENTS], holds: (f) => values(f, REQUIREMENTS).some((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets")) };
/** The same rule, for work that waits until one does: the requirements there are right as they stand. */
const happens: Guard = { ...binds, rests: (f) => values(f, REQUIREMENTS).length > 0 };
const active: Guard = { says: "a goal is active", reads: [GOALS], holds: (f) => values(f, GOALS).some((g) => g["status"] === "active") };

/** Runs one process whose only activity has this entry, and says what it waits for and which records a person is asked about. */
const waits = async (entry: Guard, there: boolean, goal = false) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-rests-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-29" });
  if (there) put(`${REQUIREMENTS}/r-1.json`, { id: "r-1", statement: "TEST requirement r-1", derives_from: ["goal-1"] });
  if (goal) put(`${GOALS}/g-1.json`, { id: "g-1", statement: "TEST goal g-1", status: "proposed" });
  const p = program({ id: "1.1.1", level: 3 }, { maxTries: 1, activities: { "1.1.1.1": activity({ title: "Ask for boxes", entry, exit: every(REQUESTS, "is there", () => null), tasks: {
    "1.1.1.1.N1": task.code.compute({ title: "Write the request", act: create(Request), reads: [Requirement], compute: () => [{ id: "ask-1", value: { id: "ask-1", wants: "boxes", about: "TEST ONLY", from: "1.1.1.1", status: "requested" } }] }),
  } }) } });
  const rt = ManagedRuntime.make(programLayer(p, dir, {}));
  try {
    const t = await rt.runPromise(runProgram(p, dir, {})), q = t.lines.findLast((l) => l.wait !== undefined && l.wait === t.waitsOn)?.question;
    return { outcome: t.outcome, asked: q?.kind === "lacks" ? q.records.map((r) => r.place) : [], notes: `${t.why}\n${t.lines.map((l) => l.note).join("\n")}` };
  } finally { await rt.dispose(); }
};

test("a guard that rests: nobody is asked to change the record that is there, and the run still says what it waits for", async () => {
  const r = await waits(happens, true);
  assert.deepEqual([r.outcome, r.asked], ["waiting", []], r.notes);
  assert.match(r.notes, /a requirement binds the assets function/);
});

test("the same guard without `rests` has a person asked about that record", async () => {
  const r = await waits(binds, true);
  assert.deepEqual([r.outcome, r.asked], ["waiting", [REQUIREMENTS]], r.notes);
});

test("while no record of the type is there, a guard that would rest has a person asked for one", async () => {
  const r = await waits(happens, false);
  assert.deepEqual([r.outcome, r.asked], ["waiting", [REQUIREMENTS]], r.notes);
});

test("beside another rule only what that one waits for is asked, and a guard over a process's own records rests too", async () => {
  const beside = await waits(both(happens, active), true);
  assert.deepEqual([beside.outcome, beside.asked], ["waiting", [GOALS]], beside.notes);
  const lacking = await waits(both(happens, active), true, true);
  assert.deepEqual([lacking.outcome, lacking.asked], ["waiting", [GOALS]], lacking.notes);
  const mine = await waits(ofOwn("1.1.1", happens, own(Request, ["ask-"])), true);
  assert.deepEqual([mine.outcome, mine.asked], ["waiting", []], mine.notes);
});

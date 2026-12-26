// Each of the eleven activities in a whole run of its own program, as a business would run it: its entry opens it, its rule
// writes, and its exit says it is met. what-the-activities-write-test.ts calls the rules and tasks by themselves, where an
// entry that never holds and a door that refuses the record do not show.
//
// Real: the program's own entry, tasks and exit, the runner, the router with its reach rule and gate, and the files it
// writes. Stood in for: Postgres, by a folder, and the durable engine, by the one in memory. No model is asked. The run holds only the
// one activity, because an activity opens on records and never on the order it is written in.
//   node packages/naive/src/functions/risk-and-compliance/what-the-activities-write-run-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Program, Rec } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../engine/program/run.ts";
import "../../router/router.ts";
import { programs } from "./programs.ts";
import type { WhatItWrites } from "./what-an-activity-writes.ts";
import { ALL, givenTo, TODAY, type Held, type Row } from "./what-the-activities-write-values.ts";

process.env["NAIVE_NOW"] = `${TODAY}T09:00:00Z`;

const factsOf = (held: Held): Facts => ({
  today: TODAY, met: new Set(), verdicts: new Map(),
  records: new Map(held.map(([type, rows]) => [placeOf(type), rows.map((value): Rec => ({ id: String(value["id"] ?? type.id), value }))])),
});
/** The program that holds the activity, with that activity alone. A level 3 process with no activity in APQC has one numbered after it, `11.3.3.N1`. */
const programOf = (a: WhatItWrites): Program => {
  const its = (id: string): boolean => id === a.element || id.startsWith(`${a.element}.N`);
  const p = Object.values(programs).find((x) => Object.keys(x.activities).some(its));
  assert.ok(p, `a program holds ${a.element}`);
  return { ...p, activities: Object.fromEntries(Object.entries(p.activities).filter(([id]) => its(id))) };
};
/** Runs the program once in the folder. */
const once = async (p: Program, dir: string): Promise<RunTrace> => {
  const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => { throw new Error("no model is asked"); }) }, layerMemory));
  try { return await rt.runPromise(runProgram(p, dir, {})); } finally { await rt.dispose(); }
};
/** Every record of the types the activity writes, by its file. */
const kept = (a: WhatItWrites, dir: string): ReadonlyMap<string, Row> => new Map(a.writes.map((w) => placeOf(w.record)).flatMap((place) =>
  (existsSync(join(dir, place)) ? readdirSync(join(dir, place)) : []).map((f) => [`${place}/${f}`, JSON.parse(readFileSync(join(dir, place, f), "utf8")) as Row] as const)));

for (const a of ALL) test(`${a.element} has to open, write and be met in a run of its program through the router, and write nothing on the next`, async () => {
  const p = programOf(a), given = givenTo(a), dir = mkdtempSync(join(tmpdir(), "naive-writes-run-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  try {
    put("venture.json", { id: "test", name: "Test", parent: null, phase: "beachhead", owner: "self", status: "active", departments: ["it", "finance", "risk-and-compliance"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
    // Every process here waits on 11.1.1 having been worked through (EE-217), and a business meets that with a meeting.
    put("operations/meetings/risk.json", { id: "risk", title: "Test meeting", goal: "Test", outcome_expected: ["Test"], workflow: "risk-and-compliance/11.1.1", called_by: "test-founder", attendees: [{ id: "test-founder", kind: "person" }], status: "closed", agenda: [], outcome: { reached: "yes", summary: "Test" }, opened_at: "2027-05-01T08:00:00Z", closed_at: "2027-05-01T09:00:00Z" });
    for (const [type, rows] of given) for (const row of rows) put(type.paths[0]!.replace("instance/**/", "").replace("*", String(row["id"])), row);
    const before = kept(a, dir), rules = (await Effect.runPromise(a.work(factsOf(given)))).records;
    const trace = await once(p, dir), lines = trace.lines.map((l) => `${l.task ?? l.activity} ${String(l.note)}`).join("\n");
    const after = kept(a, dir), wrote = [...after].filter(([route]) => !before.has(route));
    assert.deepEqual(wrote.map(([, value]) => value["id"]).toSorted(), rules.map((r) => r.id).toSorted(), `the router keeps what the rules say.\n${lines}`);
    for (const [route, value] of wrote) for (const [k, v] of Object.entries(rules.find((r) => r.id === value["id"])!.value)) assert.deepEqual(value[k], v, `${route} ${k}`);
    assert.equal(trace.outcome, "done", `${trace.why}\n${lines}`);
    await once(p, dir);
    assert.deepEqual([...kept(a, dir)], [...after], "the next run on the same day writes nothing more and changes nothing");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

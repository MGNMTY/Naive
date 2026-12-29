// A new record that a person was asked about is not written again by the model when the run goes back for another record
// that appeared (EE-606). What they said of it stands, though the model would now word it differently.
//   node packages/naive/src/engine/program/look-again-kept-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import type { QuestionFile } from "../../core/judge-questions.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { runSession } from "../../core/effect/program-run.ts";
import { record } from "../../core/provenance.ts";
import { Project } from "../../records/types/project.record.ts";
import "../../router/router.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, process, task, type Brief } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";
import { leaving } from "./ask-first.ts";

const PROJECTS = placeOf(Project), QUESTIONS = { site: "test-manager", line: { yes: 0.7 }, questions: {} } as unknown as QuestionFile;

/** Runs a process that proposes one new project, asks a person who answers for it, and names a manager on the others while one more appears. */
const turnedDown = async (each: (() => readonly Brief[]) | undefined) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-look-again-kept-")), asked = { model: 0 };
  const appears = (id: string): void => {
    writeFileSync(join(dir, PROJECTS, `${id}.json`), JSON.stringify({ id, name: `TEST ${id}`, purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet" }));
    record(dir, { entity: `${PROJECTS}/${id}.json`, route: `${PROJECTS}/${id}`, activity: "write", agent: { kind: "agent", id: "a", via: "program", session: runSession({ run: "other", task: "N1" }) } });
  };
  mkdirSync(join(dir, PROJECTS), { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } }));
  appears("p-1");
  const p = process({ id: "13.2.2", level: 3 }, { activities: { "13.2.2.1": activity({ title: "Set a project up", entry: { says: "always", reads: [], holds: () => true }, exit: every(PROJECTS, "is there", () => null), tasks: {
    "13.2.2.1.N1": leaving(task.worker.generate({ title: "Propose one", act: create(Project), fills: ["id", "name", "purpose"], reads: [Project], prompt: { id: "propose", text: "PROPOSE" }, ...(each ? { each } : {}) }), ["sponsor"]),
    "13.2.2.1.N2": task.person({ title: "Say who answers for it", act: create(Project), reads: [Project], asks: { id: "sponsor", text: "Who answers for it?" }, fill: ["sponsor"], confirm: {} }),
    "13.2.2.1.N3": task.worker.label({ title: "Name a manager", reads: [Project], act: modify(Project, ["manager"]), site: QUESTIONS, owns: ["manager"], only: (r) => r.value["manager"] === "nobody yet",
      ask: () => { appears("p-2"); return { state: {}, questions: {} }; }, decide: (r) => ({ value: { ...r.value, manager: "Test Manager" }, verdict: "settled", why: "TEST" }) }),
  } }) } });
  const model = ModelFake(() => ({ text: JSON.stringify([{ id: "boxes", name: "TEST boxes", purpose: `TEST purpose, worded ${++asked.model}` }]), calls: [], usage: null, model: "test" }));
  const rt = ManagedRuntime.make(programLayer(p, dir, { model }, layerMemory));
  try {
    const first = await rt.runPromise(runProgram(p, dir)), said = await rt.runPromise(runProgram(p, dir, { answer: { run: first.run!, wait: first.waitsOn!, by: "Test Person", answer: "reject" } })) as RunTrace;
    const manager = (JSON.parse(readFileSync(join(dir, PROJECTS, "p-2.json"), "utf8")) as { manager: string }).manager;
    return { first: first.outcome, outcome: said.outcome, asked: asked.model, manager, projects: readdirSync(join(dir, PROJECTS)).sort() };
  } finally { await rt.dispose(); }
};
const after = { first: "waiting", outcome: "done", manager: "Test Manager", projects: ["p-1.json", "p-2.json"] };

test("a model asked record by record is not asked again for the new record a person said no to", async () => {
  assert.deepEqual(await turnedDown(() => [{ about: "boxes", inputs: {}, fixed: { id: "boxes" } }]), { ...after, asked: 1 });
});

test("a model asked once for all of them is asked again, and what it now says of that record puts nothing to the person", async () => {
  assert.deepEqual(await turnedDown(undefined), { ...after, asked: 2 });
});

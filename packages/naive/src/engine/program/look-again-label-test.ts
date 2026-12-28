// A model that is asked record by record, as a label task asks it, is asked only about the record that appeared when a run
// goes back for it (EE-606). What it said about the others stands.
//   node packages/naive/src/engine/program/look-again-label-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import type { QuestionFile } from "../../core/judge-questions.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { runSession } from "../../core/effect/program-run.ts";
import { record } from "../../core/provenance.ts";
import { Project } from "../../records/types/project.record.ts";
import "../../router/router.ts";
import { modify, placeOf } from "./acts.ts";
import { activity, every, process as program, task, type Program } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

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
  return { appears: (id: string) => put(`${PROJECTS}/${id}.json`, project(id)), manager: (id: string) => (JSON.parse(readFileSync(join(dir, `${PROJECTS}/${id}.json`), "utf8")) as { manager: string }).manager, run: (o: { subject?: string } = {}) => rt.runPromise(runProgram(p, dir, o)), end: () => rt.dispose() };
};
const QUESTIONS = { site: "test-manager", line: { yes: 0.7 }, questions: {} } as unknown as QuestionFile;

test("a model that labels each record is asked only about the one that appeared", async () => {
  const about: string[] = [];
  const b = business(program({ id: "13.2.2", level: 3 }, { activities: { "13.2.2.1": activity({ title: "Name a manager", entry: always, exit: anything, tasks: { "13.2.2.1.N1": task.worker.label({
    title: "Name one", reads: [Project], act: modify(Project, ["manager"]), site: QUESTIONS, owns: ["manager"], only: () => true,
    ask: (r) => { about.push(r.id); if (about.length === 1) b.appears("p-2"); return { state: {}, questions: {} }; },
    decide: (r) => ({ value: { ...r.value, manager: "Test Manager" }, verdict: "settled", why: "TEST" }),
  }) } }) } }));
  assert.equal((await b.run()).outcome, "done");
  assert.deepEqual([about, b.manager("p-1"), b.manager("p-2")], [["p-1", "p-2"], "Test Manager", "Test Manager"]);
  await b.end();
});

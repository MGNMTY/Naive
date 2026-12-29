// A person step that names no act is not asked again about a record they said no to, when the run goes back for another
// record that appeared (EE-606).
//   node packages/naive/src/engine/program/look-again-no-act-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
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
import { modify, placeOf } from "./acts.ts";
import { activity, every, process, task } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const PROJECTS = placeOf(Project), QUESTIONS = { site: "test-manager", line: { yes: 0.7 }, questions: {} } as unknown as QuestionFile;

test("a person who said no to a project is asked only about the one that appeared since", async () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-look-again-no-act-"));
  const appears = (id: string): void => {
    writeFileSync(join(dir, PROJECTS, `${id}.json`), JSON.stringify({ id, name: `TEST ${id}`, purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet" }));
    record(dir, { entity: `${PROJECTS}/${id}.json`, route: `${PROJECTS}/${id}`, activity: "write", agent: { kind: "agent", id: "a", via: "program", session: runSession({ run: "other", task: "N1" }) } });
  };
  mkdirSync(join(dir, PROJECTS), { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } }));
  appears("p-1");
  const p = process({ id: "13.2.2", level: 3 }, { activities: { "13.2.2.1": activity({ title: "Set a project up", entry: { says: "always", reads: [], holds: () => true }, exit: every(PROJECTS, "is there", () => null), tasks: {
    "13.2.2.1.N1": task.person({ title: "Say yes to it", writes: PROJECTS, reads: [PROJECTS], asks: { id: "agree", text: "Is this right?" }, confirm: { status: "active" }, only: (r) => r.value["status"] === "proposed" }),
    "13.2.2.1.N2": task.worker.label({ title: "Name a manager", reads: [Project], act: modify(Project, ["manager"]), site: QUESTIONS, owns: ["manager"], only: (r) => r.value["manager"] === "nobody yet",
      ask: () => { appears("p-2"); return { state: {}, questions: {} }; }, decide: (r) => ({ value: { ...r.value, manager: "Test Manager" }, verdict: "settled", why: "TEST" }) }),
  } }) } });
  const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => assert.fail("no model is asked")) }, layerMemory));
  const first = await rt.runPromise(runProgram(p, dir)), said = await rt.runPromise(runProgram(p, dir, { answer: { run: first.run!, wait: first.waitsOn!, by: "Test Person", answer: "reject", why: "TEST why" } }));
  const q = said.lines.findLast((l) => l.wait === said.waitsOn)?.question;
  assert.ok(said.outcome === "waiting" && q?.kind === "confirm", said.lines.map((l) => l.note).join("\n"));
  assert.deepEqual(q.records.map((r) => r.id), ["p-2"]);
  await rt.dispose();
});

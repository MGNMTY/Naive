// A no may write too: a step can keep why a person turned a record down. When another process changed that field after the
// person was asked, the no is not written over it unseen, and the question is put again (EE-618).
//   node packages/naive/src/engine/program/two-askers-no-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { Project } from "../../records/types/project.record.ts";
import "../../router/router.ts";
import { modify, placeOf } from "./acts.ts";
import { activity, every, process as program, task } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

const PROJECTS = placeOf(Project), FILE = `${PROJECTS}/p-1.json`;

/** A person is asked about a project, another process writes `meanwhile` in it, and the person says no, which takes the manager away. */
const saidNo = async (meanwhile: Record<string, unknown>) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-two-askers-no-")), at = join(dir, FILE);
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  const project = (): Record<string, unknown> => JSON.parse(readFileSync(at, "utf8")) as Record<string, unknown>;
  put("venture.json", { id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(FILE, { id: "p-1", name: "TEST p-1", purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "First Manager" });
  const p = program({ id: "13.2.2", level: 3 }, { activities: { "13.2.2.N1": activity({
    title: "Agree its manager", entry: { says: "always", reads: [], holds: () => true }, exit: every(PROJECTS, "is there", () => null),
    tasks: { "13.2.2.N1.N1": task.person({ title: "Say yes to its manager", act: modify(Project, ["manager", "status"]), reads: [Project], asks: { id: "agree", text: "Is this right?" },
      confirm: { status: "active" }, reject: () => ({ manager: "nobody yet" }), only: (r) => r.value["status"] === "proposed" && r.value["manager"] !== "nobody yet" }) },
  }) } });
  const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => assert.fail("no model is asked")) }, layerMemory));
  const asked = await rt.runPromise(runProgram(p, dir, {}));
  put(FILE, { ...project(), ...meanwhile });
  const say = (t: RunTrace) => rt.runPromise(runProgram(p, dir, { answer: { run: t.run!, wait: t.waitsOn!, by: "Test Person", answer: "reject", why: "TEST why" } }));
  const said = await say(asked);
  return { said, project, again: () => say(said), end: () => rt.dispose(), notes: said.lines.map((l) => l.note).join("\n") };
};

test("a no that would take away a manager another process just named is asked again, and then counts", async () => {
  const r = await saidNo({ manager: "Second Manager" });
  assert.deepEqual([r.said.outcome, r.project()["manager"], /manager changed after it was asked about/.test(r.notes)], ["waiting", "Second Manager", true], r.notes);
  await r.again();
  assert.equal(r.project()["manager"], "nobody yet");
  await r.end();
});

test("a no counts at once when only a field it does not write changed, and that field stays as it is now", async () => {
  const r = await saidNo({ sponsor: "Second Sponsor" });
  assert.deepEqual([r.project()["manager"], r.project()["sponsor"]], ["nobody yet", "Second Sponsor"], r.notes);
  await r.end();
});

// Two processes may change one record when their acts name different fields (EE-608). The one that writes second reads the
// record again and keeps what the other wrote, so neither change is lost.
//   node packages/naive/src/engine/program/shared-record-second-writer-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { Project } from "../../records/types/project.record.ts";
import "../../router/router.ts";
import { modify, placeOf } from "./acts.ts";
import { activity, every, process as program, task, type Rec } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const PROJECTS = placeOf(Project), FILE = `${PROJECTS}/p-1.json`;

/** One process gives a project its manager. While it works, another process writes `meanwhile`, and this one then writes the record with `also` set in it too. */
const run = async (meanwhile: Record<string, unknown>, also: Record<string, unknown> = {}) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-second-writer-")), at = join(dir, FILE);
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  const project = (): Record<string, unknown> => JSON.parse(readFileSync(at, "utf8")) as Record<string, unknown>;
  put("venture.json", { id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(FILE, { id: "p-1", name: "TEST p-1", purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet", portfolio: "TEST first" });
  let other = false;
  const p = program({ id: "13.2.2", level: 3 }, { activities: { "13.2.2.N1": activity({
    title: "Give it a manager", entry: { says: "always", reads: [], holds: () => true }, exit: every(PROJECTS, "is there", () => null),
    tasks: { "13.2.2.N1.N1": task.code.compute({ title: "Name the manager", act: modify(Project, ["manager"]), reads: [Project], compute: (f) => Effect.sync((): readonly Rec[] => {
      if (!other) { other = true; put(FILE, { ...project(), ...meanwhile }); }
      return (f.records.get(PROJECTS) ?? []).map((r) => ({ id: r.id, value: { ...r.value, ...also, manager: "Test Manager" } }));
    }) }) },
  }) } });
  const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => assert.fail("no model is asked")) }, layerMemory));
  const t = await rt.runPromise(runProgram(p, dir, {}));
  await rt.dispose();
  // A project somebody else made is changed as a draft a person accepts, so what was written stands there.
  const draft = join(dir, "_drafts", `${FILE.replaceAll("/", "__")}.draft`);
  return { project: existsSync(draft) ? JSON.parse(readFileSync(draft, "utf8")) as Record<string, unknown> : project(), notes: t.lines.map((l) => l.note).join("\n") };
};

test("the second writer keeps the field another process changed after it read the record", async () => {
  const r = await run({ sponsor: "Second Sponsor" });
  assert.deepEqual([r.project["manager"], r.project["sponsor"]], ["Test Manager", "Second Sponsor"], r.notes);
});

test("a field the other process added is kept, and one it took away stays away", async () => {
  const added = await run({ starts: "2026-12-01" });
  assert.deepEqual([added.project["manager"], added.project["starts"]], ["Test Manager", "2026-12-01"], added.notes);
  const gone = await run({ portfolio: undefined });
  assert.deepEqual([gone.project["manager"], "portfolio" in gone.project], ["Test Manager", false], gone.notes);
});

test("a field this process owns is not written over when somebody else changed it", async () => {
  const r = await run({ manager: "Another Manager" });
  assert.deepEqual([r.project["manager"], /manager changed since the task read/.test(r.notes)], ["Another Manager", true], r.notes);
});

test("a field its act does not name is still refused, also when another process changed that field meanwhile", async () => {
  const alone = await run({}, { sponsor: "Not Its Field" }), both = await run({ sponsor: "Second Sponsor" }, { sponsor: "Not Its Field" });
  assert.deepEqual([alone.project["manager"], alone.project["sponsor"], /changed sponsor/.test(alone.notes)], ["nobody yet", "Test Person", true], alone.notes);
  assert.deepEqual([both.project["manager"], both.project["sponsor"], /changed sponsor/.test(both.notes)], ["nobody yet", "Second Sponsor", true], both.notes);
});

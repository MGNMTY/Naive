// The last look (EE-606) of a task that reads back only its own process's records: one that another process makes
// meanwhile is no work for it, so the run does not go back for it.
//   node packages/naive/src/engine/program/look-again-own-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { runSession } from "../../core/effect/program-run.ts";
import { record } from "../../core/provenance.ts";
import { Project } from "../../records/types/project.record.ts";
import "../../router/router.ts";
import { modify, own, placeOf } from "./acts.ts";
import { activity, every, process, task, type Rec } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const PROJECTS = placeOf(Project);

/** Runs a process that names a manager on its own projects, whose names begin with `p-`, while another process makes one. */
const runWhile = async (appears: string) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-look-again-own-")), file = (id: string) => join(dir, PROJECTS, `${id}.json`);
  const put = (id: string): void => {
    writeFileSync(file(id), JSON.stringify({ id, name: `TEST ${id}`, purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet" }));
    record(dir, { entity: `${PROJECTS}/${id}.json`, route: `${PROJECTS}/${id}`, activity: "write", agent: { kind: "agent", id: "a", via: "program", session: runSession({ run: "other", task: "N1" }) } });
  };
  mkdirSync(join(dir, PROJECTS), { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } }));
  put("p-1");
  let goes = 0;
  const p = process({ id: "13.2.2", level: 3 }, { activities: { "13.2.2.1": activity({ title: "Name a manager", entry: { says: "always", reads: [], holds: () => true }, exit: every(PROJECTS, "is there", () => null), tasks: {
    "13.2.2.1.N1": task.code.compute({ title: "Name one", act: modify(Project, ["manager"]), reads: [], mayRead: [own(Project, ["p-"])], compute: (f) => {
      if (++goes === 1) put(appears);
      return (f.records.get(PROJECTS) ?? []).map((r): Rec => ({ id: r.id, value: { ...r.value, manager: "Test Manager" } }));
    } }),
  } }) } });
  const rt = ManagedRuntime.make(programLayer(p, dir, {}, layerMemory));
  try {
    const { outcome } = await rt.runPromise(runProgram(p, dir));
    return { outcome, goes, manager: (JSON.parse(readFileSync(file(appears), "utf8")) as { manager: string }).manager };
  } finally { await rt.dispose(); }
};

test("a record of another process that appears meanwhile is no reason to go back, and it is left as it stands", async () => {
  assert.deepEqual(await runWhile("q-1"), { outcome: "done", goes: 1, manager: "nobody yet" });
});

test("one of its own that appears meanwhile is found and changed", async () => {
  assert.deepEqual(await runWhile("p-2"), { outcome: "done", goes: 2, manager: "Test Manager" });
});

// Two processes may each ask a person for a plain yes that sets a field of one record (EE-618). What the second yes would
// set counts as what the person said, so when the first set it to something else the question is put again.
//   node packages/naive/src/engine/program/two-askers-yes-test.ts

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
import { activity, every, process as program, task, type PersonTask, type Program, type Rec } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

const PROJECTS = placeOf(Project), FILE = `${PROJECTS}/p-1.json`;
/** A process that asks for a yes to a project that nobody manages yet, and the yes sets the fields given. */
const asker = (id: "13.2.2" | "13.2.3", sets: PersonTask["confirm"], fields: readonly [string, ...string[]]): Program => program({ id, level: 3 }, { activities: { [`${id}.N1`]: activity({
  title: "Settle a project", entry: { says: "always", reads: [], holds: () => true }, exit: every(PROJECTS, "is there", () => null),
  tasks: { [`${id}.N1.N1`]: task.person({ title: "Say yes to it", act: modify(Project, fields as ["manager"]), reads: [Project], asks: { id: "settle", text: "Is this right?" }, confirm: sets, only: (r: Rec) => r.value["manager"] === "nobody yet" && r.value["status"] === "proposed" }) },
}) } });

/** Both ask about one project, a person says yes to the first and then to the second. */
const yesTwice = async (first: PersonTask["confirm"], second: PersonTask["confirm"], fields: readonly [string, ...string[]]) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-two-askers-yes-")), put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(FILE, { id: "p-1", name: "TEST p-1", purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet" });
  const both = [asker("13.2.2", first, fields), asker("13.2.3", second, fields)].map((p) => ({ p, rt: ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => assert.fail("no model is asked")) }, layerMemory)) }));
  const open: RunTrace[] = [];
  for (const { p, rt } of both) open.push(await rt.runPromise(runProgram(p, dir, {})));
  const say = (n: 0 | 1, t: RunTrace) => both[n]!.rt.runPromise(runProgram(both[n]!.p, dir, { answer: { run: t.run!, wait: t.waitsOn!, by: "Test Person", answer: "confirm" } }));
  assert.equal((await say(0, open[0]!)).outcome, "done");
  return { said: await say(1, open[1]!), again: (t: RunTrace) => say(1, t), project: () => JSON.parse(readFileSync(join(dir, FILE), "utf8")) as Readonly<Record<string, unknown>>, end: () => Promise.all(both.map((x) => x.rt.dispose())) };
};
const notes = (t: RunTrace): string => t.lines.map((l) => l.note).join("\n");

test("a yes that would set another manager than the one another yes just set is asked again, and then counts", async () => {
  const r = await yesTwice({ manager: "First Manager" }, { manager: "Second Manager" }, ["manager"]);
  assert.deepEqual([r.said.outcome, r.project()["manager"]], ["waiting", "First Manager"], notes(r.said));
  const q = r.said.lines.findLast((l) => l.wait === r.said.waitsOn)?.question;
  assert.ok(q?.kind === "confirm");
  assert.deepEqual([q.records[0]?.value["manager"], /manager changed after it was asked/.test(q.records[0]?.back ?? "")], ["First Manager", true], "it shows what stands now, and says why it is put again");
  assert.deepEqual([(await r.again(r.said)).outcome, r.project()["manager"]], ["done", "Second Manager"]);
  await r.end();
});

test("a yes that sets what stands already is not asked again", async () => {
  const r = await yesTwice({ manager: "First Manager" }, { manager: "First Manager" }, ["manager"]);
  assert.deepEqual([r.said.outcome, r.project()["manager"]], ["done", "First Manager"], notes(r.said));
  await r.end();
});

test("a yes to a project that somebody cancelled meanwhile is told it came too late, and is not asked again", async () => {
  const r = await yesTwice({ status: "cancelled" }, { status: "active" }, ["status"]);
  assert.deepEqual([r.said.outcome, r.project()["status"], /no longer waits for this answer/.test(notes(r.said))], ["done", "cancelled", true], notes(r.said));
  await r.end();
});

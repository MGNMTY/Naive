// A step that says in which states it changes a record is held to it at the write itself (EE-646), so a process that read the
// record before it was handed on is refused too, and the change of the process that took over is kept.
//   node packages/naive/src/engine/program/handed-on-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { Service } from "../../records/types/service.record.ts";
import "../../router/router.ts";
import { create, handedOn, modify, placeOf, type ModifyAct } from "./acts.ts";
import { activity, every, process as program, task } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

const makes = modify(Service, ["description"], { while: { field: "status", is: ["proposed"] } });
const takes = modify(Service, ["status", "description"], { while: { field: "status", is: ["proposed"], leaves: ["active"] } });

test("a step writes in the states it names and in no other, and one that names none writes in any", () => {
  assert.equal(handedOn(makes, { status: "proposed" }, { status: "proposed" }), null);
  assert.match(handedOn(makes, { status: "active" }, { status: "active" }) ?? "", /changes a service only while its status is proposed, and it is active/);
  assert.match(handedOn(makes, {}, {}) ?? "", /it is undefined/, "a record in no state is in none it names");
  assert.equal(handedOn(modify(Service, ["description"]), { status: "active" }, { status: "active" }), null);
  assert.equal(handedOn(create(Service), null, { status: "active" }), null);
  assert.equal(handedOn(undefined, { status: "active" }, {}), null);
});
test("a step that takes the record over leaves it in the state it names, or is refused", () => {
  assert.equal(handedOn(takes, { status: "proposed" }, { status: "active" }), null);
  assert.match(handedOn(takes, { status: "proposed" }, { status: "proposed" }) ?? "", /hands a service on with its status at active, and it would be proposed/);
  assert.match(handedOn(takes, { status: "active" }, { status: "active" }) ?? "", /only while its status is proposed/, "the second of two that take over is too late");
});

const FILE = `${placeOf(Service)}/p-1.json`, DRAFT = `_drafts/${FILE.replaceAll("/", "__")}.draft`;
/** The maker writes the service again. While its answer is on the way, `meanwhile` happens to the record. */
const again = async (act: ModifyAct, meanwhile: Readonly<Record<string, unknown>>) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-handed-on-")), put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "test-business", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const was = { id: "p-1", name: "TEST service", description: "TEST the first words", status: "proposed" };
  put(FILE, was);
  const maker = program({ id: "8.2.2", level: 3 }, { activities: { "8.2.2.N1": activity({
    title: "Write it again", entry: { says: "always", reads: [], holds: () => true }, exit: every(placeOf(Service), "is there", () => null),
    tasks: { "8.2.2.N1.N1": task.worker.generate({ title: "Write it", act, fills: ["id", "description"], reads: [Service], prompt: { id: "w", text: "Write it" }, each: (f) => (f.records.get(placeOf(Service)) ?? []).filter((r) => r.value["description"] === was.description).map((r) => ({ about: r.id, inputs: { service: [r.value] } })) }) },
  }) } });
  const model = ModelFake(() => { put(FILE, { ...was, ...meanwhile }); return { text: JSON.stringify([{ id: "p-1", description: "TEST the maker's new words" }]), calls: [], usage: null, model: "stand-in" }; });
  const rt = ManagedRuntime.make(programLayer(maker, dir, { model }, layerMemory));
  try {
    const trace: RunTrace = await rt.runPromise(runProgram(maker, dir, {}));
    return { notes: trace.lines.map((l) => l.note).join("\n"), live: JSON.parse(readFileSync(join(dir, FILE), "utf8")) as Record<string, unknown>, held: existsSync(join(dir, DRAFT)) };
  } finally { await rt.dispose(); }
};

test("a maker caught with its answer on the way while the record is handed on is refused, and the later words stand", async () => {
  const r = await again(makes, { status: "active", owner: "test-person" });
  assert.match(r.notes, /only while its status is proposed, and it is active/);
  assert.deepEqual([r.live["description"], r.live["status"], r.live["owner"], r.held], ["TEST the first words", "active", "test-person", false]);
});
test("while the record is still the maker's, it writes as before", async () => {
  const r = await again(makes, {});
  assert.deepEqual([r.live["description"], r.held], ["TEST the maker's new words", false]);
});
test("a hand-over that is already made is no refusal, so a run that is picked up again goes on", async () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-handed-on-")), put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "test-business", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const now = { id: "p-1", name: "TEST service", description: "TEST the later words", status: "active" };
  put(FILE, now);
  const later = program({ id: "8.2.3", level: 3 }, { activities: { "8.2.3.N1": activity({
    title: "Take it over", entry: { says: "always", reads: [], holds: () => true }, exit: every(placeOf(Service), "is there", () => null),
    tasks: { "8.2.3.N1.N1": task.code.compute({ title: "Take it over", act: takes, reads: [Service], compute: () => [{ id: "p-1", value: now }] }) },
  }) } });
  const rt = ManagedRuntime.make(programLayer(later, dir, { model: ModelFake(() => assert.fail("no model is asked")) }, layerMemory));
  try {
    const trace: RunTrace = await rt.runPromise(runProgram(later, dir, {}));
    assert.deepEqual([trace.outcome, trace.lines.filter((l) => /refused/.test(l.note ?? "")).map((l) => l.note)], ["done", []]);
  } finally { await rt.dispose(); }
});

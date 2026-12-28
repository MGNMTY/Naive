// Two processes that change one record at once, each writing the record whole and naming no field, on a business kept in
// a folder and through the real router. The later process read the record before the earlier one changed it. What must
// hold: the later write is told to read again and nothing is written over, so both changes stand once it has; a record
// another made since is not written over either; and a write through the router that names the version it read is
// refused once the record moved, whatever its type.
//   node packages/naive/src/engine/program/two-runs-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { Effect, Layer, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { Model } from "../../core/effect/model.ts";
import { runPromise } from "../../core/effect/run.ts";
import { VentureLayer } from "../../core/effect/runtime.ts";
import { theRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { BoardMeeting } from "../../records/types/board-meeting.record.ts";
import { Project } from "../../records/types/project.record.ts";
import { blobSha } from "../../store/connectors/contract.ts";
import { create, placeOf } from "./acts.ts";
import { activity, every, has, process as programOf, task, type Program } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

// The router is reached by path, as door-migration-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), always = { says: "always", reads: [], holds: () => true };
type Value = Readonly<Record<string, unknown>>;
const project: Value = { id: "p-1", name: "TEST project", purpose: "TEST purpose", sponsor: "Test Person", status: "proposed", manager: "nobody yet", portfolio: "none" };

/** A process that makes the project, so it stands as a process's own proposal that nobody has acted on. */
const maker = (id: string, value: Value): Program => programOf({ id, level: 3 } as never, {
  activities: { [`${id}.1`]: activity({ title: "Work", entry: always, exit: every(PROJECTS, "is there", () => null),
    tasks: { [`${id}.1.N1`]: task.code.compute({ title: "Make it", act: create(Project), reads: [], compute: () => [{ id: "p-1", value }] }) } }) },
} as never);
/** A process whose one task writes the project whole, as a model that changes `set` in what it was shown answers. */
const writer = (id: string, set: Value): Program => programOf({ id, level: 3 } as never, {
  activities: { [`${id}.1`]: activity({ title: "Work", entry: always,
    exit: every(PROJECTS, "carries this process's change", (r) => (Object.entries(set).every(([k, v]) => r.value[k] === v) ? null : "not there")),
    tasks: { [`${id}.1.N1`]: task.worker.generate({ title: "Change it", writes: PROJECTS, schema: Project.schema, reads: [PROJECTS], prompt: { id: "w", text: "Change it" } } as never) as never } }) },
} as never);

const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-two-runs-"));
  const at = join(dir, `${PROJECTS}/p-1.json`);
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "acme", name: "TEST", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } }));
  return {
    dir,
    /** Makes the project, by a process of its own. */
    make: async (v: Value = project) => { const t = await run(dir, maker("13.2.1", v), v); assert.equal(t.outcome, "done", t.notes); },
    text: () => readFileSync(at, "utf8"),
    stored: () => JSON.parse(readFileSync(at, "utf8")) as Value,
    end: () => rmSync(dir, { recursive: true, force: true }),
  };
};

/** Runs a process. `meanwhile` happens once the model was shown the records and before it answers the first time. */
async function run(dir: string, p: Program, set: Value, meanwhile: () => Promise<unknown> = async () => {}) {
  let asked = 0;
  const model = Layer.succeed(Model, { settings: () => Effect.succeed({ base_url: "memory", model: "test", key_env: "X" }), ask: (a: { messages: readonly { content: string }[] }) => Effect.gen(function* () {
    if (asked++ === 0) yield* Effect.promise(meanwhile);
    const line = a.messages.map((m) => m.content).join("\n").split("\n").find((l) => l.startsWith("Inputs: "))!;
    const shown = (Object.values(JSON.parse(line.slice(8))) as Value[][])[0]?.[0] ?? project;
    return { text: JSON.stringify([{ ...shown, ...set }]), calls: [], usage: null, model: "test" };
  }) } as never);
  const rt = ManagedRuntime.make(programLayer(p, dir, { model } as never, layerMemory));
  try { const t = await rt.runPromise(runProgram(p, dir, {})); return { outcome: t.outcome, asked, notes: t.lines.map((l) => l.note).filter(Boolean).join(" | ") }; } finally { await rt.dispose(); }
}

test("a process that writes a record whole does not write over a change another process made since it read", async () => {
  const b = business();
  try {
    await b.make();
    const first = { manager: "from the first" }, second = { portfolio: "from the second" };
    let earlier: Awaited<ReturnType<typeof run>> | undefined;
    const later = await run(b.dir, writer("13.2.3", second), second, async () => { earlier = await run(b.dir, writer("13.2.2", first), first); });
    assert.equal(earlier?.outcome, "done", earlier?.notes);
    assert.equal(later.outcome, "done", later.notes);
    assert.equal(b.stored()["manager"], "from the first", `the first process's change was written over: ${later.notes}`);
    assert.equal(b.stored()["portfolio"], "from the second");
    assert.match(later.notes, /changed since the task read it/, "the later write is told why it was refused");
    assert.equal(later.asked, 2, "the later process read the record again");
  } finally { b.end(); }
});

test("a process does not write over a record another process made since it looked and found none", async () => {
  const b = business();
  try {
    const mine = { portfolio: "from the process" };
    const later = await run(b.dir, writer("13.2.3", mine), mine, () => b.make({ ...project, manager: "from the other" }));
    assert.equal(later.outcome, "done", later.notes);
    assert.equal(b.stored()["manager"], "from the other", `the other process's record was written over: ${later.notes}`);
    assert.equal(b.stored()["portfolio"], "from the process");
  } finally { b.end(); }
});

test("a write through the router that names the version it read is refused once the record moved", async () => {
  const b = business();
  try {
    await b.make();
    const read = blobSha(b.text()), door = theRouter()!;
    const write = (input: Value, base: string | null) => runPromise(door({ venture: `./${basename(b.dir)}`, workspace: dirname(b.dir), route: `${PROJECTS}/p-1`, action: "write", input, actor: "person", base } as RouterArgs).pipe(Effect.provide(VentureLayer(b.dir)))) as Promise<{ ok: boolean; error?: string }>;
    const first = await write({ ...project, manager: "from the first" }, read);
    assert.ok(first.ok, first.error);
    const late = await write({ ...project, portfolio: "from the second" }, read);
    assert.equal(late.ok, false, "the write was made from a version that no longer stands");
    assert.match(late.error ?? "", /changed while this was being checked.*read it again/);
    assert.equal(b.stored()["manager"], "from the first");
    const none = await write({ ...project, portfolio: "from the second" }, null);
    assert.equal(none.ok, false, "the record it believes is new is there");
    const again = await write({ ...b.stored(), portfolio: "from the second" }, blobSha(b.text()));
    assert.ok(again.ok, again.error);
    assert.deepEqual([b.stored()["manager"], b.stored()["portfolio"]], ["from the first", "from the second"]);
  } finally { b.end(); }
});

test("two people's first statements of a record with no name of its own: the second is not written over the first", async () => {
  const b = business(), place = placeOf(BoardMeeting);
  /** A process that waits for a board meeting, which only a person can state. */
  const waiter = (id: string): Program => programOf({ id, level: 3 } as never, {
    activities: { [`${id}.1`]: activity({ title: "Work", entry: has(place), exit: every(PROJECTS, "is there", () => null),
      tasks: { [`${id}.1.N1`]: task.code.compute({ title: "Make it", act: create(Project), reads: [], compute: () => [{ id: "p-1", value: project }] }) } }) },
  } as never);
  const waiting = await Promise.all(["13.2.1", "13.2.2"].map(async (id) => {
    const p = waiter(id), rt = ManagedRuntime.make(programLayer(p, b.dir, {}, layerMemory)), asked = await rt.runPromise(runProgram(p, b.dir));
    assert.equal(asked.outcome, "waiting", asked.why);
    return { rt, says: (held_on: string) => rt.runPromise(runProgram(p, b.dir, { answer: { run: asked.run!, wait: String(asked.waitsOn), by: "ana", answer: "confirm", records: { [place]: { answer: "confirm", fill: { held_on } } } } } as never)) };
  }));
  try {
    await waiting[0]!.says("2026-01-01");
    const second = await waiting[1]!.says("2026-02-02");
    assert.equal((JSON.parse(readFileSync(join(b.dir, `${place}/board-meeting-1.json`), "utf8")) as Value)["held_on"], "2026-01-01");
    assert.match(second.lines.map((l) => l.note).join(" | "), /board-meeting-1 was written since ana was asked/);
  } finally { for (const w of waiting) await w.rt.dispose(); b.end(); }
});

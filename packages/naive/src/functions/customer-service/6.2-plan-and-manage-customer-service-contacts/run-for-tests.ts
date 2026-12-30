// What the tests of 6.2's processes share: the facts of a day, and a test business that one activity runs on for real, day
// after day, through the runner, the door and its files. No model is called and no person answers.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../../core/effect/model.ts";
import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import { process as programOf, type Facts, type Program } from "../../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../../engine/program/run.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import type { Value } from "../silent-activities/shape.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(new URL("../../../router/router.ts", import.meta.url).href);

export type Given = readonly (readonly [RecordHandle, readonly Value[]])[];
/** The facts of a day. */
export const on = (today: string, given: Given): Facts => ({
  today, met: new Set(), verdicts: new Map(), records: new Map(given.map(([type, all]) => [placeOf(type), all.map((value) => ({ id: String(value["id"] ?? type.id), value }))])),
});

const fileOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? "").replace("*", id);
/** Every value kept under a type, a held draft included. */
const kept = (dir: string, type: RecordHandle): readonly Value[] => {
  const [folder = "", name = ""] = [dirname(fileOf(type, "*")), "_drafts"], read = (p: string): Value => JSON.parse(readFileSync(p, "utf8")) as Value;
  const live = existsSync(join(dir, folder)) ? readdirSync(join(dir, folder)).filter((f) => f.endsWith(".json")).toSorted().map((f) => read(join(dir, folder, f))) : [];
  const held = existsSync(join(dir, name)) ? readdirSync(join(dir, name)).filter((f) => f.startsWith(`${folder.replaceAll("/", "__")}__`) && f.endsWith(".draft")).toSorted().map((f) => read(join(dir, name, f))) : [];
  return [...live, ...held];
};

/** One day of the business: the records put there, the ones taken away, and what the run is asked to have left. */
export type Day = { readonly day: string; readonly put?: Given; readonly gone?: readonly (readonly [RecordHandle, string])[] };
export type Left = { readonly outcome: RunTrace["outcome"]; readonly why: string; readonly waitsOn: string | undefined; readonly of: (_type: RecordHandle) => readonly Value[] };

/** Runs one activity of a program on each day in turn, with what the days before left. */
export const runDays = async (program: Program, activity: string, days: readonly Day[]): Promise<readonly Left[]> => {
  const { element, id, ...def } = program, own = def.activities[activity];
  if (!own) throw new TypeError(`${id} has no activity ${activity}`);
  const alone = programOf(element, { ...def, requires: {}, activities: { [activity]: own } });
  const dir = mkdtempSync(join(tmpdir(), "naive-activity-")), clock = process.env["NAIVE_NOW"], out: Left[] = [];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  put("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const rt = ManagedRuntime.make(programLayer(alone, dir, { model: ModelFake(() => { throw new TypeError("a model was asked"); }) }, layerMemory));
  try {
    for (const d of days) {
      process.env["NAIVE_NOW"] = `${d.day}T12:00:00Z`;
      for (const [type, all] of d.put ?? []) for (const v of all) put(fileOf(type, String(v["id"] ?? type.id)), v);
      for (const [type, id] of d.gone ?? []) rmSync(join(dir, fileOf(type, id)));
      const trace = await rt.runPromise(runProgram(alone, dir).pipe(Effect.timeout("20 seconds")));
      const left = new Map<string, readonly Value[]>();
      const types = Object.values(own.tasks).flatMap((t) => ("act" in t && t.act ? [t.act.record] : []));
      for (const type of types) left.set(type.id, kept(dir, type));
      out.push({ outcome: trace.outcome, why: trace.why, waitsOn: trace.waitsOn, of: (type) => left.get(type.id) ?? [] });
    }
    return out;
  } finally {
    await rt.dispose();
    rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

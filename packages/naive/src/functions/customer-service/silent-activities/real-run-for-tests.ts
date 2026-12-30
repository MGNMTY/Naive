// Runs one activity for real on a test business: the program, the runner, the router with its gate, and the files it
// leaves, held to what the player in ./shape.ts says it writes. The player tries every case quickly and says nothing about
// the runner; this says that what it plays is what happens. No model is called and no person answers.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../../core/effect/model.ts";
import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import { process as programOf, type Program } from "../../../engine/program/program.ts";
import { programLayer, runProgram } from "../../../engine/program/run.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { play, recordsOf, TODAY, withPatch, type Records, type Specified } from "./shape.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(new URL("../../../router/router.ts", import.meta.url).href);

const isJson = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** The program with this activity and nothing else, so what is read is what it leaves and never what a neighbour did. */
const alone = (p: Program, activity: string): Program => {
  const { element, id, ...def } = p, own = def.activities[activity];
  if (id === activity) return programOf(element, { ...def, requires: {} });
  if (!own) throw new TypeError(`${id} has no activity ${activity}`);
  return programOf(element, { ...def, requires: {}, activities: { [activity]: own } });
};

/** Every record file of a folder, a held draft standing where it would go. The runner's own request for a type that has no record is left out. */
const filed = (dir: string): Map<string, Record<string, unknown>> => {
  const read = (rel: string): Record<string, unknown> => { const v: unknown = JSON.parse(readFileSync(join(dir, rel), "utf8")); return isJson(v) ? v : {}; };
  const out = new Map<string, Record<string, unknown>>();
  for (const f of readdirSync(dir, { recursive: true, encoding: "utf8" })) if (f.endsWith(".json") && !/^(venture\.json$|\.naive\/|_drafts)/.test(f)) out.set(f, read(f));
  if (existsSync(join(dir, "_drafts"))) for (const f of readdirSync(join(dir, "_drafts"))) if (f.endsWith(".draft")) out.set(f.slice(0, -".draft".length).replaceAll("__", "/"), read(`_drafts/${f}`));
  for (const [f, v] of out) if (v["id"] === `wants-${String(v["wants"])}` && v["about"] === `${String(v["wants"])} is missing`) out.delete(f);
  return out;
};
const show = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => (isJson(x) ? Object.fromEntries(Object.entries(x).toSorted(([a], [b]) => (a < b ? -1 : 1))) : x)) ?? "nothing";

/** The decision as the door keeps it: each reason of one the activity raised says that the function's agent gave it (EE-683). */
const kept = (v: unknown): unknown => isJson(v) && Array.isArray(v["reasons"]) ? { ...v, reasons: v["reasons"].map((r: unknown) => isJson(r) ? { given_by: { kind: "agent", id: "customer-service-agent" }, ...r } : r) } : v;

/** What is different between what the runner left and what the player says, in the worked example and after each input changed. Empty when they agree. */
export const realRun = async (s: Specified, program: Program): Promise<readonly string[]> => {
  const handles = new Map<string, RecordHandle>([...s.inputs, ...s.writes].map((x) => [placeOf(x.record), x.record]));
  const fileOf = (place: string, id: string): string => { const type = handles.get(place); return ((type && filesOf(type)[0]) ?? `${place}/*.json`).replace("*", id); };
  const given = recordsOf(s), first = play(program, s.activity, given, s.beside).after;
  /** A record as its file holds it: one the activity raised went through the door, and the others were put there as they are. */
  const stands = (place: string, r: { readonly id: string; readonly value: unknown }): unknown => (given.get(place) ?? []).some((g) => g.id === r.id) ? r.value : kept(r.value);
  const runs: readonly (readonly [string, readonly Records[], Records])[] = [
    ["the worked example", [given], first],
    ...s.inputs.map((i): readonly [string, readonly Records[], Records] => {
      const place = placeOf(i.record), changed = withPatch(first, place, new Set((given.get(place) ?? []).map((r) => r.id)), i.changed.as);
      return [`${i.record.id} changed`, [given, changed], play(program, s.activity, changed, s.beside).after];
    }),
  ];
  const out: string[] = [], clock = process.env["NAIVE_NOW"];
  for (const [when, states, want] of runs) {
    const dir = mkdtempSync(join(tmpdir(), "naive-activity-"));
    const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
    put("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
    process.env["NAIVE_NOW"] = `${TODAY}T12:00:00Z`;
    const p = alone(program, s.activity);
    const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => { throw new TypeError("a model was asked"); }) }, layerMemory));
    try {
      const said: string[] = [];
      for (const records of states) {
        for (const [place, all] of records) for (const r of all) if (handles.has(place)) put(fileOf(place, r.id), stands(place, r));
        const trace = await rt.runPromise(runProgram(p, dir).pipe(Effect.timeout("20 seconds")));
        said.push(`${trace.outcome}: ${trace.lines.slice(-2).map((l) => l.note).join(" | ")}`);
      }
      const left = (s.beside ?? []).map(placeOf), got = new Map([...filed(dir)].filter(([f]) => !left.some((place) => f.startsWith(`${place}/`)))), expected = new Map([...want].flatMap(([place, all]) => all.map((r) => [fileOf(place, r.id), stands(place, r)] as const)));
      const wrong = [...new Set([...got.keys(), ...expected.keys()])].filter((f) => show(got.get(f)) !== show(expected.get(f)));
      out.push(...wrong.map((f) => `${when}: ${f} is ${show(got.get(f))} and not ${show(expected.get(f))}. The run said ${said.at(-1) ?? "nothing"}`));
    } finally {
      await rt.dispose();
      rmSync(dir, { recursive: true, force: true });
      if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
    }
  }
  return out;
};

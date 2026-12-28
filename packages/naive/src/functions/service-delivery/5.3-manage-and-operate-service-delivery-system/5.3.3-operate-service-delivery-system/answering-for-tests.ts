// Runs one activity on a practice business and answers it the way a person does: with values, with a no, or not at all.
// The shared runner beside it (../../run-an-activity-for-tests.ts) says only yes or no and runs a process with no subject,
// so what a person fills in, and the run each service run has of its own, are tried here. Real: the program, the runner, the
// router with its gate, and the files. The model is a stand-in that fails the test when it is asked.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../../../core/effect/model.ts";
import type { Program } from "../../../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../../../engine/program/run.ts";
import { fileOf, type Rec, type Records } from "../../run-an-activity-for-tests.ts";

export const TODAY = "2026-12-01";
export interface Said { readonly answer: "confirm" | "reject"; readonly fill?: Rec; readonly why?: string }
/** A yes, with what the person fills in. */
export const yes = (fill?: Rec): Said => ({ answer: "confirm", ...(fill ? { fill } : {}) });
/** A no, with why when they say it. */
export const no = (why?: string): Said => ({ answer: "reject", ...(why === undefined ? {} : { why }) });

/** A practice business that holds these records, and one activity of a program that runs on it, or the whole of it when none is named, for one record when `subject` names it. */
export const business = (program: Program, activity: string | null, given: Records, subject?: string) => {
  const one = activity === null ? null : program.activities[activity];
  if (one === undefined) throw new Error(`${program.id} has no activity ${activity}`);
  const { requires: _requires, ...rest } = program, alone: Program = { ...rest, activities: one && activity !== null ? { [activity]: one } : program.activities };
  const dir = mkdtempSync(join(tmpdir(), "naive-service-run-"));
  const file = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  file("venture.json", { id: "practice", name: "Practice", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  const put = (type: string, ...records: readonly Rec[]) => { for (const r of records) file(fileOf(type, String(r["id"])), r); };
  for (const [type, records] of Object.entries(given)) put(type, ...records);
  const model = ModelFake(() => assert.fail("a model is asked, and code or a person settles all of this"));
  const rt = ManagedRuntime.make(programLayer(alone, dir, { model }, layerMemory)), at = (day: string) => { process.env["NAIVE_NOW"] = `${day}T09:00:00Z`; };
  at(TODAY);
  const all = (): ReadonlyMap<string, Rec> => new Map(readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".json") && f !== "venture.json" && !f.startsWith(".naive")).toSorted().map((f) => [f, JSON.parse(readFileSync(join(dir, f), "utf8")) as Rec]));
  const first = all();
  let trace: RunTrace | null = null;
  let about = subject;
  const go = async (more: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => (trace = await rt.runPromise(runProgram(alone, dir, { ...(about === undefined ? {} : { subject: about }), ...more }).pipe(Effect.timeout("20 seconds"))));
  const asks = () => { const line = trace?.waitsOn === undefined ? undefined : trace.lines.findLast((l) => l.wait === trace!.waitsOn); return { task: line?.task ?? null, note: line?.note ?? "", question: line?.question }; };
  return {
    at, put, all, asks, run: () => go(),
    /** Runs it for one record from here on. */
    runFor: (id: string) => { about = id; return go(); },
    away: (type: string, id: string) => rmSync(join(dir, fileOf(type, id))),
    /** Answers the question that waits, for one record. */
    say: (id: string, said: Said, by = "practice-person") => { assert.ok(trace?.waitsOn, `nobody is asked anything: ${trace?.why}`); return go({ answer: { run: trace.run!, wait: trace.waitsOn, by, answer: said.answer, records: { [id]: said } } }); },
    of: (type: string, id: string): Rec | null => existsSync(join(dir, fileOf(type, id))) ? JSON.parse(readFileSync(join(dir, fileOf(type, id)), "utf8")) as Rec : null,
    /** The files that are new or not as they were given, by name. */
    touched: (): readonly string[] => { const now = all(); return [...new Set([...first.keys(), ...now.keys()])].filter((f) => JSON.stringify(first.get(f)) !== JSON.stringify(now.get(f))).toSorted(); },
    /** Everything the run said. */
    said: (): string => [trace?.why, ...(trace?.lines ?? []).map((l) => l.note)].join("\n"),
    end: async () => { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); at(TODAY); },
  };
};
export type Business = ReturnType<typeof business>;
/** Runs what is given on a business and clears it away, whatever comes of it. */
export const on = async (b: Business, does: (_b: Business) => Promise<void>): Promise<void> => { try { await does(b); } finally { await b.end(); } };

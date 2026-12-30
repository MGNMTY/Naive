// A test business the tests of customer service run a program on for real: the runner, the router with its gate, and the
// files it leaves, as silent-activities/real-run-for-tests.ts has them, and with a person who can answer. No model is called.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import type { Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type Said, type WaitAnswer } from "../../engine/program/run.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Value } from "./silent-activities/shape.ts";

// The router is reached by path, as real-run-for-tests.ts reaches it, so this unit does not import a later one.
await import(new URL("../../router/router.ts", import.meta.url).href);

const isValue = (v: unknown): v is Value => typeof v === "object" && v !== null && !Array.isArray(v);
/** What one run left: its trace, what it was for, and what a person reads about each record it asks about, by id. */
export type Ran = { readonly trace: RunTrace; readonly subject: string | undefined; readonly asks: ReadonlyMap<string, string> };
export type TestBusiness = {
  readonly put: (_type: RecordHandle, _value: Value) => void;
  /** The live records of a type, by id. A draft the door holds is not one. */
  readonly records: (_type: RecordHandle) => readonly Value[];
  /** Runs the program once: for the business, or for one record in a program that runs once for each. */
  readonly run: (_subject?: string) => Promise<Ran>;
  /** A person answers what a run waits on: about the one record it asks about, or the one named when it asks about several. */
  readonly say: (_after: Ran, _said: Said, _of?: string) => Promise<Ran>;
};

/** Runs `test` on a business of its own, on the day it names, and takes the business away afterwards. */
export const onBusiness = async (program: Program, today: string, test: (_b: TestBusiness) => Promise<void>): Promise<void> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-recall-")), clock = process.env["NAIVE_NOW"];
  const file = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  file("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  process.env["NAIVE_NOW"] = `${today}T12:00:00Z`;
  const rt = ManagedRuntime.make(programLayer(program, dir, { model: ModelFake(() => { throw new TypeError("a model was asked"); }) }, layerMemory));
  const ran = async (subject: string | undefined, answer?: WaitAnswer): Promise<Ran> => {
    const trace = await rt.runPromise(runProgram(program, dir, { ...(subject === undefined ? {} : { subject }), ...(answer ? { answer } : {}) }).pipe(Effect.timeout("20 seconds")));
    const q = trace.lines.findLast((l) => l.wait !== undefined && l.wait === trace.waitsOn)?.question;
    return { trace, subject, asks: new Map(q?.kind === "confirm" ? q.records.map((r) => [r.id, r.shows ?? ""] as const) : []) };
  };
  try {
    await test({
      put: (type, value) => file((filesOf(type)[0] ?? `${placeOf(type)}/*.json`).replace("*", String(value["id"])), value),
      records: (type) => {
        const at = join(dir, placeOf(type));
        return existsSync(at) ? readdirSync(at).toSorted().map((f): unknown => JSON.parse(readFileSync(join(at, f), "utf8"))).filter(isValue) : [];
      },
      run: ran,
      say: ({ trace, subject }, said, of) => ran(subject, { run: trace.run ?? "", wait: trace.waitsOn ?? "", by: "test-person", ...(of === undefined ? said : { answer: "confirm" as const, records: { [of]: said } }) }),
    });
  } finally {
    await rt.dispose();
    rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

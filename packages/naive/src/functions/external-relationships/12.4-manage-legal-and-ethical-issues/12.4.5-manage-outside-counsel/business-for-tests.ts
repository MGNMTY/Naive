// The process run start to end on a test business in a temporary folder, through the real router, with a stand-in model
// that only notes what it is asked, because no AI model may see a legal matter. So what a test
// sees is what code decides: which records are made, by whom, and what is refused.
//
// Real: the program, the runner, the router with its gate and log, a person's answer to a question of a run, a decision a
// person takes, and the files. Stood in for: the model, and every record another function or a law firm would write, which
// is put straight into its file.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../../../core/effect/model.ts";
import { approve } from "../../../../engine/decisions.ts";
import type { Program } from "../../../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type Said, type WaitAnswer } from "../../../../engine/program/run.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../../../", import.meta.url).pathname, "router/router.ts"));

/** Records by their file in the business. */
export type Files = Readonly<Record<string, unknown>>;

/** A business holding `files`, on which `program` runs. `prompts` holds whatever a model was asked. */
export const business = (program: Program, files: Files) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-counsel-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  for (const [rel, v] of Object.entries(files)) put(rel, v);
  const prompts: string[] = [];
  const fake = ModelFake((ask) => { prompts.push(String(ask.messages[0]?.content ?? "")); return { text: "[]", calls: [], usage: null, model: "stand-in" }; });
  const rt = ManagedRuntime.make(programLayer(program, dir, { model: fake }, layerMemory));
  /** The records in a folder, by file name. */
  const list = <T>(folder: string): readonly T[] => existsSync(join(dir, folder)) ? readdirSync(join(dir, folder)).toSorted().filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(dir, folder, f), "utf8")) as T) : [];
  const subjects = new Map<string, string>();
  /** One run for one matter. */
  const runFor = async (subject: string, answer?: WaitAnswer): Promise<RunTrace> => {
    const t = await rt.runPromise(runProgram(program, dir, { subject, ...(answer ? { answer } : {}) }));
    if (t.run) subjects.set(t.run, subject);
    return t;
  };
  /** What the run is waiting on a person to say about, by id. */
  const waitingOn = (t: RunTrace): readonly string[] => { const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "confirm" ? q.records.map((r) => r.id) : []; };
  return {
    dir, put, list, runFor, prompts,
    /** Answers a run's question about each record it asks about, as Ana. */
    answered: (t: RunTrace, say: Said): Promise<RunTrace> => runFor(subjects.get(t.run!)!, { run: t.run!, wait: t.waitsOn!, answer: "confirm", by: "ana", records: Object.fromEntries(waitingOn(t).map((id) => [id, say])) }),
    /** Takes a decision as Ana, the way `naive decide` does. */
    decide: (id: string, answer: string) => approve(dir, id, { by: "ana", answer }),
    close: async (): Promise<void> => { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); },
  };
};

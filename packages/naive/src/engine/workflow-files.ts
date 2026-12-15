// The old workflow files, <root>/<function>/workflows/<id>.json, for the readers that have not moved onto the
// programs: the observed runner (workflow-run.ts), run proof, run events, the waits, the step judge, tool
// recommendations and the activity briefing. Due, the loop, prerequisites, skipped, phase proof and the function
// agents' briefs read the programs instead (B15 section 9, functions/programs-facts.json). Row D2 deleted the shipped
// workflow files, so with the default root (packages/naive/src/functions/) these readers find no workflows. The root is
// NAIVE_WORKFLOWS_DIR when it is set, which is how the runner's tests read the frozen copies in
// packages/naive/test/fixtures/workflows/. A workflow's module (workflow-module.ts) is found under the same root.
//
// Everything here is an Effect over VentureFs (EE-125).

import { Effect } from "effect";
import { join } from "node:path";
import { VentureFs, readJson } from "../core/effect/fs.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { functionsOfEffect } from "./research-programs.ts";
import type { FunctionWorkflow } from "../records/types/records.d.ts";

// The function modules of this copy of Naive, found by path so this layer B file imports nothing of the agents.
const FUNCTIONS = new URL("../../../../packages/naive/src/functions/", import.meta.url).pathname;
/** The folder the workflow files are read from: NAIVE_WORKFLOWS_DIR, else this copy's function modules. */
export const workflowsRoot = (): string => process.env.NAIVE_WORKFLOWS_DIR ?? FUNCTIONS;
const moduleOf = (fn: string): string => join(workflowsRoot(), fn);

export type Cadence = "daily" | "weekly" | "monthly" | "quarterly";
export type WorkflowTrigger = { kind: "intake" | "schedule" | "event" | "request"; cadence?: Cadence; route?: string; during?: "campaign" | "sprint" };
/** The part of a function workflow its readers read. */
export type DueWorkflow = { id: string; function: string; title: string; trigger: WorkflowTrigger; steps?: FunctionWorkflow["steps"]; subject?: FunctionWorkflow["subject"]; reads?: FunctionWorkflow["reads"] };

/** The ids of one function's workflow files, sorted. A function with no workflows folder has none. */
export const workflowIdsOf = Effect.fnUntraced(function* (fn: string): Effect.fn.Return<string[], NaiveError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const dir = join(moduleOf(fn), "workflows");
  if (!(yield* fs.exists(dir))) return [];
  return (yield* fs.list(dir)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).toSorted();
});

/** One function's workflow files, read whole, in id order. */
export const workflowFilesOf = Effect.fnUntraced(function* (fn: string): Effect.fn.Return<unknown[], NaiveError, "naive/VentureFs"> {
  const module = moduleOf(fn);
  const out: unknown[] = [];
  for (const w of yield* workflowIdsOf(fn)) out.push(yield* readJson(join(module, "workflows", `${w}.json`)));
  return out;
});

/** The workflows of the functions a venture lists, as its shipped function modules define them. */
export const workflowsOf = Effect.fnUntraced(function* (dir: string, only?: string): Effect.fn.Return<DueWorkflow[], NaiveError, "naive/VentureFs"> {
  const out: DueWorkflow[] = [];
  for (const f of (yield* functionsOfEffect(dir)).filter((x) => only === undefined || x === only)) {
    for (const w of yield* workflowFilesOf(f)) out.push(w as DueWorkflow);
  }
  return out;
});

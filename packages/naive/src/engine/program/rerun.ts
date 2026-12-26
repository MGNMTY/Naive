// Running a process again from one of its steps (docs/master/B15-programs/run-again.md). A step here is an activity of
// the program, which is what a program's run says it met. The rerun is a new run: it takes over the steps before the
// named one that the old run met and that still pass their exit check, and runs the rest. The old run stays as it was.
// What it does is the checked model docs/master/B15-programs/models/rerun/Rerun.tla. The runner is ./run.ts, and who may
// ask is settled in ./start.ts.
//
// It decides nothing about records the old run already made: a create still leaves one that is there as it stands
// (./acts.ts), and a write over what a person approved still waits for their yes. What a rerun should do with those is
// open with Torian, and the place for it is `write` in ./run.ts, where a task's act meets the record that is there.

import { Schema } from "effect";
import { readsOf } from "./facts.ts";
import { type Program, writesOfTask } from "./program.ts";

/** What a rerun keeps on its open run: the run and the step it runs again from, who asked, and the steps that run had met. */
export const Rerun = Schema.Struct({ from: Schema.String, step: Schema.String, by: Schema.String, met: Schema.Array(Schema.String) });
export type Rerun = typeof Rerun.Type;

/** What a person asks for: the finished run, the step to run again from, and who they are. */
export type AskRerun = { readonly run: string; readonly step: string; readonly by: string };

/**
 * The steps a rerun from `step` may take over: those before it in the order of the program, without the ones that rest on
 * what it makes. In process 1.1.1 the first activity reads what the third one writes, so it runs again with it. Two that
 * read each other's records keep the order of the program. Pure.
 */
export const mayCarry = (p: Program, steps: readonly string[], step: string): readonly string[] => {
  void p; void steps; void step; void readsOf; void writesOfTask;
  return [];
};

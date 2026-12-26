// A step of one process that starts another process and waits for it (docs/master/B15-programs/child-runs.md). This is the
// shape alone: nothing here is built, no program can say it yet, and its bodies refuse. Whether Naive needs it is open
// with Torian, because a step that lacks a record already has the process that makes it started for it (./lacks.ts).
// What it has to do is the checked model docs/master/B15-programs/models/child-run/ChildRun.tla.

import { Effect } from "effect";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import type { Program } from "./program.ts";
import type { runProgram } from "./run.ts";

/** The step that waits: the run it is in, and its id. */
export type Parent = { readonly run: string; readonly step: string };
/** Where a child stands, as its parent reads it: at work, waiting on a person, or over in one of three ways. */
export type ChildEnd = "running" | "asks" | "finished" | "failed" | "ended";
/** The child of one step: its run, whose id follows from the parent's run and the step (childRunId in ../run-proof.ts), and where it stands. */
export type Child = { readonly run: string; readonly parent: Parent; readonly at: ChildEnd };

type Needs = Effect.Services<ReturnType<typeof runProgram>>;
const notBuilt = (what: string) => new CannotRun({ message: `${what} is not built` });

/** Starts the child of a step, or finds the one it started already, and answers where it stands. */
export const runChild = Effect.fn("program.child")(function* (p: Program, dir: string, parent: Parent): Effect.fn.Return<Child, NaiveError, Needs> {
  void dir; void parent;
  return yield* notBuilt(`a step that runs ${p.id}`);
});

/** Ends every child of a run that is over, with the questions they ask, and names them. */
export const endChildren = Effect.fn("program.endChildren")(function* (dir: string, run: string): Effect.fn.Return<readonly string[], NaiveError, Needs> {
  void dir;
  return yield* notBuilt(`ending the children of run ${run}`);
});

/** The steps that wait on a child which is over, for whoever starts runs to wake their parents. */
export const parentsToWake = Effect.fn("program.parentsToWake")(function* (dir: string): Effect.fn.Return<readonly Parent[], NaiveError, Needs> {
  void dir;
  return yield* notBuilt("waking the parent of a child that is over");
});

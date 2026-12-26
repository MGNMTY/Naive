// Runs a chart (chart.ts) as one Effect workflow, from its start to one of its ends.
//
// The chart says only what follows what. What a step does is a function the program gives it, and what it returns is a few
// single words, which the choices in the chart are made by. Each step is an activity and each wait a durable one, so a run
// whose program dies goes on from where it was, on an engine that keeps its journal.
import { Effect, Schema } from "effect";
import { DurableDeferred } from "effect/workflow";
import type { WorkflowEngine, WorkflowInstance } from "effect/workflow/WorkflowEngine";
import type { Chart } from "./chart.ts";

/** What a run knows, in single words, for the choices. What a step makes stays in the records. */
export const Facts = Schema.Record(Schema.String, Schema.String);
export type Facts = typeof Facts.Type;
/** A step ended in a way the chart may draw, as an error on the edge of its task. `why` is one of the program's own words. */
export class TurnedDown extends Schema.TaggedError<TurnedDown>()("TurnedDown", { why: Schema.String }) {}
/** What each service task does, by its id in the chart. `visit` counts how often this run has come to it. */
export type Steps<R = never> = Readonly<Record<string, (_facts: Facts, _visit: number) => Effect.Effect<Facts, TurnedDown, R>>>;
/** Which inputs a task still lacks, by its id. A chart never begins an activity before its inputs are there (EE-550). */
export type Lacks<R = never> = Readonly<Record<string, (_facts: Facts) => Effect.Effect<readonly string[], never, R>>>;
/** Where a run ended, and what it knows then. */
export interface Ended { readonly end: string; readonly facts: Facts }

/** What a message or a person's answer is given through. A place the run comes to again waits anew. */
export const heard = (id: string, visit = 1) => DurableDeferred.make(`${id}/${visit}`, { success: Facts });
/** What wakes a run that waits for an input, to look again. `look` counts the looks at that visit. */
export const lookAgain = (id: string, visit = 1, look = 1) => DurableDeferred.make(`${id}/${visit}/look/${look}`, { success: Schema.Void });

type Run = WorkflowEngine | WorkflowInstance;

/** Runs a chart. `passed` is told each place the run comes to, with its visit. */
export const inOrder = <R = never>(_chart: Chart, _steps: Steps<R>, _lacks: Lacks<R> = {}, _passed: (_id: string, _visit: number) => void = () => {}): Effect.Effect<Ended, TurnedDown, R | Run> =>
  Effect.fail(new TurnedDown({ why: "the body is not written yet" }));

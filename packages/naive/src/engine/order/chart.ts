// Reads a BPMN chart, the order of the work inside one process (EE-550), and refuses every part Naive does not run.
//
//   BPMN 2.0 XML -> readChart -> BadChart with everything that is wrong at once, or a Chart that walk.ts can run
//
// It reads: one start and any number of ends, service and user tasks, the exclusive, parallel and event-based gateways, a
// wait for a message or for a time, and a message, a time or an error on the edge of a task, which ends the task. The ways
// out of a parallel gateway come together again in one place. Anything else is named by its id and refused, so a chart
// that is read is a chart that runs.
import { Data, Effect } from "effect";

/** What a choice asks: does this word, which a step gave back, say this? */
export interface Condition { readonly field: string; readonly is: string }
/** An arrow. `when` is null on an arrow that asks nothing. */
export interface Flow { readonly id: string; readonly to: string; readonly when: Condition | null }
/** Something that can happen while a task is open, and where the run goes when it does. `ms` is 0 unless it is a time. */
export interface Edge { readonly id: string; readonly on: "message" | "time" | "error"; readonly ms: number; readonly to: string }
export type Kind = "start" | "end" | "service" | "user" | "choice" | "parallel" | "first-of" | "message" | "time";
/** One place in a chart. `into` is how many arrows come in, and `otherwise` the arrow a choice takes when no condition fits. */
export interface Place {
  readonly id: string;
  readonly name: string;
  readonly kind: Kind;
  readonly out: readonly Flow[];
  readonly into: number;
  readonly otherwise: string | null;
  readonly ms: number;
  readonly edges: readonly Edge[];
}
export interface Chart { readonly id: string; readonly start: string; readonly places: ReadonlyMap<string, Place> }

/** A chart Naive does not run, with every reason, each beginning with the id of the part it is about. */
export class BadChart extends Data.TaggedError("BadChart")<{ readonly problems: readonly string[]; readonly message: string }> {}
/** A run asks for a version of its chart that this release no longer carries. */
export class ChartGone extends Data.TaggedError("ChartGone")<{ readonly version: string; readonly message: string }> {}

const notWritten = "the body is not written yet";

/** An ISO 8601 duration in weeks, days, hours, minutes and seconds, or null. Pure. */
export function durationMs(_text: string): number | null { return null; }
/** Where the ways out of a parallel gateway meet again, or null. Pure. */
export function joinOf(_chart: Chart, _split: Place): string | null { return null; }
/** Reads a chart. `steps` are the service tasks a program knows; without them, no step is asked for. */
export const readChart = Effect.fn("order.readChart")(function* (_xml: string, _steps?: ReadonlySet<string>): Effect.fn.Return<Chart, BadChart> {
  return yield* new BadChart({ problems: [notWritten], message: notWritten });
});
/** The name of one version of a chart. Pure. */
export const versionOf = (_chart: Chart): string => notWritten;
/** The chart a run began with, among the versions this release carries. */
export const chartOf = (_carried: readonly Chart[], version: string): Effect.Effect<Chart, ChartGone> => Effect.fail(new ChartGone({ version, message: notWritten }));

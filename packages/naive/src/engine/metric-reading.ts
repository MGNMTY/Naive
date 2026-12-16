// Computing a metric reading (B17 section 6): code reads the metric's definition and each source record, works out the
// figure with the metric's own function, and appends one metric-reading through the door. The reading names the
// definition version it was computed under (the metric's defined_on) and each source's route and version, which is
// what lets the metric-state kind read a reading as stale once a source moves (docs/master/models/metric/).
// A model never computes a figure: the figure is a pure function the caller passes in.
//
// Failure: a source that is not there fails with SourceMissing and writes nothing. A door that refuses the write fails
// with Refused and changes no state (the reading is held or refused at the door, T7). Two computes at once both go
// through the door, which serializes them; readings append in order (gap 10).
//
// Not built: this is the skeleton of build spec b17-metric-state; every body below is the builder's.

import { Data, Effect } from "effect";
import type { CannotRun, IoError, NotFound, ParseError, Refused } from "../core/effect/errors.ts";

/** A source record the metric names is not there. Nothing is written. */
export class SourceMissing extends Data.TaggedError("SourceMissing")<{ metric: string; route: string; message: string }> {}

/** One source as the figure function sees it: its route, its record and the version it was read at. */
export interface SourceRecord {
  readonly route: string;
  readonly record: unknown;
  readonly version: string;
}

/** The figure and how many runs or observations it rests on. Pure arithmetic, never a model. */
export type Figure = (sources: readonly SourceRecord[]) => { readonly value: number; readonly count: number };

/**
 * Reads `capabilities/metrics/<metric>.json` and each of its `sources` in `dir`, computes the figure, and writes one
 * `capabilities/metric-readings/<metric>-<as_of>` record through the door (actor code, via program) with `as_of` from
 * the clock, `definition_version` set to the metric's defined_on and `inputs` set to each source's route and version.
 * Answers the id of the reading written.
 */
export const computeReading = Effect.fn("metric/computeReading")(function* (
  dir: string, metric: string, figure: Figure,
): Effect.fn.Return<string, SourceMissing | Refused | CannotRun | IoError | NotFound | ParseError, "naive/VentureFs"> {
  void dir; void metric; void figure;
  return yield* Effect.die("not built: computeReading (build spec b17-metric-state)");
});

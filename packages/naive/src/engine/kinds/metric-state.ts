// A metric's state as a node kind (B17 section 6): how a metric stands now, derived on every read from its definition,
// its readings and the versions of the records it is computed from. It is never stored, which is the fix for the bug
// TLC found in docs/master/models/metric/ (MetricBreachStored.cfg: a stored breach outlives a source change). The
// record kind `metric` (the definition, register lifecycle) is a different node; this kind reads it.
//
// The rule, first match wins (the model's StateOf, plus superseded):
//   1. the definition is superseded                                                     superseded
//   2. no reading under the current definition version                                  nodata
//   3. fewer readings under it than min_count (one when absent)                         insufficient
//   4. the latest reading's inputs differ from the sources' versions now, or its
//      definition version is not the current one                                       stale
//   5. the latest value is in the breach band: breach; in the warning band: warning; else within
// Bands are read with target.direction: up means lower is worse, down means higher is worse, hold reads both sides.
//
// Edges it reads: `derives` to the metric definition (own.data is the definition record), `feeds` from each reading
// (own.data is the reading record) and `requires` to each source record (own.data.version is its version now).
//
// Not built: this is the skeleton of build spec b17-metric-state; every body below is the builder's.
// Not built either, by that spec's scope: the breach request (one request per breach, needs B8), template metrics,
// roll-up.

import type { DerivedKind, EdgeKind, Effective, KindId, RegisteredKind } from "../../platform/graph/machine.ts";
import { describe } from "../../platform/graph/machine.ts";

export const STATES = ["nodata", "insufficient", "stale", "within", "warning", "breach", "superseded"] as const;
export type MetricState = typeof STATES[number];

/** The part of a metric definition the rule reads. `version` is the definition's defined_on. */
export interface MetricDefinition {
  readonly status: string;
  readonly version: string;
  readonly min_count?: number;
  readonly direction?: "up" | "down" | "hold";
  readonly target?: number;
  readonly bands?: { readonly warning?: number; readonly breach?: number };
}

/** One reading as the rule reads it, oldest first in the list it is given. */
export interface MetricReadingIn {
  readonly as_of: string;
  readonly value: number;
  readonly definition_version: string;
  readonly inputs: readonly { readonly route: string; readonly version: string }[];
}

/** Everything the rule reads: the definition, its readings and each source's version now, by route. */
export interface MetricInput {
  readonly definition: MetricDefinition;
  readonly readings: readonly MetricReadingIn[];
  readonly sources: ReadonlyMap<string, string>;
}

/** Why the metric is in its state: the rule that matched and the reading or sources behind it. */
export interface MetricData {
  readonly rule: 1 | 2 | 3 | 4 | 5;
  readonly latest: MetricReadingIn | null;
  readonly moved: readonly string[];
}

/** The rule, pure: the first match of the five above. */
export function metricState(input: MetricInput): { readonly s: MetricState; readonly data: MetricData } {
  void input;
  return { s: "stale", data: { rule: 4, latest: null, moved: [] } }; // not built: a placeholder the tests reject
}

/** Reads the three edges into a MetricInput. Pure. */
export function inputFromEdges(depends: (edge: EdgeKind) => readonly Effective[]): MetricInput {
  void depends;
  return { definition: { status: "", version: "" }, readings: [], sources: new Map() }; // not built: a placeholder the tests reject
}

export const metricStateKind: DerivedKind<MetricState, MetricData> = {
  id: "metric-state" as KindId,
  source: "edges",
  states: {
    nodata: { stage: "proposed" }, insufficient: { stage: "proposed" },
    stale: { stage: "open" }, within: { stage: "open" }, warning: { stage: "open" }, breach: { stage: "open" },
    superseded: { stage: "done" },
  },
  reads: ["derives", "feeds", "requires"],
  after: [],
  derive: (depends) => metricState(inputFromEdges(depends)),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(metricStateKind)];

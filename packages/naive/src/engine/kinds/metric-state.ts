// A metric's state as a node kind (B17 section 6): how a metric stands now, derived on every read from its definition,
// its readings and the versions of the records it is computed from. It is never stored, which is the fix for the bug
// TLC found in docs/master/B17-nouns-definitions-and-metrics/models/metric/ (MetricBreachStored.cfg: a stored breach outlives a source change). The
// record kind `metric` (the definition, register lifecycle) is a different node; this kind reads it.
//
// The rule, first match wins (the model's StateOf, plus superseded):
//   1. the definition is superseded                                                     superseded
//   2. no reading under the current definition version                                  nodata
//   3. fewer readings under it than min_count (one when absent)                         insufficient
//   4. the latest reading's inputs differ from the sources' versions now, a source was added or went away, or its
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

import type { DerivedKind, EdgeKind, Effective, KindId, RegisteredKind } from "../../../../statechart/src/machine.ts";
import { describe } from "../../../../statechart/src/machine.ts";
import { Predicate } from "effect";
import type {} from "../../platform/graph/naive-words.ts";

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

/** One field of a record the edges carry. Record data is `unknown` at this boundary. */
const field = (raw: unknown, name: string): unknown => (Predicate.isObject(raw) ? raw[name] : undefined);
const text = (x: unknown): string => (Predicate.isString(x) ? x : "");
const number = (x: unknown): number | undefined => (Predicate.isNumber(x) ? x : undefined);

/** The direction a reader gets when the record does not name one: lower is worse. */
const directionOf = (x: unknown): "up" | "down" | "hold" => (x === "down" || x === "hold" ? x : "up");

const bandsOf = (x: unknown): { readonly warning?: number; readonly breach?: number } => {
  const warning = number(field(x, "warning"));
  const breach = number(field(x, "breach"));
  return { ...(warning === undefined ? {} : { warning }), ...(breach === undefined ? {} : { breach }) };
};

/** The band of one value, in the direction the target reads (B17 section 6). Pure. */
const bandOf = (value: number, definition: MetricDefinition): MetricState => {
  const warning = definition.bands?.warning ?? null;
  const breach = definition.bands?.breach ?? null;
  switch (definition.direction) {
    case "down":
      return breach !== null && value > breach ? "breach" : warning !== null && value > warning ? "warning" : "within";
    case "hold": {
      const delta = Math.abs(value - (definition.target ?? 0));
      return breach !== null && delta >= breach ? "breach" : warning !== null && delta >= warning ? "warning" : "within";
    }
    default:
      return breach !== null && value < breach ? "breach" : warning !== null && value < warning ? "warning" : "within";
  }
};

/** One reading the edges carry, as the rule reads it. */
const readingOf = (raw: unknown): MetricReadingIn => ({
  as_of: text(field(raw, "as_of")),
  value: number(field(raw, "value")) ?? 0,
  definition_version: text(field(raw, "definition_version")),
  inputs: (Array.isArray(field(raw, "inputs")) ? (field(raw, "inputs") as ReadonlyArray<unknown>) : [])
    .map((one) => ({ route: text(field(one, "route")), version: text(field(one, "version")) }))
    .filter((one) => one.route !== ""),
});

/** The rule, pure: the first match of the five above. */
export function metricState(input: MetricInput): { readonly s: MetricState; readonly data: MetricData } {
  if (input.definition.status === "superseded") return { s: "superseded", data: { rule: 1, latest: null, moved: [] } };
  const mine = input.readings.filter((r) => r.definition_version === input.definition.version);
  if (mine.length === 0) return { s: "nodata", data: { rule: 2, latest: null, moved: [] } };
  const minCount = input.definition.min_count ?? 1;
  if (mine.length < minCount) return { s: "insufficient", data: { rule: 3, latest: null, moved: [] } };
  // A day may hold several readings, and a reading names its day only. Of the last day's readings the latest is the one
  // computed from the sources as they are now, whatever order the readings come in. A source the reading never counted
  // has moved too: it was added after the reading.
  const movedIn = (r: MetricReadingIn): string[] => {
    const counted = new Set(r.inputs.map((i) => i.route));
    return [...r.inputs.filter((i) => input.sources.get(i.route) !== i.version).map((i) => i.route), ...[...input.sources.keys()].filter((route) => !counted.has(route))];
  };
  const latest = mine.reduce((a, b) => (b.as_of > a.as_of || (b.as_of === a.as_of && (movedIn(b).length === 0 || movedIn(a).length > 0)) ? b : a));
  const moved = movedIn(latest);
  if (moved.length > 0) return { s: "stale", data: { rule: 4, latest, moved } };
  return { s: bandOf(latest.value, input.definition), data: { rule: 5, latest, moved: [] } };
}

/** Reads the three edges into a MetricInput. Pure. */
export function inputFromEdges(depends: (edge: EdgeKind) => readonly Effective[]): MetricInput {
  const d = depends("derives")[0] ?? null;
  const raw = d === null ? undefined : d.own.data;
  const target = field(raw, "target");
  const definition: MetricDefinition = {
    status: text(field(raw, "status")),
    version: text(field(raw, "defined_on")),
    min_count: number(field(raw, "min_count")),
    direction: directionOf(field(target, "direction")),
    target: number(field(target, "value")),
    bands: bandsOf(field(raw, "bands")),
  };
  const readings = depends("naive:feeds").map((node) => readingOf(node.own.data));
  const sources = new Map(depends("requires").map((node) => [node.id, text(field(node.own.data, "version"))]));
  return { definition, readings, sources };
}

export const metricStateKind: DerivedKind<MetricState, MetricData> = {
  id: "metric-state" as KindId,
  source: "edges",
  states: {
    nodata: { stage: "proposed" }, insufficient: { stage: "proposed" },
    stale: { stage: "open" }, within: { stage: "open" }, warning: { stage: "open" }, breach: { stage: "open" },
    superseded: { stage: "done" },
  },
  reads: ["derives", "naive:feeds", "requires"],
  after: [],
  derive: (depends) => metricState(inputFromEdges(depends)),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(metricStateKind)];

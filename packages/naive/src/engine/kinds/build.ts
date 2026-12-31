// A build as a node kind (EE-339, D11): one pull request to Naive's own repository that changes code. Like the route it
// has no events and no person acts on it. Its state is the first gate it fails, read from what it depends on, and it
// is derived on every read and never stored, which is the fix for the bug TLC found in docs/master/daedalus/models/build/
// (a readiness stored when last computed lets a pull request merge after it touched a new path).
//
// The gates, in order, each over one edge kind the machine already has, and a node belongs to the gate its id
// prefix names (gates 4 to 6 reuse `requires` rather than add edge kinds to the machine):
//   1 requires  build-record, view/, five-step/   the record exists, every view verified
//   2 contains  path/                             every code path covered by a five-step line
//   3 cites     decision/                         every cited decision in force
//   4 requires  spec/, model/                     a spec (or a listed exemption), every model's design config
//                                                 holds and each bug config fails (TLC)
//   5 requires  skeleton/, agreed/, spec-hash/    the skeleton commit is an ancestor of the head, a person agreed
//                                                 the spec, and the spec did not change after the skeleton
//   6 requires  test/, frozen/, ran/              every acceptance test passes, a bug's failed first (EE-778), no frozen
//                                                 path changed after the skeleton but by a recorded correction, and a
//                                                 test that holds a rule ran each changed function (EE-787)
// The preflight (packages/daedalus/scripts/preflight.ts) reads those records, makes one node per thing a gate reads, and
// asks this rule for the state. Gates 4 to 6 are the build spec of D11, docs/master/daedalus/models/build-spec/.

import type { DerivedKind, EdgeKind, Effective, KindId, NodeId, RegisteredKind } from "../../../../statechart/src/machine.ts";
import { describe } from "../../../../statechart/src/machine.ts";
import type {} from "../../platform/graph/naive-words.ts";

export const STATUSES = ["unplanned", "designed", "passed", "decided", "modeled", "encoded", "ready"] as const;
export type BuildState = typeof STATUSES[number];

/** The gate table: the order is the rule. A build is in the `fails` state of the first gate with a node not done. */
export const GATES = [
  { edge: "requires", prefixes: ["build-record", "view/", "five-step/"], fails: "unplanned", gate: "every realized view is there and verified" },
  { edge: "contains", prefixes: ["path/"], fails: "designed", gate: "every changed code path is covered by a five-step line" },
  { edge: "naive:cites", prefixes: ["decision/"], fails: "passed", gate: "every cited decision is in force" },
  { edge: "requires", prefixes: ["spec/", "model/"], fails: "decided", gate: "every model the spec names holds its design config and fails each bug config" },
  { edge: "requires", prefixes: ["skeleton/", "agreed/", "spec-hash/"], fails: "modeled", gate: "the skeleton commit is an ancestor of the head, a person agreed the spec, and the spec is unchanged since the skeleton" },
  { edge: "requires", prefixes: ["test/", "frozen/", "ran/"], fails: "encoded", gate: "every acceptance test passes at the head, a bug's failed at the skeleton (EE-778), one that failed there still does once a locked file is corrected, no frozen path changed after it, and a test that holds a rule ran every function the change adds or edits (EE-787)" },
] as const satisfies readonly { readonly edge: EdgeKind; readonly prefixes: readonly string[]; readonly fails: BuildState; readonly gate: string }[];

/** Why a build is in its state: the gate it fails and the nodes that fail it. Both empty when it is ready. */
export interface BuildData {
  readonly gate: string | null;
  readonly failing: readonly NodeId[];
}

/** The rule, pure: the first unmet gate, or ready. */
export function buildState(depends: (edge: EdgeKind) => readonly Effective[]): { readonly s: BuildState; readonly data: BuildData } {
  for (const g of GATES) {
    const failing = depends(g.edge).filter((d) => g.prefixes.some((p) => d.id.startsWith(p)) && d.stage !== "done").map((d) => d.id);
    if (failing.length > 0) return { s: g.fails, data: { gate: g.gate, failing } };
  }
  return { s: "ready", data: { gate: null, failing: [] } };
}

export const build: DerivedKind<BuildState, BuildData> = {
  id: "build" as KindId,
  source: "edges",
  states: {
    unplanned: { stage: "proposed" }, designed: { stage: "open" }, passed: { stage: "open" }, decided: { stage: "open" },
    modeled: { stage: "open" }, encoded: { stage: "open" }, ready: { stage: "done" },
  },
  reads: [...new Set(GATES.map((g) => g.edge))],
  after: [],
  derive: (depends) => buildState(depends),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(build)];

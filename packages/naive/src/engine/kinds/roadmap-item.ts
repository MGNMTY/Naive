// A roadmap item as a node kind (D12): one item of the plan from today to the end state, such as "B4 program
// generator". Like the build it has no events and no person acts on it. Its state is the first gate it fails, derived
// on every read from the items it comes after and the master design views it covers, and never stored, which is the
// fix for the bug TLC found in docs/master/models/roadmap/ (a stored item state misses a change to what it waits on).
//
// The gates, in order:
//   follows   every item it comes after is done                                       fails as waiting
//   requires  every covered view is on main and verified                               fails as undesigned
//             every covered view has its gap table                                     fails as gapped
//             every covered view reads Implemented: yes                                fails as building
//             every covered view's not-built lines are closed and its stage is
//             "implemented and verified"                                               fails as built
// A view node's own state is the level it has reached (`VIEW_LEVELS`), so the three `requires` gates read one edge:
// the item takes the lowest level among its views. An item that covers no view is a milestone: it is done when
// everything it comes after is done. scripts/roadmap-state.ts reads the records and asks this rule for each item.

import type { DerivedKind, EdgeKind, Effective, KindId, NodeId, RegisteredKind } from "../../platform/graph/machine.ts";
import { describe } from "../../platform/graph/machine.ts";

export const STATUSES = ["waiting", "undesigned", "gapped", "building", "built", "done"] as const;
export type RoadmapState = typeof STATUSES[number];

/** How far a covered view has come: its own state on the `requires` edge, lowest first. */
export const VIEW_LEVELS = ["undesigned", "gapped", "building", "built", "done"] as const;
export type ViewLevel = typeof VIEW_LEVELS[number];

/** Why an item is in its state: the gate it fails and the nodes that fail it. Both empty when it is done. */
export interface RoadmapData {
  readonly gate: string | null;
  readonly failing: readonly NodeId[];
}

const GATE: Record<RoadmapState, string | null> = {
  waiting: "every item it comes after is done",
  undesigned: "every covered view is on main and verified",
  gapped: "every covered view has its gap table",
  building: "every covered view reads Implemented: yes",
  built: "every covered view's not-built lines are closed and its stage is implemented and verified",
  done: null,
};

const level = (e: Effective): ViewLevel => (VIEW_LEVELS as readonly string[]).includes(e.own.s) ? e.own.s as ViewLevel : "undesigned";

/** The rule, pure: the first unmet gate, or done. */
export function roadmapItemState(depends: (edge: EdgeKind) => readonly Effective[]): { readonly s: RoadmapState; readonly data: RoadmapData } {
  const before = depends("follows").filter((d) => d.stage !== "done").map((d) => d.id);
  if (before.length > 0) return { s: "waiting", data: { gate: GATE.waiting, failing: before } };
  const views = depends("requires");
  for (const l of VIEW_LEVELS) {
    if (l === "done") break;
    const failing = views.filter((v) => level(v) === l).map((v) => v.id);
    if (failing.length > 0) return { s: l, data: { gate: GATE[l], failing } };
  }
  return { s: "done", data: { gate: null, failing: [] } };
}

/** A phase, or the whole roadmap: done when every item is done, otherwise the earliest state among its items. */
export function rollup(states: readonly RoadmapState[]): RoadmapState {
  let i = STATUSES.length - 1;
  for (const s of states) i = Math.min(i, STATUSES.indexOf(s));
  return STATUSES[i]!;
}

export const roadmapItem: DerivedKind<RoadmapState, RoadmapData> = {
  id: "roadmap-item" as KindId,
  source: "edges",
  states: {
    waiting: { stage: "proposed" }, undesigned: { stage: "proposed" }, gapped: { stage: "open" },
    building: { stage: "open" }, built: { stage: "open" }, done: { stage: "done" },
  },
  reads: ["follows", "requires"],
  after: [],
  derive: (depends) => roadmapItemState(depends),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(roadmapItem)];

// An element as a node kind (B1, D2, EE-336, EE-300): one element of levels 0 to 5, `element/<id>`, whose
// declaration is a value of the `Element` schema. Like the route and the build, no one acts on an element itself:
// every change is to one of its slots, so its state is derived from its slot nodes (element-slot.ts) over its
// `contains` edges, on every read, and stored nowhere.
//
// The rule is the weakest slot wins:
//   hole      a slot is absent
//   proposed  no slot is absent, and a slot holds a proposal nothing verified
//   declared  every slot is declared or verified, and one is not verified
//   verified  every slot is verified
// An element with no slot nodes reads `hole`, because nothing says what it is.
//
// What it does not read. Its children: B1's chain (every process has activities, every activity tasks, every task
// steps) is a rule over the tree, and a derived kind cannot read another node of its own kind in one pass (its
// `after` would name itself), so the chain stays a check over the declarations, not this state (not built). Nor is
// this the element's running state (absent, started, operating, degraded, retired), which engine/element-state.ts
// still keeps beside the machine for the element graph (graph-coverage.json, `graph:element`).

import { none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { DerivedKind, EdgeKind, Effective, KindId, NodeId, RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { describe, parseNodeId } from "../../../../kernel/src/machine/machine.ts";
import { ELEMENT, type SlotState } from "./element-slot.ts";

export const STATUSES = ["hole", "proposed", "declared", "verified"] as const;
export type ElementState = typeof STATUSES[number];

/** Why an element is in its state: the slot nodes in each state below verified. */
export interface ElementData {
  readonly holes: readonly NodeId[];
  readonly proposed: readonly NodeId[];
  readonly declared: readonly NodeId[];
}

/** The rule, pure: the weakest slot wins. */
export function elementState(depends: (edge: EdgeKind) => readonly Effective[]): { readonly s: ElementState; readonly data: ElementData } {
  const slots = depends("contains").filter((d) => parseNodeId(d.id)?.kind === "element-slot");
  const inState = (s: SlotState) => slots.filter((d) => d.own.s === s).map((d) => d.id);
  const data: ElementData = { holes: inState("absent"), proposed: inState("proposed"), declared: inState("declared") };
  const s: ElementState = slots.length === 0 || data.holes.length > 0 ? "hole" : data.proposed.length > 0 ? "proposed" : data.declared.length > 0 ? "declared" : "verified";
  return { s, data };
}

export const element: DerivedKind<ElementState, ElementData> = {
  id: ELEMENT,
  source: "edges",
  visibility: none("undecided"),
  states: { hole: { stage: "open" }, proposed: { stage: "open" }, declared: { stage: "open" }, verified: { stage: "done" } },
  reads: ["contains"],
  after: [],
  derive: (depends) => elementState(depends),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(element)];

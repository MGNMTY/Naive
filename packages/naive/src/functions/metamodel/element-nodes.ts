// Every element declaration as nodes on the one machine (B1, D2, EE-336, EE-300): the element node,
// `element/<id>`, and one `element-slot/<id>/<slot>` node per slot, with their states read back from the
// declaration. The declaration is the source and changes only by pull request, so no slot event is logged: a slot's
// state is the events its tag implies, admitted one by one through the slot kind's table, and the element's state is
// the element kind's rule over its slot nodes.
//
//   elementNodes(e)            // { node: "element/1.1.1", state: "hole", slots: [{ slot: "outputs", state: "absent", ... }] }
//   stateCounts(pcfElements)   // { elements: { hole: 2018, ... }, slots: { absent: ..., ... } }
//
// A tag the table refuses reads one state lower, with the refusal kept: a level 1 slot tagged verified by a proof is
// read as declared, because only a person verifies the level 1 contract (check-pcf-elements fails it as
// `contract-by-person` too).

import type { Effective, NodeId } from "../../../../kernel/src/machine/machine.ts";
import { nodeId, type KindId } from "../../../../kernel/src/machine/machine.ts";
import { elementState, type ElementState, STATUSES as ELEMENT_STATES } from "../../engine/kinds/element.ts";
import { elementSlot, slotNode, STATUSES as SLOT_STATES, transition, type By, type Proof, type SlotData, type SlotEvent, type SlotState } from "../../engine/kinds/element-slot.ts";
import { type Element, isDerived, isHole, isProposed, isVerified, SLOTS } from "./element.ts";

/** Every slot of an element, verb parts first, by the name its node carries. */
export const SLOT_NAMES = ["verb.generic", "verb.content", ...SLOTS] as const;
export type SlotName = typeof SLOT_NAMES[number];

const valueOf = (e: Element, slot: SlotName): unknown =>
  slot === "verb.generic" ? e.verb.generic : slot === "verb.content" ? e.verb.content : e[slot];

/** The events a slot's tag says happened, in order, with who fired each. Pure. */
export function slotEvents(value: unknown, level: number): readonly { readonly event: SlotEvent; readonly by: By; readonly payload: unknown }[] {
  // Nobody wrote a slot a rule works out, so it has had no event: read it from the element with its rules worked out (`resolvedAll`).
  if (isHole(value) || isDerived(value)) return [];
  if (isProposed(value)) return [{ event: "propose", by: "judge", payload: { source: value.source, p: value.p } }];
  const declare = { event: "declare" as const, by: "person" as const, payload: {} };
  if (!isVerified(value)) return [declare];
  return value.method === "person"
    ? [declare, { event: "confirm", by: "person", payload: {} }]
    : [declare, { event: "prove", by: "evidence", payload: { method: value.method as Proof, level } }];
}

export interface SlotNode {
  readonly slot: SlotName;
  readonly node: NodeId;
  readonly state: SlotState;
  readonly data: SlotData;
  /** Why an event the tag implies was refused, or null when the table admitted every one. */
  readonly refused: string | null;
}

/** One slot's node and state, the tag's events admitted through the table. Pure. */
export function slotNodeOf(e: Element, slot: SlotName): SlotNode {
  let at: { s: SlotState; data: SlotData } = { s: elementSlot.initial.s, data: elementSlot.initial.data };
  let refused: string | null = null;
  for (const { event, by, payload } of slotEvents(valueOf(e, slot), e.level)) {
    const r = transition(at, event, by, payload);
    if (r.refused || r.held) { refused ??= r.refused?.why ?? `${event} was held for a person`; continue; }
    at = r.to;
  }
  return { slot, node: slotNode(e.id, slot), state: at.s, data: at.data, refused };
}

const effective = (n: SlotNode): Effective => ({
  id: n.node,
  own: { s: n.state, data: n.data, causes: [] },
  stage: elementSlot.states[n.state].stage,
  causes: [],
  standing: "sound",
  level: null,
  capped_by: [],
});

export interface ElementNode {
  readonly node: NodeId;
  readonly id: string;
  readonly level: number;
  readonly state: ElementState;
  readonly slots: readonly SlotNode[];
}

/** An element's node and its slot nodes, the element's state derived over its `contains` edges to the slots. Pure. */
export function elementNodes(e: Element): ElementNode {
  const slots = SLOT_NAMES.map((s) => slotNodeOf(e, s));
  const contained = slots.map(effective);
  const { s } = elementState((edge) => (edge === "contains" ? contained : []));
  return { node: nodeId("element" as KindId, e.id), id: e.id, level: e.level, state: s, slots };
}

/** How many elements and slots stand in each state. Pure. */
export function stateCounts(elements: readonly Element[]): { readonly elements: Record<ElementState, number>; readonly slots: Record<SlotState, number>; readonly refused: number } {
  const el = Object.fromEntries(ELEMENT_STATES.map((s) => [s, 0])) as Record<ElementState, number>;
  const sl = Object.fromEntries(SLOT_STATES.map((s) => [s, 0])) as Record<SlotState, number>;
  let refused = 0;
  for (const e of elements) {
    const n = elementNodes(e);
    el[n.state] += 1;
    for (const x of n.slots) { sl[x.state] += 1; if (x.refused) refused += 1; }
  }
  return { elements: el, slots: sl, refused };
}

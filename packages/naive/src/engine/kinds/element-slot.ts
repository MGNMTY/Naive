// One slot of an element declaration as a node kind (EE-302, EE-336, EE-300, B1, D2). Every element of levels 0 to 5
// is a value of the `Element` schema (packages/naive/src/functions/metamodel/element.ts), and each of its slots
// (verb.generic, verb.content, outputs, output_types, inputs, controls, mechanism, trigger, conditions, purpose,
// arrows) is its own node, `element-slot/<element id>/<slot>`, because each one is filled, proposed, declared and
// verified on its own.
//
//   transition("absent", "propose", "judge", { source: "model", p: 0.8 })    // { to: "proposed" }
//   transition("absent", "propose", "agent", { source: "model", p: 0.8 })    // refused: only the judge proposes
//   transition("proposed", "declare", "agent")                               // held: a person declares
//   transition("declared", "prove", "evidence", { method: "producer", level: 1 }) // refused: level 1 is a person's
//
// Four states, the element anatomy's cell states (EE-302) that the schema's tags already carry. `absent` is a hole,
// `proposed` holds a value the judge proposed from evidence and nothing has verified, `declared` holds a value written
// by pull request, a choice its author makes and answers for, and `verified` holds a declared value that a structural
// proof holds or, for the authored level 1 contract, a person confirmed (B1). Nothing absorbs: a value can always
// change by pull request.
//
// Six events. `propose` is the judge's alone (B1): non-judge actors are refused with `wrong-party`, and a proposal
// never lands over a declared or verified value, so a suggestion never overwrites a choice. `declare` and `clear` are
// a person's acts, and an agent's is held for a person, which is a pull request waiting for its author. `confirm` is a
// person's act and an agent is refused, because confirming is the person's say. `prove` and `proof-fails` are the
// evidence reader's observations: a structural proof (record-type, producer, covered, part-of) held or stopped holding.
// A proof never verifies a level 1 slot, and one that leaves the level out is refused (the `below-contract` guard), never a proposal (no row from `proposed`), and a
// proof that stops holding never takes back what a person confirmed (the `proved` guard).
//
// The TLC model is docs/master/B1-levels-0-to-6/models/element-slot/ElementSlot.tla: the design config holds
// DeclaredByPerson and ContractByPerson, and each of the three guards switched off breaks one of them.
//
// Timeline emission for slot transitions lives in `./element-slot-timeline.ts`. Declarations on disk still read back
// through `functions/metamodel/element-nodes.ts`, which admits each tag's events through this table.

import type { Actor, EventSpec, FieldPath, Instant, KindId, NodeId, NodeKind, Parsed, RegisteredKind, StepCtx } from "../../../../statechart/src/machine.ts";
import { describe, nodeId, parseNodeId, producer } from "../../../../statechart/src/machine.ts";
import type {} from "../../platform/graph/naive-words.ts";

const KIND = "element-slot" as KindId;
/** The derived kind a slot is part of. `element.ts` reads this file, so the id is written here. */
export const ELEMENT = "element" as KindId;
/** The element a slot node's id names: `element-slot/<element>/<slot>`. */
const elementOf = (node: NodeId): string => { const key = parseNodeId(node)?.key ?? ""; return key.slice(0, key.lastIndexOf("/")); };
/** No guard of this kind reads the clock. */
const NO_CLOCK = "" as Instant;

export const STATUSES = ["absent", "proposed", "declared", "verified"] as const;
export type SlotState = typeof STATUSES[number];
export const EVENTS = ["propose", "declare", "prove", "confirm", "proof-fails", "clear"] as const;
export type SlotEvent = typeof EVENTS[number];

/** The four structural proofs. A person's confirmation is the fifth method, and it is an act, not a proof. */
export const PROOFS = ["record-type", "producer", "covered", "part-of"] as const;
export type Proof = typeof PROOFS[number];
export type Method = Proof | "person";

export interface ProposePayload { readonly source: string; readonly p: number | null }
export interface ProvePayload { readonly method: Proof; readonly level: number }
type Empty = Record<string, never>;
export type SlotEvents = { propose: ProposePayload; declare: Empty; prove: ProvePayload; confirm: Empty; "proof-fails": Empty; clear: Empty };

/** Where a proposal came from, and how a verified value was verified. Both null on a hole. */
export interface SlotData { readonly source: string | null; readonly method: Method | null }

const asIs = <P,>(): ((_raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const spec = <P,>(by: EventSpec<P>["by"], agent: "hold" | "refuse", refuse_rule: EventSpec<P>["refuse_rule"], why: string, cls: EventSpec<P>["class"] = "act"): EventSpec<P> =>
  ({ class: cls, by, agent, refuse_rule, why, parse: asIs<P>() });

export const elementSlot: NodeKind<SlotState, SlotData, SlotEvents> = {
  id: KIND,
  source: "events",
  states: {
    absent: { stage: "absent" },
    proposed: { stage: "proposed" },
    declared: { stage: "open" },
    verified: { stage: "done" },
  },
  initial: { s: "absent", data: { source: null, method: null } },
  events: {
    propose: spec({ who: "system", id: "naive:judge" }, "refuse", "wrong-party", "only the judge proposes a value for a slot with its source; a proposal is never a choice (EE-302, B1)"),
    declare: spec({ who: "person" }, "hold", null, "only a person declares a slot's value: the pull request's author makes the choice and answers for it, so an agent's is held for a person (EE-302)"),
    prove: spec({ who: "system", id: "naive:evidence" }, "refuse", "wrong-party", "only the evidence reader observes that a structural proof holds over a declared value", "observation"),
    confirm: spec({ who: "person" }, "refuse", "person-originates", "only a person confirms a declared value: the level 1 contract is verified only this way (B1)"),
    "proof-fails": spec({ who: "system", id: "naive:evidence" }, "refuse", "wrong-party", "only the evidence reader observes that a structural proof stopped holding", "observation"),
    clear: spec({ who: "person" }, "hold", null, "only a person opens a slot again, so an agent's is held for a person"),
  },
  moves: [
    { from: ["absent", "proposed"], on: "propose", to: "proposed", when: ["sourced"] },
    { from: ["absent", "proposed", "declared", "verified"], on: "declare", to: "declared" },
    { from: ["declared", "verified"], on: "prove", to: "verified", when: ["structural", "below-contract"] },
    { from: ["declared", "verified"], on: "confirm", to: "verified" },
    { from: "verified", on: "proof-fails", to: "declared", when: ["proved"] },
    { from: ["proposed", "declared", "verified"], on: "clear", to: "absent" },
    { from: "absent", on: "clear", to: "same" },
  ],
  guards: {
    sourced: ({ payload }) => {
      const s = (payload as Partial<ProposePayload> | null)?.source;
      return typeof s === "string" && s.trim() !== "" ? null : "a proposal names where it came from, so no value rests on nothing";
    },
    structural: ({ payload }) => {
      const m = (payload as Partial<ProvePayload> | null)?.method;
      return (PROOFS as readonly unknown[]).includes(m) ? null : `a proof is one of ${PROOFS.join(", ")}; a person confirms instead`;
    },
    "below-contract": ({ payload }) => {
      const level = (payload as Partial<ProvePayload> | null)?.level;
      if (!Number.isInteger(level)) return "a proof names the element's level, because a level 1 slot is verified only by a person";
      return level === 1 ? "the level 1 contract is authored, so a person confirms its slots and no proof verifies them (B1)" : null;
    },
    proved: ({ state }) => (state.data.method === "person" ? "a person confirmed this value, so a proof that stops holding does not take it back" : null),
  },
  /** A slot is a part of its element, which its own key names. */
  produces: producer(["contains"], ({ id }) => [{ kind: "contains", dependent: nodeId(ELEMENT, elementOf(id)), at: "id" as FieldPath }]),
  reduce: (data, event, to): SlotData => {
    if (to === "absent") return { source: null, method: null };
    switch (event.kind) {
      case "propose": return { source: event.payload.source, method: null };
      case "declare": return { source: null, method: null };
      case "prove": return { ...data, method: event.payload.method };
      case "confirm": return { ...data, method: "person" };
      case "proof-fails": return { ...data, method: null };
      default: return data;
    }
  },
};

const described: RegisteredKind = describe(elementSlot);
export const REGISTERED: readonly RegisteredKind[] = [described];

/** The node of one slot of one element: `element-slot/<element id>/<slot>`. */
export const slotNode = (element: string, slot: string): NodeId => nodeId(KIND, `${element}/${slot}`);

/** Who fires an event, as the slot kind's callers name them. */
export type By = "person" | "agent" | "evidence" | "judge";

export const actorOf = (by: By): Actor =>
  by === "person" ? { kind: "person", id: "a person", verified: true }
  : by === "agent" ? { kind: "agent", id: "an agent", session: null }
  : by === "judge" ? { kind: "system", id: "naive:judge" }
  : { kind: "system", id: "naive:evidence" };

const ctxOf = (actor: Actor): StepCtx => ({ actor, at: NO_CLOCK, depends: () => [], override: null, party: () => false, admitted: false });

export interface SlotTransitionResult {
  readonly to: { readonly s: SlotState; readonly data: SlotData };
  readonly held: boolean;
  readonly refused: { readonly rule: string; readonly why: string } | null;
}

/** One step of the table from a state for any graph Actor, total. */
export function transitionActor(
  from: { readonly s: SlotState; readonly data: SlotData },
  event: SlotEvent,
  actor: Actor,
  payload: unknown = {},
): SlotTransitionResult {
  const out = described.stepRaw({ s: from.s, data: from.data, causes: [] }, event, payload, ctxOf(actor));
  const to = { s: out.to.s as SlotState, data: out.to.data as SlotData };
  if (out.moved) return { to, held: false, refused: null };
  if (out.held) return { to, held: true, refused: null };
  const r = out.refused ?? { rule: "authority", why: elementSlot.events[event].why };
  return { to, held: false, refused: { rule: r.rule, why: r.why } };
}

/** One step of the table from a state, total: a move it lacks, a failed guard or a held act leaves the state with the reason. */
export function transition(
  from: { readonly s: SlotState; readonly data: SlotData },
  event: SlotEvent,
  by: By,
  payload: unknown = {},
): SlotTransitionResult {
  return transitionActor(from, event, actorOf(by), payload);
}

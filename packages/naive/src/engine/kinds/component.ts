// A document component as a node kind: a named passage that binds record fields, produced by one activity and
// referenced by any number of documents. It is the layer that was missing between a document and a record (Torian,
// 2026-12-26): a record is a fact the business asserts, a component is a passage of a document, and nothing before
// this said which fields fill which passage or what happens when they are empty.
//
//   transition("empty", "fill", "agent")        // { to: "waiting", held: false, refused: null }
//   transition("waiting", "approve", "agent")   // held, unless the business's limit lets Naive approve this one
//   componentNode("1.1.1.1", "competitors")     // the node id: component/1.1.1.1#competitors
//
// A component holds no fact of its own. The fact is written once as a record, and every component that shows it
// binds to it, so the same passage is not rewritten per document: one component goes stale and every document
// pointing at it is stale in the same moment.
//
// Six states, after the TLC-checked model in docs/master/B9-documents-and-snapshots/models/component/. A filled
// component is `empty` until a record it binds has a value, `waiting` once a run or a person has filled it from the
// records as they stand, `held` once whoever the limit names has approved it, and `stale` once a record it binds was
// written again. A computed component starts `derived` and reaches `held` with no approval at all, because nobody
// approves arithmetic, and a computed component is either live, recomputed whenever a record it reads is written, or
// PINNED, its figures stored as of the moment it was computed, which is what a quarterly report is: the quarter's
// numbers do not move when a later record is written. A component whose contents no record of ours can hold is `void`: nothing fills it, which is
// what 325 of Strategy's 420 content items are today (packages/naive/src/checks/check-document-contents.ts).
//
// The four invariants the model checks are the four this table keeps. Nothing is held that nobody approved, nothing
// is held that no record stands behind (the `has-a-record` guard on `fill`), Naive approves only where the business
// let it (`within-its-limit` on `approve`), and nothing stands on a value that has moved under it (the move to
// `stale` on `bound-record-changed`, from `waiting` and from `held` alike).
//
// Who may do what. Anyone fills a component, because a run drafting a passage from records is the ordinary path.
// Approving it is the business's own rule rather than ours: a person may always approve, and Naive may where the
// limit says so, with the approval recording which of the two gave it. Computing a derived component is the code's
// and no actor approves it.
//
// Not built. Nothing stores a per-component limit yet, so `within-its-limit` reads the limit the caller hands in and
// the door admits no component write through this kind. `void` has no event out of it: a component whose binding
// changes is a change of its definition, which is a pull request and not a move of this machine. A component's text
// is derived from the fields it binds and is not stored here; a person typing into one in edit mode is a record
// write through the door, which is the records' own path.

import type {
  Actor, EdgeKind, Effective, EventSpec, FieldPath, Instant, KindId, NodeId, NodeKind, NodeState, Parsed,
  Produced, RegisteredKind, Sha, StepCtx,
} from "../../../../kernel/src/machine/machine.ts";
import { describe, nodeId, producer } from "../../../../kernel/src/machine/machine.ts";

const id = (s: string): KindId => s as KindId;
const KIND = id("component");
/** The node of a record a component binds, as platform/graph/timeline.ts names one. */
const recordNode = (path: string): NodeId => nodeId(id("record"), path);
const BINDS = "naive:binds" satisfies EdgeKind;
const NO_CLOCK = "" as Instant;

/** The six states of one component. */
export const STATES = ["void", "empty", "derived", "waiting", "held", "stale"] as const;
export type ComponentState = typeof STATES[number];
/** The four events. */
export const EVENTS = ["fill", "approve", "compute", "bound-record-changed"] as const;
export type ComponentEvent = typeof EVENTS[number];

/** One record a component was built from, and the hash it had then. */
export interface BuiltFrom { readonly record: string; readonly sha256?: string }
/** What a component's own events leave behind. */
export interface ComponentData {
  /** Who approved what is held: a person's id, "naive" where a limit allowed it, "code" for a computed one. */
  readonly approved_by: string | null;
  /** The records it was built from, and the hash each had then. */
  readonly built_from: readonly BuiltFrom[];
  /** The bound records whose bytes have moved since, in the order they were read. */
  readonly changed: readonly string[];
  /**
   * True for a computed component whose figures are STORED as of the moment it was computed: a quarterly report's
   * numbers are what was true that quarter, so a later write to a record it read does not make it stale.
   */
  readonly pinned: boolean;
}
export type ComponentEvents = {
  fill: { readonly built_from: readonly BuiltFrom[] };
  approve: { readonly by: string; /** True when the business's limit lets Naive approve this component. */ readonly within_limit?: boolean };
  compute: { readonly built_from: readonly BuiltFrom[]; /** True to store the figures as of now, as a quarterly report does. */ readonly pin?: boolean };
  "bound-record-changed": { readonly record: string };
};

const asIs = <P,>(): ((_raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const act = <P,>(spec: Omit<EventSpec<P>, "class" | "parse">): EventSpec<P> => ({ class: "act", parse: asIs<P>(), ...spec });

const bound = (from: readonly BuiltFrom[]): readonly Produced<typeof BINDS>[] => from.flatMap((b) =>
  (typeof b.sha256 === "string"
    ? [{ kind: BINDS, on: recordNode(b.record), pin: b.sha256 as Sha, at: "built_from" as FieldPath } as const]
    : []));

/** The sentence an agent hears when it approves a component the business has not let it approve. */
export const APPROVAL_IS_THE_BUSINESS_S = "a passage stands on somebody's word: a person approves it, or Naive does where the business's limit says it may, and the approval says which";

/** The node of one component: `component/<activity>#<component>`. */
export const componentNode = (activity: string, component: string): NodeId => nodeId(KIND, activity, component);

export const component: NodeKind<ComponentState, ComponentData, ComponentEvents> = {
  id: KIND,
  source: "events",
  states: {
    void: { stage: "absent" },
    empty: { stage: "absent" },
    derived: { stage: "absent" },
    waiting: { stage: "proposed" },
    held: { stage: "done" },
    stale: { stage: "open" },
  },
  initial: { s: "empty", data: { approved_by: null, built_from: [], changed: [], pinned: false } },
  events: {
    fill: act({ by: { who: "anyone" }, agent: "refuse", refuse_rule: null, why: "anyone fills a passage from the records as they stand; standing on it is a separate act" }),
    // Anyone may offer an approval, and the `within-its-limit` guard decides. An agent outside the limit is refused
    // with that sentence and the component stays waiting, which is where a person finds it; turning that refusal into
    // a line in somebody's queue is the door's, not the machine's.
    approve: act({ by: { who: "anyone" }, agent: "refuse", refuse_rule: null, why: APPROVAL_IS_THE_BUSINESS_S }),
    compute: act({ by: { who: "anyone" }, agent: "refuse", refuse_rule: null, why: "a computed passage is the code's: it is read from what it reads and nobody approves arithmetic" }),
    "bound-record-changed": { class: "reaction", by: { who: "system", id: "projector" }, agent: "refuse", refuse_rule: "wrong-party", why: "a record the passage binds was written again, so the passage and every document showing it are stale", parse: asIs() },
  },
  moves: [
    { from: ["empty", "stale"], on: "fill", to: "waiting", when: ["has-a-record"] },
    { from: "waiting", on: "approve", to: "held", when: ["within-its-limit"] },
    { from: ["derived", "stale"], on: "compute", to: "held", when: ["has-a-record"] },
    { from: ["waiting", "held"], on: "bound-record-changed", to: "stale", when: ["not-pinned"] },
  ],
  guards: {
    // Nothing is held that no record stands behind: a passage filled from nothing would read as a fact of the
    // business while resting on no record anybody wrote.
    "has-a-record": ({ payload }) => {
      const from = (payload as { built_from?: readonly BuiltFrom[] } | null)?.built_from ?? [];
      return from.length ? null : "no record it binds has a value yet, so there is nothing to fill it from";
    },
    // Naive approves only where the business let it. A person's approval always passes this guard; an agent's
    // passes only when the caller says the limit allows it, and the machine holds it for a person otherwise.
    // A pinned computation says what was true when it was computed, so a later write leaves it standing. A live one
    // goes stale, because it claims to say what is true now.
    "not-pinned": ({ state }) => (state.data.pinned ? "its figures were stored as of the moment it was computed, so a later write leaves them standing" : null),
    "within-its-limit": ({ actor, payload }) => {
      if (actor.kind === "person") return null;
      const within = (payload as { within_limit?: boolean } | null)?.within_limit === true;
      return within ? null : APPROVAL_IS_THE_BUSINESS_S;
    },
  },
  /** A component prints the records it was built from, each at the hash it had then. */
  produces: producer([BINDS], ({ data }) => bound(data.built_from)),
  reduce: (data, event): ComponentData => {
    switch (event.kind) {
      case "fill": return { approved_by: null, built_from: event.payload.built_from, changed: [], pinned: false };
      case "compute": return { approved_by: "code", built_from: event.payload.built_from, changed: [], pinned: event.payload.pin === true };
      case "approve": return { ...data, approved_by: event.payload.by };
      case "bound-record-changed": return { ...data, approved_by: null, changed: [...data.changed, event.payload.record] };
      default: return data;
    }
  },
};

/** The kind described: its table, its sha and its raw step. */
const described: RegisteredKind = describe(component);
/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [described];

const PERSON: Actor = { kind: "person", id: "a person", verified: true };
const AGENT: Actor = { kind: "agent", id: "an agent", session: null };
const PROJECTOR: Actor = { kind: "system", id: "projector" };
const noDepends = (_edge: EdgeKind): readonly Effective[] => [];
const ctxOf = (actor: Actor): StepCtx =>
  ({ actor, at: NO_CLOCK, depends: noDepends, override: null, party: () => false, admitted: false });

/**
 * One step of the machine, as a caller asks it: total, and an event the state has no row for, or one the business's
 * limit does not allow, leaves the state as it was with the reason.
 */
export function transition(
  from: ComponentState,
  event: ComponentEvent,
  by: "person" | "agent",
  payload: Partial<ComponentEvents["fill"] & ComponentEvents["approve"]> = {},
): { to: ComponentState; held: boolean; refused: { rule: string; why: string } | null } {
  const actor = component.events[event].class === "reaction" ? PROJECTOR : by === "person" ? PERSON : AGENT;
  const state: NodeState<ComponentState, ComponentData> = { s: from, data: component.initial.data, causes: [] };
  const out = described.stepRaw(state, event, payload, ctxOf(actor));
  if (out.moved) return { to: out.to.s as ComponentState, held: false, refused: null };
  if (out.held) return { to: from, held: true, refused: null };
  return { to: from, held: false, refused: { rule: out.refused?.rule ?? "no-row", why: out.refused?.why ?? component.events[event].why } };
}

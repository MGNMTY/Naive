// A document component as a node kind: a named passage that binds record fields, produced by one activity and
// referenced by any number of documents. It is the layer that was missing between a document and a record (Torian,
// 2026-12-26): a record is a fact the business asserts, a component is a passage of a document, and nothing before
// this said which fields fill which passage or what happens when they are empty.
//
//   transition("empty", "fill", "naive", { built_from })    // { to: "waiting", held: false, refused: null }
//   transition("waiting", "approve", "agent", { saw })      // held: an agent's yes is a draft for a person
//   componentNode("1.1.1.1", "competitors")                 // the node id: component/1.1.1.1#competitors
//
// A component holds no fact of its own. The fact is written once as a record, and every component that shows it
// binds to it, so the same passage is not rewritten per document: one component goes stale and every document
// pointing at it is stale in the same moment.
//
// Six states, after the TLC-checked models in docs/master/B9-documents-and-snapshots/models/component/. A filled
// component is `empty` until a record it binds has a value, `waiting` once it was made from the records as they
// stand, `held` once it is approved, and `stale` once a record it binds was written again. A computed component
// starts `derived` and reaches `held` with no approval at all, because nobody approves arithmetic. Its definition says
// whether its figures are live, recomputed whenever a record it reads is written, or STORED as of the moment they were
// computed, which is what a quarterly report is: the quarter's numbers do not move when a later record is written. A
// component whose contents no record of ours can hold is `void`: nothing fills it, which is what 325 of Strategy's 420
// content items are today (packages/naive/src/checks/check-document-contents.ts).
//
// Who may do what (EE-622). Naive's own code makes a passage from the records and computes a figure, and nobody types
// either: whoever wants other words or another number writes the record. A person approves the version they read, and
// the yes names it, so a yes to a version that was made again since is refused. Naive approves alone by an event of its
// own, and only where a limit the business set covers the passage, the law does not leave the passage to a person and
// no person took that same version back. An agent's yes is held as a draft for a person. No event carries a name or
// says that a limit covers it: the door knows who acts, and the timeline's line holds them.
//
// Not built. The door admits no component write through this kind, so no approval is stored. Whether the one limit there
// is covers a passage is ../passage-limit.ts, which gives `within-its-limit` its `naive:cites` edge. Nothing sets a
// passage's definition, `made` and `only_a_person`, from its document. `void` has no event out of it: a component whose
// binding changes is a change of its definition, which is a pull request and not a move of this machine.

import type {
  Actor, EdgeKind, Effective, EventSpec, FieldPath, Instant, KindId, NodeId, NodeKind, NodeState, Parsed,
  Produced, RegisteredKind, Sha, StepCtx,
} from "../../../../statechart/src/machine.ts";
import { describe, nodeId, parseNodeId, producer } from "../../../../statechart/src/machine.ts";

const id = (s: string): KindId => s as KindId;
const KIND = id("component");
/** The node of a record a component binds, as platform/graph/timeline.ts names one. */
const recordNode = (path: string): NodeId => nodeId(id("record"), path);
const BINDS = "naive:binds" satisfies EdgeKind;
const NO_CLOCK = "" as Instant;

/** The six states of one component. */
export const STATES = ["void", "empty", "derived", "waiting", "held", "stale"] as const;
export type ComponentState = typeof STATES[number];
/** The six events. */
export const EVENTS = ["fill", "approve", "approve-within-limit", "take-back", "compute", "bound-record-changed"] as const;
export type ComponentEvent = typeof EVENTS[number];

/** One record a component was built from, and the hash it had then. */
export interface BuiltFrom { readonly record: string; readonly sha256: string }
/** A yes, or the code's own standing for arithmetic. A person's name is on the timeline's line, never in the event. */
export interface Approval {
  readonly by: "person" | "naive" | "code";
  /** The version it is for: each record the passage showed, at the hash it had. */
  readonly version: readonly BuiltFrom[];
}
export interface ComponentData {
  /** From the passage's definition: approved words, live figures, or figures stored as of the moment they were computed. */
  readonly made: "filled" | "computed" | "stored";
  /** From the passage's definition: the law leaves its approval to a person, so no limit covers it. */
  readonly only_a_person: boolean;
  readonly approval: Approval | null;
  /** The records it was built from, and the hash each had then. */
  readonly built_from: readonly BuiltFrom[];
  /** The version a person last took a yes back from. Naive never approves that one again. */
  readonly taken_back: readonly BuiltFrom[] | null;
  /** The bound records whose bytes have moved since, in the order they were read. */
  readonly changed: readonly string[];
}
type Nothing = Record<string, never>;
export type ComponentEvents = {
  fill: { readonly built_from: readonly BuiltFrom[] };
  approve: { /** The version the person was shown. */ readonly saw: readonly BuiltFrom[] };
  "approve-within-limit": Nothing;
  "take-back": Nothing;
  compute: { readonly built_from: readonly BuiltFrom[] };
  "bound-record-changed": { readonly record: string };
};

const asIs = <P,>(): ((_raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const act = <P,>(spec: Omit<EventSpec<P>, "class" | "parse">): EventSpec<P> => ({ class: "act", parse: asIs<P>(), ...spec });

const bound = (from: readonly BuiltFrom[]): readonly Produced<typeof BINDS>[] =>
  from.map((b) => ({ kind: BINDS, on: recordNode(b.record), pin: b.sha256 as Sha, at: "built_from" as FieldPath }));

/** The records a payload names, or none unless each has a path and a hash. The payload is untrusted. */
const recordsIn = (payload: unknown, field: "built_from" | "saw"): readonly BuiltFrom[] => {
  const from = (payload as Partial<Record<typeof field, unknown>> | null)?.[field];
  const whole = Array.isArray(from) && from.every((b: Partial<BuiltFrom> | null) => typeof b?.record === "string" && !!b.sha256);
  return whole ? (from as readonly BuiltFrom[]) : [];
};

/** Whether two versions of a passage are one: the same records at the same hashes, in any order. */
const sameVersion = (a: readonly BuiltFrom[], b: readonly BuiltFrom[]): boolean => {
  const key = (v: readonly BuiltFrom[]) => v.map((x) => `${x.record}@${x.sha256}`).sort().join("\n");
  return key(a) === key(b);
};

/** The sentence Naive hears when no limit covers a passage. */
export const APPROVAL_IS_THE_BUSINESS_S = "a passage stands on somebody's word: a person approves it, or Naive does where a limit the business set covers it, and no such limit is in force here";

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
  initial: { s: "empty", data: { made: "filled", only_a_person: false, approval: null, built_from: [], taken_back: null, changed: [] } },
  events: {
    fill: act({ by: { who: "system", id: "projector" }, agent: "refuse", refuse_rule: "wrong-party", why: "code makes a passage from the records as they stand: whoever wants other words writes the record" }),
    approve: act({ by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person approves the version they read, and an agent's yes is kept as a draft for them" }),
    "approve-within-limit": act({ by: { who: "system", id: "door" }, agent: "refuse", refuse_rule: "wrong-party", why: "only Naive's own door approves within a limit the business set: an agent cannot use that limit itself" }),
    "take-back": act({ by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "a person takes a yes back, theirs or Naive's" }),
    compute: act({ by: { who: "system", id: "projector" }, agent: "refuse", refuse_rule: "wrong-party", why: "code works a figure out from the records, and nobody approves arithmetic: whoever wants another number writes the record" }),
    "bound-record-changed": { class: "reaction", by: { who: "system", id: "projector" }, agent: "refuse", refuse_rule: "wrong-party", why: "a record the passage binds was written again, so the passage and every document showing it are stale", parse: asIs() },
  },
  moves: [
    { from: ["empty", "stale"], on: "fill", to: "waiting", when: ["has-a-record", "is-filled"] },
    { from: "waiting", on: "approve", to: "held", when: ["the-version-read"] },
    { from: "waiting", on: "approve-within-limit", to: "held", when: ["within-its-limit", "not-left-to-a-person", "not-taken-back"] },
    { from: "held", on: "take-back", to: "waiting", when: ["is-filled"] },
    { from: ["derived", "stale"], on: "compute", to: "held", when: ["has-a-record", "is-computed"] },
    { from: "waiting", on: "bound-record-changed", to: "stale" },
    { from: "held", on: "bound-record-changed", to: "stale", when: ["not-stored"] },
  ],
  guards: {
    // A passage filled from nothing would read as a fact of the business while resting on no record anybody wrote,
    // and a record with no hash cannot be told from the one that replaced it.
    "has-a-record": ({ payload }) => (recordsIn(payload, "built_from").length ? null : "no record it binds has a value yet, so there is nothing to fill it from"),
    "is-filled": ({ state }) => (state.data.made === "filled" ? null : "a computed passage is worked out by code, so nobody fills it and there is no yes to take back"),
    "is-computed": ({ state }) => (state.data.made === "filled" ? "a filled passage waits for a yes, so it is not computed" : null),
    "the-version-read": ({ state, payload }) =>
      (sameVersion(recordsIn(payload, "saw"), state.data.built_from) ? null : "it was made again since you read it: read it as it stands now"),
    // The limit is read from the graph and never from the message.
    "within-its-limit": ({ depends }) =>
      (depends("naive:cites").some((d) => parseNodeId(d.id)?.kind === "limit" && d.stage === "done") ? null : APPROVAL_IS_THE_BUSINESS_S),
    "not-left-to-a-person": ({ state }) => (state.data.only_a_person ? "the law leaves this passage to a person, so no limit covers it" : null),
    "not-taken-back": ({ state }) =>
      (state.data.taken_back !== null && sameVersion(state.data.taken_back, state.data.built_from) ? "a person took the yes to this version back, so a person approves it" : null),
    // Stored figures say what was true when they were computed. Live ones claim to say what is true now.
    "not-stored": ({ state }) => (state.data.made === "stored" ? "its figures were stored as of the moment it was computed, so a later write leaves them standing" : null),
  },
  /** A component prints the records it was built from, each at the hash it had then. */
  produces: producer([BINDS], ({ data }) => bound(data.built_from)),
  reduce: (data, event): ComponentData => {
    switch (event.kind) {
      case "fill": return { ...data, approval: null, built_from: event.payload.built_from, changed: [] };
      case "compute": return { ...data, approval: { by: "code", version: event.payload.built_from }, built_from: event.payload.built_from, changed: [] };
      case "approve": return { ...data, approval: { by: "person", version: event.payload.saw } };
      case "approve-within-limit": return { ...data, approval: { by: "naive", version: data.built_from } };
      case "take-back": return { ...data, approval: null, taken_back: data.built_from };
      case "bound-record-changed": return { ...data, approval: null, changed: [...data.changed, event.payload.record] };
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
/** Naive's own code, as the event names it: the projector or the door. */
const naiveFor = (event: ComponentEvent): Actor => {
  const { by } = component.events[event];
  return { kind: "system", id: by.who === "system" ? by.id : "door" };
};
const noDepends = (_edge: EdgeKind): readonly Effective[] => [];
const ctxOf = (actor: Actor): StepCtx =>
  ({ actor, at: NO_CLOCK, depends: noDepends, override: null, party: () => false, admitted: false });

/**
 * One step of the machine, as a caller asks it: total, and an event the state has no row for, or one this actor may
 * not fire, leaves the state as it was with the reason. `data` is what the passage already holds. It cites no limit.
 */
export function transition(
  from: ComponentState,
  event: ComponentEvent,
  by: "person" | "agent" | "naive",
  payload: Partial<ComponentEvents["fill"] & ComponentEvents["approve"] & ComponentEvents["bound-record-changed"]> = {},
  data: Partial<ComponentData> = {},
): { to: ComponentState; held: boolean; refused: { rule: string; why: string } | null } {
  const actor = by === "person" ? PERSON : by === "agent" ? AGENT : naiveFor(event);
  const state: NodeState<ComponentState, ComponentData> = { s: from, data: { ...component.initial.data, ...data }, causes: [] };
  const out = described.stepRaw(state, event, payload, ctxOf(actor));
  if (out.moved) return { to: out.to.s as ComponentState, held: false, refused: null };
  if (out.held) return { to: from, held: true, refused: null };
  return { to: from, held: false, refused: { rule: out.refused?.rule ?? "no-row", why: out.refused?.why ?? component.events[event].why } };
}

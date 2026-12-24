/**
 * The kernel's `relation` kind (EE-501): an edge no node's state implies, kept as a node with its own history.
 *
 *   absent -> proposed -> active -> retracted
 *
 * Anyone proposes one, so a model may. A person asserts it, and an agent's assert waits for a person's accept. An
 * outside system's connector reports its own with `observe`, and only what a connector reported can it end. The two
 * ends and the word never change: another edge is another relation. A person amends when it held.
 */
import { Schema } from "effect";
import { guard, none } from "../machine/kind-aspects.ts";
import type { Audience, EdgeKind, EventSpec, FieldPath, Instant, KindId, NodeId, NodeKind, Parsed, Window } from "../machine/machine.ts";
import { parseNodeId } from "../machine/machine.ts";

export const RELATION = "relation" as KindId;
export type RelationState = "absent" | "proposed" | "active" | "retracted";
/** The edge a relation asserts: `dependent` depends on `on`. */
export interface Related { readonly edge: EdgeKind; readonly dependent: NodeId; readonly on: NodeId; readonly valid: Window }
export interface RelationData { readonly related: Related | null; readonly observed: boolean }
export type RelationEvents = {
  propose: Related;
  observe: Related;
  assert: Record<string, never>;
  amend: { readonly valid: Window };
  reject: { readonly why: string };
  retract: { readonly why: string };
  lose: { readonly why: string };
};

const WindowOf = Schema.NullOr(Schema.Struct({ from: Schema.String, to: Schema.NullOr(Schema.String) }));
const RelatedOf = Schema.Struct({ edge: Schema.String, dependent: Schema.String, on: Schema.String, valid: WindowOf });
const Why = Schema.Struct({ why: Schema.NonEmptyString });

const windowProblem = (w: { readonly from: string; readonly to: string | null } | null): string | null =>
  w !== null && w.to !== null && w.to <= w.from ? "an edge ends after it begins" : null;
const reads = <P,>(is: (raw: unknown) => boolean, what: string, problem: (raw: P) => string | null = () => null) => (raw: unknown): Parsed<P> => {
  if (!is(raw)) return { ok: false, why: `a relation's ${what}` };
  const why = problem(raw as P);
  return why === null ? { ok: true, value: raw as P } : { ok: false, why };
};
const related = reads<Related>(Schema.is(RelatedOf), "edge names its word, both nodes and when it holds", (r) =>
  parseNodeId(r.dependent) === null || parseNodeId(r.on) === null ? "both ends of a relation are node ids"
    : r.dependent === r.on ? "a node does not depend on itself" : windowProblem(r.valid));
const why = reads<{ readonly why: string }>(Schema.is(Why), "end says why");
const person = <P,>(rule: string, parse: EventSpec<P>["parse"]): EventSpec<P> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: rule, parse });
const connector = <P,>(rule: string, parse: EventSpec<P>["parse"]): EventSpec<P> => ({ class: "observation", by: { who: "system", id: "sync" }, agent: "refuse", refuse_rule: "wrong-party", why: rule, parse });

const ENDS: Audience = { who: "readers", of: ["related.dependent" as FieldPath, "related.on" as FieldPath] };

export const relation: NodeKind<RelationState, RelationData, RelationEvents> = {
  id: RELATION,
  source: "events",
  effects: none("no-outside-world"),
  // It names both its ends, so whoever may not read one of them does not read it.
  visibility: { node: ENDS, history: ENDS },
  // An edge is part of what its dependent rests on, and so are the reasons given for it.
  about: { node: "related.dependent" as FieldPath },
  states: { absent: { stage: "absent" }, proposed: { stage: "proposed" }, active: { stage: "done" }, retracted: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: { related: null, observed: false } },
  events: {
    propose: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone proposes a relation", parse: related },
    observe: connector("only the connector to an outside system reports a relation it read there", related),
    assert: person("a person says the relation is so", (raw) => ({ ok: true, value: raw as Record<string, never> })),
    amend: person("a person says when the relation held", reads(Schema.is(Schema.Struct({ valid: WindowOf })), "amend carries when it holds", (p: { readonly valid: Window }) => windowProblem(p.valid))),
    reject: person("a person turns a proposed relation down", why),
    retract: person("a person takes a relation back", why),
    lose: connector("the outside system no longer has the relation", why),
  },
  moves: [
    { from: "absent", on: "propose", to: "proposed" },
    { from: "absent", on: "observe", to: "active" },
    { from: "proposed", on: "assert", to: "active" },
    { from: "proposed", on: "reject", to: "retracted" },
    { from: "active", on: "amend", to: "same" },
    { from: "active", on: "retract", to: "retracted" },
    { from: "active", on: "lose", to: "retracted", when: ["observed"] },
  ],
  guards: { observed: guard({}, ({ state }) => (state.data.observed ? null : "a person asserted this relation, so only a person takes it back")) },
  reduce: (data, event): RelationData => {
    switch (event.kind) {
      case "propose": return { related: event.payload, observed: false };
      case "observe": return { related: event.payload, observed: true };
      case "amend": return { ...data, related: data.related && { ...data.related, valid: event.payload.valid } };
      default: return data;
    }
  },
};

/** The edge a relation node puts in the graph: only while it is active. */
export const relatedBy = (own: { readonly s: string; readonly data: unknown }): Related | null =>
  own.s === "active" ? (own.data as RelationData).related : null;

// A program's run as a node: what the kernel knows of work outside it. Only the runner reports on it, and only a
// person approves or cancels it. Models: side-effect, cancel.

import { Schema } from "effect";
import { guard, none } from "../machine/kind-aspects.ts";
import { producer, type Audience, type EventSpec, type FieldPath, type NodeId, type NodeKind, type Parsed } from "../machine/machine.ts";
import { RUN, RunKey } from "./run-key.ts";

export type RunState = "absent" | "pending" | "held" | "running" | "cancelling" | "unknown" | "reconciling" | "done" | "failed" | "settled" | "cancelled";
export interface RunData {
  readonly key: RunKey | null;
  /** Whether a person must approve it before it starts, and whether one has. */
  readonly needs_person: boolean;
  readonly approved: boolean;
  /** A person asked to stop it, which it does at its next step, also when its answer was lost at the time. */
  readonly cancel: boolean;
  readonly why: string | null;
  /** How many times it has waited for a person. */
  readonly asked: number;
  /** Which try this is, from 1. */
  readonly attempt: number;
  /** Another model has decided this message and refused it, so the same message again gets the same answer. */
  readonly final: boolean;
  /** The finished steps of a run that failed or was cancelled, which nothing can undo. A later try never calls them again. */
  readonly stays: readonly string[];
}
const Owed = Schema.Struct({ key: RunKey, needs_person: Schema.Boolean, approved: Schema.Boolean });
const Why = Schema.Struct({ why: Schema.String });
const Stays = Schema.Struct({ stays: Schema.Array(Schema.String) });
const Fails = Schema.Struct({ why: Schema.String, stays: Schema.Array(Schema.String), final: Schema.optionalKey(Schema.Literal(true)) });
const Nothing = Schema.Struct({});
export interface RunEvents extends Record<string, unknown> {
  owe: typeof Owed.Type; hold: object; approve: object; start: object; finish: object; cancel: object;
  giveup: typeof Fails.Type; fail: typeof Fails.Type; lose: typeof Why.Type; ask: object; resume: object; retry: object; settle: object; stop: typeof Stays.Type;
}

const parse = <P>(schema: Schema.Schema<P>) => {
  const is = Schema.is(schema as Schema.Codec<P>);
  return (raw: unknown): Parsed<P> => (is(raw) ? { ok: true, value: raw } : { ok: false, why: "it is not what the runner reports" });
};
const reports = <P>(why: string, schema: Schema.Schema<P>): EventSpec<P> =>
  ({ class: "observation", by: { who: "system", id: "runner" }, agent: "refuse", refuse_rule: "wrong-party", why, parse: parse(schema) });
const decides = (why: string): EventSpec<object> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse: parse(Nothing) });

/** A run says which node it works for and why it failed, so it is read by whoever may read that node. */
const ITS_NODE: Audience = { who: "readers", of: ["key.node" as FieldPath] };
export const RunKind: NodeKind<RunState, RunData, RunEvents> = {
  id: RUN, source: "events",
  effects: none("no-outside-world"),
  about: { node: "key.node" as FieldPath }, visibility: { node: ITS_NODE, history: ITS_NODE },
  states: {
    absent: { stage: "absent" }, pending: { stage: "open" }, held: { stage: "proposed" }, running: { stage: "open" }, cancelling: { stage: "open" },
    unknown: { stage: "open" }, reconciling: { stage: "open" },
    done: { stage: "done", absorbing: true }, failed: { stage: "open" }, settled: { stage: "gone", absorbing: true }, cancelled: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: { key: null, needs_person: true, approved: false, cancel: false, why: null, asked: 0, attempt: 1, final: false, stays: [] } },
  events: {
    owe: reports("the runner found a cause on the timeline that starts a program", Owed),
    hold: reports("the runner holds a run that waits for a person", Nothing),
    start: reports("the runner starts the program", Nothing),
    finish: reports("the runner reports that the work happened", Nothing),
    fail: reports("the runner reports that the work did not happen", Fails),
    lose: reports("the runner reports that nobody knows whether a step happened", Why),
    ask: reports("the runner asks the world whether the step happened", Nothing),
    resume: reports("the world says the step happened, so the program goes on", Nothing),
    giveup: reports("the runner reports that nobody answered in time, so a person says whether to ask again", Fails),
    stop: reports("the runner reports what a cancelled program left behind", Stays),
    approve: decides("only a person approves work that cannot be undone"),
    cancel: decides("only a person cancels a run"),
    retry: decides("only a person tries failed work again, and their signature approves this try"),
    settle: decides("only a person closes a failure that nobody will try again"),
  },
  moves: [
    { from: "absent", on: "owe", to: "pending" },
    { from: "pending", on: "hold", to: "held", when: ["waits-for-a-person"] },
    { from: "reconciling", on: "giveup", to: "held" },
    { from: "held", on: "approve", to: "pending" },
    { from: "pending", on: "start", to: "running", when: ["person-first"] },
    { from: ["pending", "held"], on: "cancel", to: "cancelled" },
    { from: "running", on: "cancel", to: "cancelling" },
    { from: ["running", "cancelling"], on: "finish", to: "done" },
    { from: ["running", "cancelling"], on: "fail", to: "failed" },
    { from: ["running", "cancelling"], on: "lose", to: "unknown" },
    { from: ["cancelling", "reconciling"], on: "stop", to: "cancelled", when: ["asked-to-stop"] },
    { from: "unknown", on: "ask", to: "reconciling" },
    { from: ["unknown", "reconciling"], on: "cancel", to: "same" },
    { from: "reconciling", on: "resume", to: "cancelling", when: ["asked-to-stop"] },
    { from: "reconciling", on: "resume", to: "running", when: ["not-asked-to-stop"] },
    { from: "reconciling", on: "finish", to: "done" },
    { from: "reconciling", on: "fail", to: "failed" },
    { from: "failed", on: "retry", to: "pending", when: ["not-refused-there"] },
    { from: "failed", on: "settle", to: "settled" },
  ],
  guards: {
    "person-first": guard({}, ({ state: { data } }) => (!data.needs_person || data.approved ? null : "a person has not approved it")),
    "asked-to-stop": guard({}, ({ state: { data } }) => (data.cancel ? null : "nobody cancelled it")),
    "not-asked-to-stop": guard({}, ({ state: { data } }) => (data.cancel ? "a person cancelled it" : null)),
    "not-refused-there": guard({}, ({ state: { data } }) => (data.final ? "the other model has refused this message, and answers the same message the same way: say it again with a new event, and settle this one" : null)),
    "waits-for-a-person": guard({}, ({ state: { data } }) => (data.needs_person && !data.approved ? null : "it waits for nobody")),
  },
  // The node that started a run shows its failure until a later try of this run succeeds or a person closes it: the word raises nothing from a run that is over.
  // It also shows a message nobody answered, which is held with a reason, until a person says to send it again or drops it.
  produces: producer(["started"], ({ s, data }) => ((s === "failed" || (s === "held" && data.why !== null) || data.attempt > 1) && data.key ? [{ kind: "started", dependent: data.key.node as NodeId, at: "key.node" as FieldPath }] : [])),
  reduce: (data, e) => e.kind === "owe" ? { ...data, ...(e.payload as typeof Owed.Type) }
    : e.kind === "hold" ? { ...data, asked: data.asked + 1 }
    : e.kind === "giveup" ? { ...data, ...(e.payload as typeof Fails.Type), needs_person: true, approved: false, asked: data.asked + 1 }
    : e.kind === "approve" ? { ...data, approved: true, why: null, stays: [] }
    : e.kind === "retry" ? { ...data, attempt: data.attempt + 1, approved: true, cancel: false }
    : e.kind === "finish" ? { ...data, why: null, stays: [] }
    : e.kind === "cancel" ? { ...data, cancel: true }
    : e.kind === "fail" ? { ...data, ...(e.payload as typeof Fails.Type) }
    : e.kind === "lose" ? { ...data, ...(e.payload as typeof Why.Type) }
    : e.kind === "resume" ? { ...data, why: null }
    : e.kind === "stop" ? { ...data, ...(e.payload as typeof Stays.Type) } : data,
};

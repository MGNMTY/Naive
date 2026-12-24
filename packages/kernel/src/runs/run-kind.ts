// A program's run as a node: what the kernel knows of work outside it. Only the runner reports on it, and only a
// person approves or cancels it. Models: side-effect, cancel.

import { Schema } from "effect";
import { parseNodeId, type Audience, type CauseSeed, type EventSpec, type FieldPath, type NodeId, type NodeKind, type NodeState, type Parsed } from "../machine/machine.ts";
import { canonical } from "../ports/timeline.ts";
import { RUN, RunKey } from "./run-key.ts";

export type RunState = "absent" | "pending" | "held" | "running" | "cancelling" | "unknown" | "reconciling" | "done" | "failed" | "cancelled";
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
  /** The finished steps of a run that failed or was cancelled, which nothing can undo. */
  readonly stays: readonly string[];
}
const Owed = Schema.Struct({ key: RunKey, needs_person: Schema.Boolean, approved: Schema.Boolean });
const Why = Schema.Struct({ why: Schema.String });
const Stays = Schema.Struct({ stays: Schema.Array(Schema.String) });
const Fails = Schema.Struct({ why: Schema.String, stays: Schema.Array(Schema.String) });
const Nothing = Schema.Struct({});
export interface RunEvents extends Record<string, unknown> {
  owe: typeof Owed.Type; hold: object; approve: object; start: object; finish: object; cancel: object;
  giveup: typeof Fails.Type; fail: typeof Fails.Type; lose: typeof Why.Type; ask: object; resume: object; stop: typeof Stays.Type;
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
  visibility: { node: ITS_NODE, history: ITS_NODE },
  states: {
    absent: { stage: "absent" }, pending: { stage: "open" }, held: { stage: "proposed" }, running: { stage: "open" }, cancelling: { stage: "open" },
    unknown: { stage: "open" }, reconciling: { stage: "open" },
    done: { stage: "done", absorbing: true }, failed: { stage: "gone", absorbing: true }, cancelled: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: { key: null, needs_person: true, approved: false, cancel: false, why: null, asked: 0, stays: [] } },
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
  ],
  guards: {
    "person-first": ({ state: { data } }) => (!data.needs_person || data.approved ? null : "a person has not approved it"),
    "asked-to-stop": ({ state: { data } }) => (data.cancel ? null : "nobody cancelled it"),
    "not-asked-to-stop": ({ state: { data } }) => (data.cancel ? "a person cancelled it" : null),
    "waits-for-a-person": ({ state: { data } }) => (data.needs_person && !data.approved ? null : "it waits for nobody"),
  },
  reduce: (data, e) => e.kind === "owe" ? { ...data, ...(e.payload as typeof Owed.Type) }
    : e.kind === "hold" ? { ...data, asked: data.asked + 1 }
    : e.kind === "giveup" ? { ...data, ...(e.payload as typeof Fails.Type), needs_person: true, approved: false, asked: data.asked + 1 }
    : e.kind === "approve" ? { ...data, approved: true, why: null, stays: [] }
    : e.kind === "cancel" ? { ...data, cancel: true }
    : e.kind === "fail" ? { ...data, ...(e.payload as typeof Fails.Type) }
    : e.kind === "lose" ? { ...data, ...(e.payload as typeof Why.Type) }
    : e.kind === "resume" ? { ...data, why: null }
    : e.kind === "stop" ? { ...data, ...(e.payload as typeof Stays.Type) } : data,
};

/**
 * What its runs bring the nodes they work for. The last run of a program failed, until a later one of it on the same
 * node ends otherwise; or nobody answered its message in time, until a person says to send it again or drops it.
 */
export const broughtByRuns = (own: ReadonlyMap<NodeId, NodeState<string, unknown>>): ReadonlyMap<string, readonly CauseSeed[]> => {
  const runs = [...own].flatMap(([id, { s, data }]) => { const run = data as RunData; return parseNodeId(id)?.kind === RUN && run.key ? [{ id, s, key: run.key, why: run.why }] : []; });
  const last = new Map(runs.map((r) => [canonical([r.key.node, r.key.program]), r.id])), out = new Map<string, CauseSeed[]>();
  for (const r of runs) {
    const kind = r.s === "failed" && last.get(canonical([r.key.node, r.key.program])) === r.id ? "run-failed" : r.s === "held" && r.why !== null ? "stale" : null;
    if (kind) out.set(r.key.node, [...out.get(r.key.node) ?? [], { kind, about: r.id, weight: "impaired", roots: [r.id] }]);
  }
  return out;
};

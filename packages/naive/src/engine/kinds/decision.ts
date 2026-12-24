// The decision as a node kind (EE-058, EE-211, EE-300, EE-306). A decision record's status was moved by four
// doors that each held their own copy of the rules: approve, withdraw and reopen in packages/naive/src/engine/decisions.ts
// and the router's write path. This file is the one table they read now.
//
//   transition("open", "decide", "person")                        // { to: "decided", held: false, refused: null }
//   transition("open", "decide", "agent")                         // { to: "open", held: true, ... }: a draft for a person
//   transition("decided", "reopen", "person", { phase: "scale" })   // refused: past Validation, with no override
//   transition("decided", "reopen", "person", { phase: "scale" }, "The market moved")   // { to: "open" }
//
// Five states. A decision is `absent` before anyone proposes it, `open` while it asks its question, `deferred` when it
// is set aside, `decided` once a person approved an answer, and `withdrawn` once a person took the question off the
// table, which is absorbing: nothing reopens a withdrawn question, so a new question is a new decision.
//
// Only a person decides, revises a decided answer, withdraws or reopens. An agent's attempt at any of the four is held
// as a draft for a person to accept, never refused, which is how the router already treated an agent's write that
// settles a decision. Reopening is the one guarded move: in Discovery and Validation a person reopens as a matter of
// course, and past Validation, or for a one-way door in any phase, the guard fails and only a person's override with
// a reason passes it. The guard reads the business's phase and the one-way doors its delegation names off the graph,
// never from what the write claims. What a decision says once it is decided is a person's to change: that is the
// kernel's own rule for content a person approved (`amend` and `revise`), so the table has no row for it. A decided
// decision keeps its door and its class, or a person could reopen a one-way door by calling it another. The engine's reopen keeps its own two checks beside the table, that a one-way door is reopened
// only by a founder and that the person is on the roster.
//
// The reference model is docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/decision/Decision.tla (OnlyPersonDecides). Not built:
// `stored.intents`, so `intentsOf` below is the router's decoder, and replay of a decision from the timeline, because
// the router does not log a decision's events as events yet (`eventsOf` in record-events.ts makes them).

import { changeOf } from "../../../../kernel/src/door/content-change.ts";
import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { Actor, Effective, EventSpec, FieldPath, Instant, KindId, NodeKind, NodeState, Parsed, RegisteredKind, StepCtx } from "../../../../kernel/src/machine/machine.ts";
import { describe, nodeId } from "../../../../kernel/src/machine/machine.ts";
import type { Admission, Intent } from "../../platform/graph/admit.ts";
import { actorFromCall, admit } from "../../platform/graph/admit.ts";

/** The four statuses a decision record holds. */
export const STATUSES = ["open", "deferred", "decided", "withdrawn"] as const;
export type DecisionStatus = typeof STATUSES[number];
/** A state of the machine: a status, or absent before the decision is proposed. */
export type Phase = "absent" | DecisionStatus;
export const PHASES: readonly Phase[] = ["absent", ...STATUSES];

type Empty = Record<string, never>;
/** What a decision says: its record, without the status. */
export type DecisionData = Readonly<Record<string, unknown>>;
/** What a caller outside the graph read of the business for the guard: its phase, and the one-way doors it names. */
export interface Business { readonly phase: string | null; readonly doors?: readonly string[] }
/** The classes that are one-way doors in every business (template/governance/delegation.json). A business adds its own. */
export const ONE_WAY: readonly string[] = ["irreversible-data-change", "ownership-or-control", "legal-or-terms", "continue-or-stop", "change-direction", "contradicts-ledger", "production-ship"];
export type DecisionEvents = {
  propose: DecisionData;
  defer: DecisionData;
  resume: DecisionData;
  decide: DecisionData;
  withdraw: DecisionData;
  reopen: DecisionData;
};
export type DecisionEvent = keyof DecisionEvents;
/** A change to what a decision says, which every kind takes from the kernel. */
export type ContentEvent = "amend" | "revise";
export const EVENTS = ["propose", "defer", "resume", "decide", "withdraw", "reopen"] as const satisfies readonly DecisionEvent[];

const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const anyone = <P,>(why: string): EventSpec<P> => ({ class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why, parse: asIs<P>() });
const person = <P,>(why: string): EventSpec<P> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse: asIs<P>() });

/** The sentence a reopen that comes late hears. The engine names the phase in its own message. */
export const LATE = "work has been built on this decision, past Validation or as a one-way door: reopen it with the override and a reason";

export const decision: NodeKind<Phase, DecisionData, DecisionEvents> = {
  id: "decision" as KindId,
  source: "events",
  effects: none("no-outside-world"), visibility: none("undecided"),
  states: {
    absent: { stage: "absent" },
    open: { stage: "open" },
    deferred: { stage: "open" },
    decided: { stage: "done" },
    withdrawn: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: {} },
  events: {
    propose: anyone("anyone proposes a decision; an agent's wording waits for a person to approve it"),
    defer: anyone("anyone sets an open decision aside"),
    resume: anyone("anyone brings a deferred decision back"),
    decide: person("only a person decides a decision"),
    withdraw: person("only a person withdraws a decision"),
    reopen: { ...person<DecisionData>("only a person reopens a decided decision"), overridable: true },
  },
  moves: [
    { from: "absent", on: "propose", to: "open" },
    { from: "open", on: "defer", to: "deferred" },
    { from: "deferred", on: "resume", to: "open" },
    { from: ["open", "deferred"], on: "decide", to: "decided" },
    { from: ["open", "deferred"], on: "withdraw", to: "withdrawn" },
    { from: "decided", on: "reopen", to: "open", when: ["fluid"] },
  ],
  guards: {
    fluid: guard({ kinds: ["delegation", "phase"] }, ({ state, nodes }) => {
      const { door, class: of } = state.data as { readonly door?: unknown; readonly class?: unknown };
      const doors = [...ONE_WAY, ...nodes("delegation").flatMap((d) => (d.own.data as { readonly one_way_doors?: readonly string[] }).one_way_doors ?? [])];
      const phase = nodes("phase")[0]?.own.s;
      return (phase === "discovery" || phase === "validation") && door !== "one-way" && !(typeof of === "string" && doors.includes(of)) ? null : LATE;
    }),
  },
  reduce: (data, event) => ({ ...data, ...event.payload }),
  fields: { decided: { frozen: ["door" as FieldPath, "class" as FieldPath] } },
  stored: {
    record: "decision-record",
    read: (record: unknown): { s: Phase; data: DecisionData } | null => {
      const s = record !== null && typeof record === "object" ? (record as Record<string, unknown>)["status"] : null;
      return typeof s === "string" && (STATUSES as readonly string[]).includes(s) ? { s: s as Phase, data: {} } : null;
    },
    write: (state: NodeState<Phase, DecisionData>): Readonly<Record<string, unknown>> => ({ status: state.s }),
  },
};

/** The kind described, for the Lean generator, the door and `transition`. */
const described: RegisteredKind = describe(decision);
export const REGISTERED: readonly RegisteredKind[] = [described];
const KINDS = new Map(REGISTERED.map((k) => [k.id, k]));

const NO_CLOCK = "" as Instant;
const actorOfPrincipal = (by: "person" | "agent"): Actor =>
  (by === "person" ? { kind: "person", id: "a person", verified: true } : { kind: "agent", id: "an agent", session: null });

/** The business as the guard reads it: its phase and its delegation as nodes, for a caller that holds files. */
const nodesOf = ({ phase, doors = [] }: Business) => (kind: string): readonly Effective[] | null => {
  const one = (s: string, data: unknown): Effective => ({ id: nodeId(kind as KindId, kind), own: { s, data, causes: [] }, stage: "open", causes: [], standing: "sound", level: null, capped_by: [] });
  return kind === "phase" ? (phase === null ? [] : [one(phase, {})]) : kind === "delegation" ? [one("kept", { one_way_doors: doors })] : null;
};
/** What the kernel says of a change to what a decision says, in the state it is in. */
const contentAt = (from: Phase, actor: Pick<Actor, "kind">) => changeOf(described.table, "absent", [from], actor);
const OVER = { rule: "no-row", why: "a withdrawn decision stays withdrawn: ask the question again as a new decision" } as const;
export const REVISE = "only a person changes a decided answer, as its next version";

/**
 * One step of the machine as the engine's doors ask it. Total: a move the table lacks leaves the status as it was
 * with the reason, an agent's attempt at a person's move is held, and a late reopen passes only with an override.
 */
export function transition(from: Phase, event: DecisionEvent | ContentEvent, by: "person" | "agent", business: Business = { phase: null }, override: string | null = null, says: DecisionData = {}):
  { to: Phase; held: boolean; refused: { rule: string; why: string } | null } {
  if (event === "amend" || event === "revise") {
    const may = from === "absent" ? null : contentAt(from, actorOfPrincipal(by));
    if (may === null || may.then === "refuse" || may.event !== event) return { to: from, held: false, refused: from === "withdrawn" ? OVER : { rule: "no-row", why: event === "revise" ? REVISE : `a ${from} decision is not amended` } };
    return { to: from, held: may.then === "hold", refused: null };
  }
  const ctx: StepCtx = { actor: actorOfPrincipal(by), at: NO_CLOCK, depends: () => [], nodes: nodesOf(business), override, party: () => false, admitted: false };
  const out = described.stepRaw({ s: from, data: says, causes: [] }, event, {}, ctx);
  if (out.moved) return { to: out.to.s as Phase, held: false, refused: null };
  if (out.held) return { to: from, held: true, refused: null };
  if (from === "withdrawn") return { to: from, held: false, refused: OVER };
  return { to: from, held: false, refused: { rule: out.refused?.rule ?? "no-row", why: out.refused?.why ?? decision.events[event].why } };
}

type Rec = Record<string, unknown>;
const statusOf = (r: Rec | null): Phase => {
  const s = r?.["status"];
  return typeof s === "string" && (STATUSES as readonly string[]).includes(s) ? s as Phase : (r ? "open" : "absent");
};
const approver = (r: Rec | null): unknown => {
  const pv = r?.["provenance"];
  return r?.["approved_by"] ?? (pv !== null && typeof pv === "object" ? (pv as Rec)["approved_by"] : undefined) ?? null;
};
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The event that moves a decision between two statuses, or null when the status stays and nothing else does. */
const BETWEEN: Readonly<Record<string, DecisionEvent>> = {
  "open>deferred": "defer", "deferred>open": "resume",
  "open>decided": "decide", "deferred>decided": "decide",
  "open>withdrawn": "withdraw", "deferred>withdrawn": "withdraw",
  "decided>open": "reopen",
};

/**
 * The events one write of a decision record is, in order. A new record is proposed first, then moved to the status
 * it claims. A changed status is the one event between the two, and a pair the table has no event for is still
 * asked, as `reopen` from withdrawn say, so the machine refuses it. An unchanged status with other changes is an
 * amendment, a revision when the decision was decided, and a decision when the write names an approver it did not.
 */
export function intentsOf(before: unknown, after: unknown): { event: DecisionEvent | ContentEvent; from: Phase }[] {
  const b = before !== null && typeof before === "object" ? before as Rec : null;
  const a = after !== null && typeof after === "object" ? after as Rec : null;
  if (!a) return [];
  const out: { event: DecisionEvent | ContentEvent; from: Phase }[] = [];
  let from = statusOf(b);
  if (from === "absent") { out.push({ event: "propose", from }); from = "open"; }
  const to = statusOf(a);
  const named = approver(a) !== null && !same(approver(a), approver(b));
  if (to !== from) out.push({ event: BETWEEN[`${from}>${to}`] ?? (to === "open" ? "reopen" : to === "decided" ? "decide" : to === "withdrawn" ? "withdraw" : "defer"), from });
  else if (from === "decided" && b && !same(a, b)) out.push({ event: "revise", from });
  else if (named && (from === "open" || from === "deferred")) out.push({ event: "decide", from });
  else if (b && !same(a, b)) out.push({ event: "amend", from });
  return out;
}

/**
 * Admits one write of a decision record at the one door. `business` is what the caller read of it, for the guard of a
 * reopen; `override` is a person's reason for passing that guard. A hold is the router's draft.
 */
export function decisionAdmission(before: unknown, after: unknown, call: { readonly actor: string; readonly acting: boolean; readonly id: string | null }, business: Business, override: string | null): Admission {
  const key = (after !== null && typeof after === "object" && typeof (after as Rec)["id"] === "string" ? (after as Rec)["id"] : "decision") as string;
  const node = nodeId(decision.id, key), actor = actorFromCall(call.actor, call.acting, call.id), data = before !== null && typeof before === "object" ? before as Rec : {};
  // Each event is judged from the status the one before it reached, so a new record is proposed and then decided.
  const results = intentsOf(before, after).map(({ event, from }): Admission => {
    const intent: Intent = { node, kind: event, payload: {} };
    if (event !== "amend" && event !== "revise") {
      return admit({ intents: [intent], states: new Map([[node, { s: from, data, causes: [] }]]), nodes: nodesOf(business), actor, at: NO_CLOCK, override, unverified_counts: true }, KINDS);
    }
    const may = contentAt(from, actor);
    return may.then === "refuse" ? { then: "refuse", ...OVER, run: null } : may.then === "hold" ? { then: "hold", events: [intent], rule: "hold", why: REVISE } : { then: "pass", events: [intent] };
  });
  return results.find((r) => r.then === "refuse") ?? results.find((r) => r.then === "hold") ?? { then: "pass", events: results.flatMap((r) => (r.then === "pass" ? r.events : [])) };
}

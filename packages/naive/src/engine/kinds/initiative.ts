// An initiative as a node kind (the APQC fold, sections 2.3 and 6.4; EE-300): one strategic initiative of a business,
// `initiative/<id>`, projected into its record at foundation/initiatives/<id>.json (record type `strategic-initiative`),
// on the one machine every node kind runs (packages/naive/src/platform/graph/machine.ts).
//
//   replay(initiative, occurrences, on)                     its state on the timeline at `on`, timers fired
//   initiativeAdmission(stored, input, actor)               pass, hold or refuse, the door's decision on one write
//   projectPhase("validation", initiatives)                 the phase venture.json shows, the furthest along
//
// Five states and an absent one. An initiative is `proposed` until a person starts it, `active` while work goes on,
// `suspended` once it went quiet long enough, and `done` or `dropped`, both absorbing. The record's status words were
// proposed, active, done and dropped before this kind, and the design's one `closed` state is those two here, so no
// record changes its words and the record keeps saying whether the work was finished or given up.
//
// Suspension is two clock timers, and its guard reads the timeline, never a stored flag (the TLC-checked model
// Suspension.tla). `activity` is a reaction the projector fires for any source event or person input that names the
// initiative, and it sets `last_activity`. The `notice` timer is owed at `last_activity` + 23 days while no notice
// came after it, and it sets `notice_at`. The `suspend` timer is owed at `last_activity` + 30 days, and its guard
// `noticed` holds only when `notice_at` is at or after `last_activity`. Both instants are folded from the timeline on
// every replay, so a payment on day 25 moves `last_activity` past the first notice and the next quiet stretch owes a
// notice of its own. The bug path, SuspensionFlag.cfg, keeps a `warned` flag that activity never clears: quiet for 23
// days, a notice, a payment on day 25, quiet again, and on day 55 the initiative is suspended with no notice for that
// stretch. initiative-test.ts runs that flag version and shows it breaks NoticeBeforeSuspend while this table holds it.
//
// Only a person resumes, and an agent is refused rather than held, because opening the app or a payment arriving is
// activity and never a resume. While suspended, activity is logged and moves nothing. A resume is itself activity.
// Starting, finishing and dropping are a person's acts too, held as a draft for a person when an agent tries them.
// A write never suspends: only the clock does, so a status write from active to suspended is refused.
//
// The phase it owns. The phase stays the phase kind in phase.ts, its table unchanged, keyed per initiative as
// `phase/<initiative>` (`phaseNode`) and stored in the initiative record's `phase` field, which the phase kind's own
// `stored.read` reads. A record with no phase stands where its business stands. venture.json's phase is a projection
// of the initiatives' phases (`projectPhase`), and when two started initiatives stand in different phases the
// projection is the furthest along, with the others shown beside it (the fold's open item 2, settled as proposed).
//
// Not built: the projector firing `activity` from the sources journal and person input, and the clock writing a
// suspension into the record, so the record's status moves only by a person's write today; the notification a notice
// raises, which is the notification kind; the scheduler that skips a suspended initiative; a door that moves an
// initiative's phase, so a write that changes `phase` is refused; writing venture.json from `projectPhase`; and the
// `contains` edge from an initiative to its phase node.

import type { Actor, EventSpec, EventOf, Instant, KindId, Move, NodeId, NodeKind, NodeState, Parsed, RegisteredKind, Timer } from "../../platform/graph/machine.ts";
import { describe, nodeId } from "../../platform/graph/machine.ts";
import type { Admission } from "../../platform/graph/admit.ts";
import { admit } from "../../platform/graph/admit.ts";
import { PHASE_IDS, isPhaseId, phase as phaseKind, type PhaseId } from "./phase.ts";

const KIND = "initiative" as KindId;
const NO_CLOCK = "" as Instant;

/** The days of quiet before the one notice, and before the suspension. Section 10 of the decision queue design. */
export const NOTICE_DAYS = 23;
export const SUSPEND_DAYS = 30;

/** The status words an initiative record holds. */
export const STATUSES = ["proposed", "active", "suspended", "done", "dropped"] as const;
export type InitiativeStatus = typeof STATUSES[number];
export type InitiativeState = "absent" | InitiativeStatus;

/** What the timeline leaves behind: when the initiative last saw activity and when its last notice was owed. */
export interface InitiativeData {
  readonly last_activity: Instant | null;
  readonly notice_at: Instant | null;
}
/** The instant an event happened, which the door or the projector stamps from the line it writes. */
export interface Stamped { readonly at?: string }
export type InitiativeEvents = {
  propose: Stamped;
  start: Stamped;
  activity: Stamped;
  notice: Stamped;
  suspend: Stamped;
  resume: Stamped;
  finish: Stamped;
  drop: Stamped;
};
export type InitiativeEvent = keyof InitiativeEvents;

const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const personAct = <P,>(why: string): EventSpec<P> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse: asIs<P>() });
const clock = <P,>(why: string): EventSpec<P> => ({ class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why, parse: asIs<P>() });

/** An instant as Naive writes one, `2026-12-03T00:00:00Z`, or null when the text is not one. */
function instant(raw: unknown): Instant | null {
  if (typeof raw !== "string") return null;
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString().replace(".000Z", "Z") as Instant;
}
/** `at` plus whole days. */
export const plusDays = (at: Instant, days: number): Instant => new Date(Date.parse(at) + days * 86_400_000).toISOString().replace(".000Z", "Z") as Instant;
const stampOf = (payload: unknown): Instant | null =>
  instant(payload !== null && typeof payload === "object" ? (payload as Record<string, unknown>)["at"] : null);

/** Whether a notice came at or after the last activity: the suspend guard, read from what the timeline folded. */
export const noticedSince = (d: InitiativeData): boolean => d.last_activity !== null && d.notice_at !== null && d.notice_at >= d.last_activity;

export const initiative: NodeKind<InitiativeState, InitiativeData, InitiativeEvents> = {
  id: KIND,
  source: "events",
  states: {
    absent: { stage: "absent" },
    proposed: { stage: "proposed" },
    active: { stage: "open" },
    suspended: { stage: "open" },
    done: { stage: "done", absorbing: true },
    dropped: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: { last_activity: null, notice_at: null } },
  events: {
    propose: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone proposes an initiative", parse: asIs() },
    start: personAct("a person commits the business to an initiative; an agent's start is held for a person"),
    activity: { class: "reaction", by: { who: "system", id: "projector" }, agent: "refuse", refuse_rule: "wrong-party", why: "a source event or a person's input named the initiative, which the projector reads off the timeline", parse: asIs() },
    notice: clock(`an active initiative quiet for ${NOTICE_DAYS} days is owed one notice before it is suspended`),
    suspend: clock(`an active initiative quiet for ${SUSPEND_DAYS} days, with a notice after its last activity, is suspended`),
    resume: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "only a person resumes a suspended initiative; opening the app or a payment arriving does not", parse: asIs() },
    finish: personAct("a person says an initiative is done; an agent's finish is held for a person"),
    drop: personAct("a person drops an initiative; an agent's drop is held for a person"),
  },
  moves: [
    { from: "absent", on: "propose", to: "proposed" },
    { from: "proposed", on: "start", to: "active" },
    { from: ["active", "suspended"], on: "activity", to: "same" },
    { from: "active", on: "notice", to: "same", when: ["unnoticed"] },
    { from: "active", on: "suspend", to: "suspended", when: ["noticed"] },
    { from: "suspended", on: "resume", to: "active" },
    { from: ["active", "suspended"], on: "finish", to: "done" },
    { from: ["proposed", "active", "suspended"], on: "drop", to: "dropped" },
  ],
  guards: {
    unnoticed: ({ state }) => (noticedSince(state.data) ? "a notice already came after the last activity" : null),
    noticed: ({ state }) => (noticedSince(state.data) ? null : "no notice came after the last activity, so the initiative is not suspended"),
  },
  // Activity moves the clock only while active, as the model's Activity has it; while suspended it is logged and
  // moves nothing. Starting and resuming are activity too, so the quiet is counted from them.
  reduce: (data, event, to): InitiativeData => {
    const at = stampOf(event.payload);
    if (at === null) return data;
    if (event.kind === "notice") return { ...data, notice_at: at };
    if (to === "active" && (event.kind === "activity" || event.kind === "start" || event.kind === "resume")) return { ...data, last_activity: at };
    return data;
  },
  timers: (state: NodeState<InitiativeState, InitiativeData>): readonly Timer<InitiativeEvents>[] => {
    const last = state.data.last_activity;
    if (state.s !== "active" || last === null) return [];
    const at = (days: number, kind: "notice" | "suspend"): Timer<InitiativeEvents> => {
      const when = plusDays(last, days);
      return { at: when, fire: { kind, payload: { at: when } } as EventOf<InitiativeEvents> };
    };
    return noticedSince(state.data) ? [at(SUSPEND_DAYS, "suspend")] : [at(NOTICE_DAYS, "notice"), at(SUSPEND_DAYS, "suspend")];
  },
  stored: {
    record: "strategic-initiative",
    read: (record: unknown): { s: InitiativeState; data: InitiativeData } | null => {
      const s = statusIn(record);
      if (s === null) return null;
      // A record carries no timeline. A person's last change is the activity it shows, so a baselined initiative
      // still owes its notice and its suspension from then.
      const r = record as Record<string, unknown>;
      return { s, data: { last_activity: instant(typeof r["updated"] === "string" ? `${r["updated"]}T00:00:00Z` : null), notice_at: null } };
    },
    write: (state: NodeState<InitiativeState, InitiativeData>): Readonly<Record<string, unknown>> => ({ status: state.s }),
  },
};

/** The kind described, for the Lean generator and the door. */
const described: RegisteredKind = describe(initiative);
export const REGISTERED: readonly RegisteredKind[] = [described];
const KINDS = new Map(REGISTERED.map((k) => [k.id, k]));

/** The status a record claims, or null when it claims a word the kind does not know. No status reads as proposed. */
export function statusIn(record: unknown): InitiativeStatus | null {
  if (record === null || typeof record !== "object") return null;
  const s = (record as Record<string, unknown>)["status"];
  if (s === undefined) return "proposed";
  return typeof s === "string" && (STATUSES as readonly string[]).includes(s) ? s as InitiativeStatus : null;
}

/** The initiative's node, `initiative/<id>`, and the node of the phase it owns, `phase/<id>`. */
export const initiativeNode = (id: string): NodeId => nodeId(KIND, id);
export const phaseNode = (id: string): NodeId => nodeId(phaseKind.id, id);

/** The phase an initiative record holds, read by the phase kind's own reader, or null when it names none. */
export const phaseIn = (record: unknown): PhaseId | null => phaseKind.stored?.read(record)?.s ?? null;

const froms = (m: Move<InitiativeState, InitiativeEvents>): readonly InitiativeState[] => (Array.isArray(m.from) ? m.from : [m.from as InitiativeState]);

/** The act that moves an initiative from one status to another, or null when no act does. A timer is no write's. */
export function actBetween(from: InitiativeState, to: InitiativeState): InitiativeEvent | null {
  const hit = initiative.moves.find((m) => initiative.events[m.on].class === "act" && froms(m).includes(from) && m.to === to);
  return hit ? hit.on : null;
}

const refused = (rule: string, why: string): Admission => ({ then: "refuse", rule, why, run: null });

/**
 * Admits one write of an initiative record: the status its bytes claimed, the status the write claims, and the one
 * act between them. A write that keeps the status passes, a pair no act carries is refused for a person too, and a
 * write that changes the phase an initiative already holds is refused, because the door that moves it is not built.
 */
export function initiativeAdmission(stored: unknown, input: unknown, actor: Actor): Admission {
  const had = stored !== null && stored !== undefined;
  const named: unknown = input !== null && typeof input === "object" ? (input as Record<string, unknown>)["id"] : null;
  const name = (typeof named === "string" ? named : "") || "the initiative";
  const before = had ? statusIn(stored) : null;
  const after = statusIn(input ?? null);
  if (had && before === null) return refused("no-event", `${name} holds a status the initiative kind does not know (${STATUSES.join(", ")}): fix the file first`);
  if (after === null) return refused("no-event", `${name} claims a status that is not one of ${STATUSES.join(", ")}`);
  if (had && phaseIn(stored) !== phaseIn(input)) {
    return refused("no-row", `${name} stands in ${phaseIn(stored) ?? "its business's phase"}: an initiative's phase moves only through a phase change, which is not built for an initiative yet`);
  }
  const from: InitiativeState = before ?? "absent";
  if (from === after) return { then: "pass", events: [] };
  const hops: InitiativeEvent[] = [];
  if (from === "absent") { hops.push("propose"); if (after !== "proposed") { const next = actBetween("proposed", after); if (!next) return refused("no-row", `an initiative starts proposed, and a person starts it: it does not begin ${after}`); hops.push(next); } }
  else {
    const one = actBetween(from, after);
    if (!one) {
      const hint = after === "suspended" ? `: only the clock suspends an initiative, ${SUSPEND_DAYS} days after its last activity and a notice` : "";
      return refused("no-row", `${name} is ${from}: an initiative does not go from ${from} to ${after} by a write${hint}`);
    }
    hops.push(one);
  }
  const node = initiativeNode(name);
  let at: InitiativeState = from;
  for (const hop of hops) {
    const out = admit({ intents: [{ node, kind: hop, payload: {} }], states: new Map([[node, { s: at, data: initiative.initial.data, causes: [] }]]), actor, at: NO_CLOCK, override: null, unverified_counts: true }, KINDS);
    if (out.then !== "pass") return out;
    const row = initiative.moves.find((m) => froms(m).includes(at) && m.on === hop);
    at = !row || row.to === "same" ? at : row.to;
  }
  return { then: "pass", events: hops.map((kind) => ({ node, kind, payload: {} })) };
}

/** One initiative as the projection reads it. */
export interface InitiativePhase { readonly id: string; readonly status: InitiativeStatus; readonly phase: PhaseId | null }
/** The phase venture.json shows, the initiative it comes from (null when none counts) and the others beside it. */
export interface ProjectedPhase {
  readonly phase: PhaseId;
  readonly primary: string | null;
  readonly others: readonly { readonly id: string; readonly phase: PhaseId }[];
}

/**
 * venture.json's phase as a projection of its initiatives' phases (open item 2): of the initiatives a person started
 * and nobody finished or dropped, the one furthest along, the lower id on a tie, with the others shown beside it. An
 * initiative with no phase of its own stands where the business stands. With none started, the business's own phase.
 */
export function projectPhase(business: PhaseId, initiatives: readonly InitiativePhase[]): ProjectedPhase {
  const counted = initiatives
    .filter((i) => i.status === "active" || i.status === "suspended")
    .map((i) => ({ id: i.id, phase: i.phase !== null && isPhaseId(i.phase) ? i.phase : business }))
    .sort((a, b) => PHASE_IDS.indexOf(b.phase) - PHASE_IDS.indexOf(a.phase) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const [first, ...rest] = counted;
  return first ? { phase: first.phase, primary: first.id, others: rest } : { phase: business, primary: null, others: [] };
}

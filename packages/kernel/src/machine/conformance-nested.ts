// The machine's conformance kind with nested states (EE-499). conformance.ts exercises the interface of a flat kind;
// this one exercises every statechart feature the machine view lists, so the machine, its Lean model and its Lean
// cases are all held to one kind that uses them all. conformance-features-test.ts names each feature, reads the list
// from the view, and takes each feature out of this kind to show that its case then fails.
//
//   live       parallel
//     path     compound, deep history      begin, climb { low, high, top }, arrived
//     check    compound, shallow history   waiting, look { first, second }, signed
//   paused, settled, gone
//
// It is a fixture and no venture has one: it holds no `stored`, so no record projects it, and no route serves it.

import { guard, none } from "./kind-aspects.ts";
import type { Action, EventSpec, Instant, KindId, NodeKind } from "./machine.ts";
import { causeKey } from "./machine.ts";

export type NestedState =
  | "live" | "path" | "begin" | "climb" | "low" | "high" | "top" | "arrived"
  | "check" | "waiting" | "look" | "first" | "second" | "signed"
  | "paused" | "settled" | "gone";
/** What the entry and exit actions wrote, in the order they ran, and how many notes were taken. */
export interface NestedData { readonly log: readonly string[]; readonly notes: number }
export type NestedEvents = {
  enter: object; next: object; finish: object; sign: object; skip: object; rewind: object; again: object; abandon: object;
  note: object; pause: object; resume: object; restart: object; chase: object; lapse: object;
};

const act: EventSpec<object> = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone may", parse: (raw) => ({ ok: true, value: raw as object }) };
const timed: EventSpec<object> = { ...act, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "the clock does this when the date passes" };
const logs = (what: string): Action<NestedData> => ({ reduce: (d) => ({ ...d, log: [...d.log, what] }) });
const later = (days: number) => (entered: Instant): Instant => new Date(Date.parse(entered) + days * 86_400_000).toISOString() as Instant;

export const conformanceNested: NodeKind<NestedState, NestedData, NestedEvents> = {
  id: "conformance-nested" as KindId,
  source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: {
    live: { type: "parallel", stage: "open", entry: logs("in live"), exit: logs("out live") },
    path: { type: "compound", stage: "open", parent: "live", initial: "begin", history: "deep", entry: logs("in path"), exit: logs("out path") },
    begin: { stage: "open", parent: "path" },
    climb: { type: "compound", stage: "open", parent: "path", initial: "low", entry: logs("in climb"), exit: logs("out climb") },
    low: { stage: "open", parent: "climb" },
    high: { stage: "open", parent: "climb", timers: [{ timer: "high-lapses", fires: "lapse", due: later(5) }] },
    top: { type: "final", stage: "done", parent: "climb" },
    arrived: { type: "final", stage: "done", parent: "path" },
    check: { type: "compound", stage: "open", parent: "live", initial: "waiting", history: "shallow" },
    waiting: { stage: "open", parent: "check" },
    look: { type: "compound", stage: "open", parent: "check", initial: "first" },
    first: { stage: "open", parent: "look", timers: [{ timer: "first-chases", fires: "chase", due: later(2) }] },
    second: { stage: "open", parent: "look" },
    signed: { type: "final", stage: "done", parent: "check" },
    paused: { stage: "open", entry: { raises: () => [{ kind: "blocked", about: "a pause", weight: "impaired" }] }, exit: { clears: () => [causeKey("blocked", "a pause")] } },
    settled: { stage: "done" },
    gone: { stage: "gone", absorbing: true },
  },
  initial: { s: "live", data: { log: [], notes: 0 } },
  events: {
    enter: act, next: act, finish: act, sign: { ...act, by: { who: "person" } }, skip: act, rewind: act, again: act, abandon: act,
    note: act, pause: act, resume: act, restart: act, chase: timed, lapse: timed,
  },
  moves: [
    { from: "begin", on: "enter", to: "climb" },
    { from: "low", on: "next", to: "high" },
    { from: "high", on: "finish", to: "top" },
    // The child's row beats its ancestor's: `begin` goes to `climb`, and any other state of the path arrives.
    { from: "begin", on: "skip", to: "climb" },
    { from: "path", on: "skip", to: "arrived" },
    { from: "path", on: "rewind", to: "begin", internal: true },
    { from: "climb", on: "again", to: "climb" },
    // Both regions may leave `live` on one event. The path comes first in the chart, so its row is the one taken.
    { from: "low", on: "abandon", to: "gone" },
    { from: "first", on: "abandon", to: "paused" },
    { from: "waiting", on: "enter", to: "look" },
    { from: "first", on: "next", to: "second" },
    { from: "first", on: "chase", to: "second" },
    { from: "second", on: "sign", to: "signed", when: ["noted"] },
    { from: "high", on: "lapse", to: "gone" },
    { from: "live", on: "note", to: "same" },
    { from: "live", on: "pause", to: "paused" },
    { from: "paused", on: "resume", to: "live", history: true },
    { from: "paused", on: "restart", to: "live" },
  ],
  done: [
    { from: "climb", on: "done.climb", to: "arrived" },
    { from: "live", on: "done.live", to: "settled" },
  ],
  guards: { noted: guard({}, (ctx) => (ctx.state.data.notes > 0 ? null : "it is signed once a note is taken")) },
  reduce: (data, event) => (event.kind === "note" ? { ...data, notes: data.notes + 1 } : data),
};

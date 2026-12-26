/**
 * Every statechart feature the machine view lists, run on the conformance kind with nested states (EE-499). The list
 * of features is read from the view, so a feature written there with no case here fails. Each case also runs on the
 * same kind with that feature taken out, and must fail there, so no case passes on a kind that lacks its feature.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { conformanceNested, type NestedData, type NestedEvents, type NestedState } from "./conformance-nested.ts";
import { describe, kindProblems, nodeId, replay, step, type Instant, type KindId, type NodeKind, type NodeState, type Occurrence, type StateSpec, type StepCtx } from "./machine.ts";
import { STATECHARTS, walk } from "./statechart-cases.ts";
import { chartOf } from "./macrostep.ts";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";

type Kind = NodeKind<NestedState, NestedData, NestedEvents>;
type State = NodeState<NestedState, NestedData>;
type Event = keyof NestedEvents;

const day = (n: number): Instant => new Date(Date.UTC(2026, 0, n)).toISOString() as Instant;
const ctx: StepCtx = { actor: { kind: "person", id: "p", verified: true }, at: day(1), depends: () => [], override: null, party: () => false, admitted: false };
const start = (kind: Kind): State => describe(kind).initial as State;
const send = (kind: Kind, state: State, on: Event) => step(kind, state, { kind: on, payload: {} }, ctx);
const run = (kind: Kind, events: readonly Event[]): State => events.reduce((s, on) => {
  const out = send(kind, s, on);
  assert.ok(out.moved, `${on} moves it: ${out.refused?.why ?? "held"}`);
  return out.to;
}, start(kind));
/** The active leaves and whatever else is asked for, as one readable line. */
const active = (s: State): string => (s.cfg?.active ?? [s.s]).join(" ");
const runs = (kind: Kind, events: readonly Event[], expected: string): void => assert.equal(active(run(kind, events)), expected, events.join(", "));
const at = (kind: Kind, events: readonly (readonly [number, Event])[], on: number): State => replay(kind, events.filter(([d]) => d <= on).map(([d, e]): Occurrence =>
  ({ node: nodeId("conformance-nested" as KindId, "n1"), kind: e, payload: {}, actor: ctx.actor, at: day(d), override: null })), day(on)).state;

const HIGH: readonly Event[] = ["enter", "next"];
const states = (kind: Kind, change: Partial<Record<NestedState, object>>): Kind =>
  ({ ...kind, states: Object.fromEntries(Object.entries(kind.states).map(([s, spec]) => [s, change[s as NestedState] ?? spec])) as unknown as Kind["states"] });
const spec = (s: NestedState, drop: readonly string[]): StateSpec =>
  Object.fromEntries(Object.entries(conformanceNested.states[s]).filter(([k]) => !drop.includes(k))) as unknown as StateSpec;
const moves = (change: (m: Kind["moves"][number]) => Kind["moves"]): Kind => ({ ...conformanceNested, moves: conformanceNested.moves.flatMap(change) });
/** The rows as they are, but for the ones of one event, which lose a field. */
const plain = (on: Event, field: "history" | "internal" | "when"): Kind =>
  moves((m) => { if (m.on !== on) return [m]; const { [field]: _gone, ...rest } = m; return [rest]; });

/** One case per feature: what it does on the kind, and the same kind with the feature taken out. */
const CASES: Readonly<Record<string, readonly [name: string, holds: (kind: Kind) => void, without: Kind][]>> = {
  "Atomic, compound, parallel and final states": [
    ["one child of a compound is active, and every region of a parallel", (k) => runs(k, HIGH, "live path climb high check look second"),
      states(conformanceNested, { live: { ...spec("live", []), type: "compound", initial: "path" } })],
    ["a final child ends its parent", (k) => runs(k, ["enter", "next", "finish"], "live path arrived check look second"),
      states(conformanceNested, { top: spec("top", ["type"]) })],
  ],
  "Initial child": [
    ["entering a compound enters the child it names", (k) => runs(k, ["enter"], "live path climb low check look first"),
      states(conformanceNested, { climb: { ...spec("climb", []), initial: "high" } })],
  ],
  "Shallow and deep history": [
    ["a resume brings back the deep region's leaf and the shallow region's child at its start", (k) => runs(k, [...HIGH, "pause", "resume"], "live path climb high check look first"),
      plain("resume", "history")],
    ["deep history remembers more than shallow", (k) => runs(k, [...HIGH, "pause", "resume"], "live path climb high check look first"),
      states(conformanceNested, { path: { ...spec("path", []), history: "shallow" } })],
    ["shallow history remembers less than deep", (k) => runs(k, [...HIGH, "pause", "resume"], "live path climb high check look first"),
      states(conformanceNested, { check: { ...spec("check", []), history: "deep" } })],
    ["a plain transition starts afresh, whatever is remembered", (k) => runs(k, [...HIGH, "pause", "restart"], "live path begin check waiting"),
      moves((m) => [m.on === "restart" ? { ...m, history: true } : m])],
  ],
  "Entry and exit actions": [
    ["a pause runs the exits from the inside out, and a resume the entries from the outside in", (k) =>
      assert.deepEqual(run(k, ["pause", "resume"]).data.log, ["out path", "out live", "in live", "in path"]), states(conformanceNested, { path: spec("path", ["entry", "exit"]) })],
    ["entering raises a cause and leaving clears it", (k) => {
      assert.deepEqual(run(k, ["pause"]).causes.map((c) => c.key), ["blocked:a pause"]);
      assert.deepEqual(run(k, ["pause", "resume"]).causes, []);
    }, states(conformanceNested, { paused: spec("paused", ["exit"]) })],
  ],
  "Done events": [
    ["a compound is done when its final child is entered", (k) => runs(k, ["enter", "next", "finish"], "live path arrived check look second"),
      { ...conformanceNested, done: conformanceNested.done!.filter((d) => d.on !== "done.climb") }],
    ["a parallel is done when the last of its regions is", (k) => {
      runs(k, ["note", ...HIGH, "sign"], "live path climb high check signed");
      runs(k, ["note", ...HIGH, "sign", "finish"], "settled");
    }, { ...conformanceNested, done: conformanceNested.done!.filter((d) => d.on !== "done.live") }],
  ],
  "Transition priority": [
    ["a child's row beats its ancestor's", (k) => { runs(k, ["skip"], "live path climb low check waiting"); runs(k, ["skip", "skip"], "live path arrived check waiting"); },
      moves((m) => (m.on === "skip" && m.from === "begin" ? [] : [m]))],
    ["of two regions that both leave, the first in the chart is followed", (k) => runs(k, ["enter", "abandon"], "gone"),
      moves((m) => (m.on === "abandon" && m.from === "low" ? [] : [m]))],
  ],
  "Guards": [
    ["a row whose guard fails is not taken, and is once the guard holds", (k) => {
      const out = send(k, run(k, HIGH), "sign");
      assert.equal(out.moved, false);
      assert.equal(out.refused?.why, "it is signed once a note is taken");
      runs(k, [...HIGH, "note", "sign"], "live path climb high check signed");
    }, plain("sign", "when")],
  ],
  "Internal and self transitions": [
    ["an internal row stays inside its source, so the source's actions do not run", (k) => {
      const s = run(k, ["enter", "rewind"]);
      assert.equal(active(s), "live path begin check look first");
      assert.deepEqual(s.data.log, ["in climb", "out climb"]);
    }, plain("rewind", "internal")],
    ["a row to its own source leaves and enters it", (k) => {
      const s = run(k, ["enter", "next", "again"]);
      assert.equal(active(s), "live path climb low check look second");
      assert.deepEqual(s.data.log, ["in climb", "out climb", "in climb"]);
    }, moves((m) => [m.on === "again" ? { ...m, to: "same" } : m])],
    ["a row that stays leaves nothing, and the event still changes the data", (k) => {
      const s = run(k, ["enter", "note"]);
      assert.equal(active(s), "live path climb low check look first");
      assert.deepEqual(s.data, { log: ["in climb"], notes: 1 });
    }, moves((m) => [m.on === "note" ? { ...m, to: "live" } : m])],
  ],
  "Timers": [
    ["entering a state starts its timer, and the timer fires on its date", (k) => {
      assert.equal(active(at(k, [[1, "enter"]], 2)), "live path climb low check look first");
      assert.equal(active(at(k, [[1, "enter"]], 3)), "live path climb low check look second");
    }, states(conformanceNested, { first: spec("first", ["timers"]) })],
    ["leaving drops it, and history brings the state back with a fresh one", (k) => {
      const events = [[1, "enter"], [2, "next"], [4, "pause"], [10, "resume"]] as const;
      assert.equal(active(at(k, events, 9)), "paused", "the timer of day 7 was dropped");
      assert.equal(active(at(k, events, 14)), "live path climb high check look second", "and the other region's own timer has fired");
      assert.equal(active(at(k, events, 15)), "gone");
    }, states(conformanceNested, { high: spec("high", ["timers"]) })],
  ],
};

test("the cases are the features the machine view lists, in its order", () => {
  const view = readFileSync(new URL("../../../../docs/master/kernel/the-machine/README.md", import.meta.url), "utf8");
  const table = view.split("Provided, the statechart features, each in the conformance kind:")[1]!.trim().split("\n\n")[0]!;
  assert.deepEqual(Object.keys(CASES), table.split("\n").slice(2).map((row) => row.split("|")[1]!.trim()));
});

for (const [feature, cases] of Object.entries(CASES)) {
  for (const [name, holds, without] of cases) {
    test(`${feature}: ${name}`, () => {
      holds(conformanceNested);
      assert.throws(() => holds(without), `the case passes on a kind without it`);
    });
  }
}

test("the kind keeps every rule a kind is held to", () => {
  const kind = describe(conformanceNested);
  assert.deepEqual(kindProblems(new Map([[kind.id, kind]]), KERNEL_WORDS), []);
});

test("the Lean model is checked on this kind's own chart, and a case takes each of its rows", () => {
  const chart = new Map(STATECHARTS).get("conformance");
  assert.ok(chart, "the conformance kind's chart is one of those written for Lean");
  assert.deepEqual(chart, chartOf({ states: conformanceNested.states, initial: conformanceNested.initial.s, moves: [...conformanceNested.moves, ...conformanceNested.done!] }));
  const taken = new Set(walk("conformance", chart).flatMap((w) => w.taken));
  assert.deepEqual(chart.transitions.filter((t) => !taken.has(t)), [], "a row no Lean case takes");
});

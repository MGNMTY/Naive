/**
 * Faults the Lean model of the statechart machine found (EE-499, packages/naive/lean/Naive/Graph/Statechart.lean).
 * A parallel finishes with its last region, so its done event comes after theirs (SCXML 1.0, Appendix D, enterStates).
 * A state may answer another state's done event. And a kind starts in a top-level state, because a node placed in a nested one has a parent that is not active.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { createMachine, initialTransition, transition } from "xstate";
import { type Chart, initialConfig, macrostep } from "./macrostep.ts";
import { describe, kindProblems, type EventSpec, type KindId, type NodeKind } from "./machine.ts";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";

const pair: Chart<"root" | "both" | "left" | "l1" | "l2" | "right" | "r1" | "r2" | "end" | "other", "finish"> = {
  root: "root",
  states: {
    root: { type: "compound", parent: null, initial: "both" }, both: { type: "parallel", parent: "root" },
    left: { type: "compound", parent: "both", initial: "l1" }, l1: { type: "atomic", parent: "left" }, l2: { type: "final", parent: "left" },
    right: { type: "compound", parent: "both", initial: "r1" }, r1: { type: "atomic", parent: "right" }, r2: { type: "final", parent: "right" },
    end: { type: "atomic", parent: "root" }, other: { type: "atomic", parent: "root" },
  },
  transitions: [
    { from: "l1", on: "finish", to: "l2" }, { from: "r1", on: "finish", to: "r2" },
    { from: "both", on: "done.both", to: "end" }, { from: "right", on: "done.right", to: "other" },
  ],
};

test("two regions that finish in one microstep raise their own done events before the parallel's", () => {
  const out = macrostep(pair, initialConfig(pair), "finish");
  assert.ok(out._tag === "Moved");
  assert.deepEqual(out.trace[0]?.done, ["left", "right", "both"]);
  assert.deepEqual([...out.cfg.active], ["root", "other"]);
});

test("a state answers the done event of another state", () => {
  const chart: typeof pair = { ...pair, transitions: [...pair.transitions.slice(0, 2), { from: "both", on: "done.left", to: "end" }] };
  const out = macrostep(chart, initialConfig(chart), "finish");
  assert.ok(out._tag === "Moved");
  assert.deepEqual([...out.cfg.active], ["root", "end"]);
});

test("XState rests in the same state", () => {
  const machine = createMachine({
    initial: "both",
    states: {
      both: {
        type: "parallel", onDone: "end",
        states: {
          left: { initial: "l1", states: { l1: { on: { finish: "l2" } }, l2: { type: "final" } } },
          right: { initial: "r1", onDone: "#other", states: { r1: { on: { finish: "r2" } }, r2: { type: "final" } } },
        },
      },
      end: {}, other: { id: "other" },
    },
  });
  const [start] = initialTransition(machine), [after] = transition(machine, start, { type: "finish" });
  assert.equal(after.value, "other");
});

test("kindProblems refuses a kind that starts in a nested state", () => {
  type S = "box" | "one" | "off";
  const go: EventSpec<object> = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone may", parse: (raw) => ({ ok: true, value: raw as object }) };
  const kind = (s: S): NodeKind<S, null, { go: object }> => ({
    id: "starts" as KindId, source: "events", initial: { s, data: null }, events: { go },
    states: { box: { type: "compound", stage: "open", initial: "one" }, one: { stage: "open", parent: "box" }, off: { stage: "gone" } },
    moves: [{ from: "box", on: "go", to: "off" }],
  });
  const problems = (s: S) => { const k = describe(kind(s)); return kindProblems(new Map([[k.id, k]]), KERNEL_WORDS); };
  assert.deepEqual(problems("box"), []);
  assert.deepEqual(problems("one"), ["starts: a node starts in one, which is nested: it starts in a top-level state, and that state's own start leads down"]);
});

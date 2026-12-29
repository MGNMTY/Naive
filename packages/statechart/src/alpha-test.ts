/**
 * A thing with named states, each a checklist, as OMG Essence 1.2 writes one (EE-727): the state is worked out from the
 * checklists on every read, and the chart generated from the same definition, run by the machine, lands on that state
 * for every way the checklists can stand and from every state it could start in.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { ASSESSED, BEFORE, alphaChart, alphaProblems, criterion, holdsFor, reached, settle, stateOf, type Alpha } from "./alpha.ts";
import { configOf, legal, partings, ROOT } from "./macrostep.ts";

/** Which checkpoints hold, by name. */
type Facts = Readonly<Record<string, boolean>>;
const point = (name: string) => ({ name, fails: (f: Facts) => (f[name] ? null : "it does not") });
const thing: Alpha<Facts> = {
  name: "Test thing",
  states: [
    { name: "first", description: "The first state.", checkListItem: [point("first holds")] },
    { name: "second", description: "The second state.", checkListItem: [point("second holds"), point("second is whole")] },
    { name: "third", description: "The third state.", checkListItem: [point("third holds")] },
  ],
};
const NAMES = ["first holds", "second holds", "second is whole", "third holds"];
/** Every way the four checkpoints can stand. */
const EVERY: readonly Facts[] = Array.from({ length: 2 ** NAMES.length }, (_, n) => Object.fromEntries(NAMES.map((name, i) => [name, (n >> i & 1) === 1])));
const all = (but: readonly string[] = []): Facts => Object.fromEntries(NAMES.map((n) => [n, !but.includes(n)]));

test("a thing is in no state before the checklist of its first state holds", () => {
  assert.equal(stateOf(thing, all(["first holds"])), null);
});

test("a thing is in the last state of the unbroken run of states whose checklists hold", () => {
  assert.equal(stateOf(thing, all()), "third");
  assert.equal(stateOf(thing, all(["third holds"])), "second");
  assert.equal(stateOf(thing, all(["second is whole"])), "first");
});

test("a later state does not count while an earlier checklist fails, and the thing goes back when one stops holding", () => {
  assert.equal(stateOf(thing, all(["second holds"])), "first");
  assert.equal(stateOf(thing, all(["first holds"])), null);
});

test("asking for a state says nothing when it is reached, and otherwise names each checkpoint in the way with its state", () => {
  assert.equal(reached(thing, "second", all()), null);
  assert.equal(reached(thing, "first", all(["third holds"])), null);
  assert.equal(reached(thing, "third", all(["second holds", "third holds"])), "Test thing::third is not reached. Test thing::second: second holds: it does not; Test thing::third: third holds: it does not");
  assert.equal(criterion(thing, "second"), "Test thing::second");
});

test("asking for a state the thing does not have is answered with the states it has, never with reached", () => {
  assert.equal(reached(thing, "fourth", all()), "Test thing has no state fourth; it has first, second, third");
});

test("a definition is refused with every reason: no states, a name used twice, a state with no checklist, a checkpoint repeated", () => {
  assert.deepEqual(alphaProblems(thing), []);
  assert.deepEqual(alphaProblems({ name: "Empty", states: [] }), ["Empty has no states"]);
  const twice: Alpha<Facts> = { name: "Twice", states: [thing.states[0]!, { ...thing.states[1]!, name: "first" }] };
  assert.deepEqual(alphaProblems(twice), ["Twice names the state first twice"]);
  const bare: Alpha<Facts> = { name: "Bare", states: [{ name: "only", description: "Nothing to check.", checkListItem: [] }] };
  assert.deepEqual(alphaProblems(bare), ["Bare::only has no checklist, so it would hold of anything"]);
  const again: Alpha<Facts> = { name: "Again", states: [thing.states[0]!, { name: "next", description: "Repeats.", checkListItem: [point("first holds")] }] };
  assert.deepEqual(alphaProblems(again), ["Again::next repeats the checkpoint first holds of Again::first: a state is reached only through the states before it"]);
  assert.deepEqual(alphaProblems({ ...thing, states: [{ ...thing.states[0]!, name: BEFORE }] }), [`Test thing may not name a state ${BEFORE}: that is where a thing stands before its first state`]);
});

test("the generated chart has the thing's states in order after one start, and is a chart the machine runs as SCXML does", () => {
  const chart = alphaChart(thing);
  assert.deepEqual(Object.keys(chart.states), [ROOT, BEFORE, "first", "second", "third"]);
  assert.deepEqual(chart.transitions.map((t) => `${t.from} ${t.on} ${t.to}`), [
    `${BEFORE} ${ASSESSED} first`, `first ${ASSESSED} ${BEFORE}`, `first ${ASSESSED} second`, `second ${ASSESSED} first`, `second ${ASSESSED} third`, `third ${ASSESSED} second`,
  ]);
  assert.deepEqual(partings(chart), []);
  assert.equal(legal(chart, new Set([ROOT, "second"])), true);
  const written = configOf(chart) as { readonly initial: string; readonly states: Readonly<Record<string, unknown>> };
  assert.equal(written.initial, BEFORE);
  assert.deepEqual(Object.keys(written.states), [BEFORE, "first", "second", "third"]);
});

test("run on the machine, the generated chart lands on the state worked out from the checklists, from every start and for every way they can stand", () => {
  let runs = 0;
  for (const facts of EVERY) for (const from of [null, "first", "second", "third"]) {
    assert.equal(settle(thing, from, facts), stateOf(thing, facts), `from ${from ?? BEFORE} with ${JSON.stringify(facts)}`);
    runs++;
  }
  assert.equal(runs, 64);
});

test("one assessment moves the chart one state at most, forward only when the next checklist holds and back when its own stops holding", () => {
  const chart = alphaChart(thing), forward = chart.transitions[2]!, back = chart.transitions[3]!;
  assert.equal(holdsFor(thing, all())(forward, new Set()), true);
  assert.equal(holdsFor(thing, all(["second is whole"]))(forward, new Set()), false);
  assert.equal(holdsFor(thing, all())(back, new Set()), false);
  assert.equal(holdsFor(thing, all(["first holds"]))(back, new Set()), true);
});

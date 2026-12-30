/**
 * A build as the four things OMG Essence 1.2 gives for it (EE-731; Annex A.3.2.1 Requirement Item, A.3.2.3 Software
 * System Element, A.4.2.2 Task, A.3.2.2 Bug): each state from a fact Daedalus already has, the three facts a new build
 * must answer (EE-736), and a build recorded before that rule not being asked them.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { alphaChart, alphaProblems, settle, stateOf } from "../../../statechart/src/alpha.ts";
import { BUG, LEFT_OUT, REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK, thingsOf, type BugFacts, type BuildFacts } from "./build-things.ts";

/** A build on main, with every fact as good as it gets. */
const landed: BuildFacts = {
  record: true, decisions: ["EE-731"], planLine: true, realizes: ["D11"], acceptance: 1, readiness: "ready",
  recordedBeforeTheRule: false, buildOrBuy: { explored: "two libraries read, neither fits", decided: "EE-900" }, rank: 3,
  outside: [{ system: "GitHub", provedBy: "packages/daedalus/src/essence/build-things-test.ts" }],
  claimed: true, testsPass: true, verifier: "pass", merged: true,
};
const but = (change: Partial<BuildFacts>): BuildFacts => ({ ...landed, ...change });
const states = (f: BuildFacts) => { const t = thingsOf(f); return [t.requirement, t.element, t.task]; };

test("each of the four things is a definition the state module accepts, with the standard's state names in the standard's order", () => {
  for (const a of [REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK]) assert.deepEqual(alphaProblems(a), []);
  assert.deepEqual(alphaProblems(BUG), []);
  assert.deepEqual(REQUIREMENT_ITEM.states.map((s) => s.name), ["Identified", "Described", "Implemented", "Verified"]);
  assert.deepEqual(SOFTWARE_SYSTEM_ELEMENT.states.map((s) => s.name), ["Identified", "Interfaces Agreed", "Developed", "Ready"]);
  assert.deepEqual(TASK.states.map((s) => s.name), ["Identified", "In Progress", "Done"]);
  assert.deepEqual(BUG.states.map((s) => s.name), ["Detected", "Located", "Fixed", "Closed"]);
});

test("a build that landed with every fact is Verified, Ready and Done", () => {
  assert.deepEqual(states(landed), ["Verified", "Ready", "Done"]);
});

test("a change with no build record is in no state of any of the three", () => {
  assert.deepEqual(states(but({ record: false, decisions: [], planLine: false, realizes: [], acceptance: 0, readiness: "unplanned", buildOrBuy: null, rank: null, outside: null, claimed: false, testsPass: false, verifier: null, merged: false })), [null, null, null]);
});

test("each of the six gates holds a build back at the state it belongs to", () => {
  const open = { claimed: false, testsPass: false, verifier: null, merged: false } as const;
  // Gates 1 to 4 are what makes a requirement described. Gate 5 is the agreement, and gate 6 the tests.
  for (const readiness of ["unplanned", "designed", "passed", "decided"] as const) assert.equal(thingsOf(but({ ...open, readiness })).requirement, "Identified", readiness);
  assert.equal(thingsOf(but({ ...open, readiness: "modeled" })).requirement, "Described");
  assert.equal(thingsOf(but({ ...open, readiness: "modeled" })).element, "Identified");
  assert.equal(thingsOf(but({ ...open, readiness: "encoded" })).element, "Interfaces Agreed");
  assert.equal(thingsOf(but({ ...open, readiness: "encoded", testsPass: true })).requirement, "Described");
  assert.equal(thingsOf(but({ ...open, readiness: "ready", testsPass: true })).requirement, "Implemented");
  assert.equal(thingsOf(but({ ...open, readiness: "ready", testsPass: true })).element, "Developed");
});

test("what Daedalus checks after ready has a state: taken, tested, verified, landed", () => {
  assert.equal(thingsOf(but({ claimed: false, merged: false, verifier: null })).task, "Identified");
  assert.equal(thingsOf(but({ merged: false, verifier: null })).task, "In Progress");
  assert.equal(thingsOf(but({ merged: false, verifier: "fail" })).requirement, "Implemented");
  assert.equal(thingsOf(but({ merged: false })).requirement, "Implemented");
  assert.equal(thingsOf(but({ merged: false })).element, "Developed");
  assert.equal(thingsOf(but({ merged: false })).task, "In Progress");
  // A claim is let go when the build lands, so a landed build was taken.
  assert.equal(thingsOf(but({ claimed: false })).task, "Done");
});

test("a new build must say where it ranks, that buy or build was explored and decided, and that it works with each outside system it talks to", () => {
  assert.match(thingsOf(but({ rank: null })).inTheWay.join("\n"), /Requirement Item::Described: "The Requirement Item is prioritized relative to its peers\." nothing ranks it/);
  assert.equal(thingsOf(but({ rank: null })).requirement, "Identified");
  assert.equal(thingsOf(but({ buildOrBuy: null })).element, null);
  assert.equal(thingsOf(but({ buildOrBuy: { explored: "two libraries read", decided: null } })).element, "Identified");
  assert.equal(thingsOf(but({ outside: null })).element, "Developed");
  assert.equal(thingsOf(but({ outside: [{ system: "GitHub", provedBy: null }] })).element, "Developed");
  assert.match(thingsOf(but({ outside: [{ system: "GitHub", provedBy: null }] })).inTheWay.join("\n"), /"The Software System Element can interoperate with any external systems it communicates with\." no run against GitHub itself is named/);
  // A build that talks to nothing outside says so, and that is an answer.
  assert.equal(thingsOf(but({ outside: [] })).element, "Ready");
});

test("a build recorded before the rule is not asked the three new facts", () => {
  assert.deepEqual(states(but({ recordedBeforeTheRule: true, buildOrBuy: null, rank: null, outside: null })), ["Verified", "Ready", "Done"]);
});

test("the items of the standard that are left out are named, each with its reason", () => {
  assert.deepEqual(LEFT_OUT.map((l) => `${l.thing}::${l.state}: ${l.item}`), [
    "Requirement Item::Described: The Requirement Item does not specify a design or solution.",
    "Task::Identified: It is clear whether the task is a full team task, group task or individual task.",
    "Task::Identified: The effort required to complete the task has been estimated and agreed.",
    "Task::In Progress: A target completion date for the task has been agreed.",
    "Task::In Progress: The amount of effort required to complete the task is being tracked.",
    "Bug::Located: The cost of fixing and testing the Bug has been estimated.",
  ]);
  for (const l of LEFT_OUT) assert.ok(l.because.length > 20, l.item);
});

test("a failing check is a bug that is detected, located, fixed and closed in that order", () => {
  const bug: BugFacts = { reported: true, level: "error", locatedIn: [], fixedAt: null, closedBy: null };
  assert.equal(stateOf(BUG, bug), "Detected");
  assert.equal(stateOf(BUG, { ...bug, level: null }), null);
  assert.equal(stateOf(BUG, { ...bug, locatedIn: ["packages/x.ts"] }), "Located");
  assert.equal(stateOf(BUG, { ...bug, locatedIn: ["packages/x.ts"], fixedAt: "abc" }), "Fixed");
  assert.equal(stateOf(BUG, { ...bug, locatedIn: ["packages/x.ts"], fixedAt: "abc", closedBy: "verifier" }), "Closed");
  assert.equal(stateOf(BUG, { ...bug, fixedAt: "abc", closedBy: "verifier" }), "Detected");
});

test("each thing's generated chart, run on the machine, lands on its state", () => {
  for (const f of [landed, but({ merged: false }), but({ readiness: "passed", testsPass: false, verifier: null, merged: false }), but({ rank: null })]) {
    for (const a of [REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK]) {
      assert.equal(settle(a, null, f), stateOf(a, f));
      assert.equal(Object.keys(alphaChart(a).states).length, a.states.length + 2);
    }
  }
});

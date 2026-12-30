/**
 * A build as the four things OMG Essence 1.2 gives for it (EE-731; Annex A.3.2.1 Requirement Item, A.3.2.3 Software
 * System Element, A.4.2.2 Task, A.3.2.2 Bug): each state from a fact Daedalus already has, the three facts a new build
 * must answer (EE-736), and a build recorded before that rule not being asked them. No item is left out (EE-789).
 */
import assert from "node:assert/strict";
import test from "node:test";
import { alphaChart, alphaProblems, settle, stateOf } from "../../../statechart/src/alpha.ts";
import { BUG, bugItemsOf, itemsOf, JUDGED, REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK, thingsOf, UNANSWERED, type BugFacts, type BuildFacts } from "./build-things.ts";

/** A build on main, with every fact as good as it gets. */
const landed: BuildFacts = {
  record: true, decisions: ["EE-731"], planLine: true, realizes: ["D11"], acceptance: 1, readiness: "ready",
  recordedBeforeTheRule: false, buildOrBuy: { explored: "two libraries read, neither fits", decided: "EE-900" }, rank: 3,
  outside: [{ system: "GitHub", provedBy: "packages/daedalus/src/essence/build-things-test.ts", needs: "a pull request's checks" }],
  claimed: true, testsPass: true, verifier: "pass", merged: true,
  about: "a build's states", specified: true, recordedBeforeTheItems: false,
  shown: { changes: ["packages/x/a.ts"], unnamed: [], undescribed: [], neededBy: ["packages/y/b.ts"], reaches: ["B2"], untested: [], stubs: [], records: 1 },
  told: { constraints: [], outcomes: ["it prints a line"], task: { doneBy: "one individual", tokens: 90000, finishBy: "2027-01-02", agreedBy: "EE-900" }, judged: Object.fromEntries(JUDGED.map((item) => [item, { holds: true, by: "claude-code:reviewer", because: "read and agreed", void: null }])) },
  report: "https://github.com/o/n/pull/7#issuecomment-1", joins: true, checksWaited: [], testedJoined: true, tokensSpent: 81000,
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
  // Gates 1 to 5 are what makes a requirement described: the fifth, the agreement, makes it ready for a builder. Gate 6 is the tests.
  for (const readiness of ["unplanned", "designed", "passed", "decided", "modeled"] as const) assert.equal(thingsOf(but({ ...open, readiness })).requirement, "Identified", readiness);
  assert.equal(thingsOf(but({ ...open, readiness: "encoded" })).requirement, "Described");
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
  // Not saying which systems leaves open what is needed of them too, which the standard asks earlier.
  assert.equal(thingsOf(but({ outside: null })).element, "Identified");
  assert.equal(thingsOf(but({ outside: [{ system: "GitHub", provedBy: null, needs: "its checks" }] })).element, "Developed");
  assert.match(thingsOf(but({ outside: [{ system: "GitHub", provedBy: null, needs: "its checks" }] })).inTheWay.join("\n"), /"The Software System Element can interoperate with any external systems it communicates with\." no run against GitHub itself is named/);
  // A build that talks to nothing outside says so, and that is an answer.
  assert.equal(thingsOf(but({ outside: [] })).element, "Ready");
});

test("a build recorded before the rule is not asked the three new facts", () => {
  assert.deepEqual(states(but({ recordedBeforeTheRule: true, recordedBeforeTheItems: true, buildOrBuy: null, rank: null, outside: null })), ["Verified", "Ready", "Done"]);
});

test("no item of the standard is left out, and each has an answer", () => {
  assert.deepEqual(UNANSWERED, []);
  assert.equal(itemsOf(landed).length, 46);
  assert.deepEqual(itemsOf(landed).filter((i) => i.stands !== "yes"), []);
  assert.match(itemsOf(landed).find((i) => i.item === "The activities that need to be done have been clearly described.")!.says, /^7 activities take a build from Record what is needed to Land it/);
});

/** Each new answer, the fact that is lacking, and what is said of it. */
const LACKING: readonly (readonly [string, Partial<BuildFacts>, RegExp])[] = [
  ["Requirement Item is briefly described.", { about: null }, /does not say what it is about/],
  ["The Requirement Item specification technique is selected.", { specified: false }, /holds no specification/],
  ["The Requirement Item is described in a verifiable way, and is possible to test.", { shown: { ...landed.shown, untested: ["a rule"] } }, /no test is there for a rule/],
  ["The Requirement Item is ready for development.", { readiness: "modeled" }, /no builder may take it/],
  ["The Software System Elements involved in the implementation of the Requirement Item are known.", { shown: { ...landed.shown, changes: [] } }, /none of its commits changes any code/],
  ["Verification report is stored and available for future reference.", { report: null }, /cannot be opened/],
  ["The need for the Software System Element is recognized.", { shown: { ...landed.shown, unnamed: ["a.ts", "b.ts", "c.ts", "d.ts"] } }, /names a\.ts, b\.ts, c\.ts and 1 more, which it adds/],
  ["The Software System Element’s expected behavior and responsibilities in the Software System are clear.", { shown: { ...landed.shown, undescribed: ["a.ts"] } }, /describes a\.ts/],
  ["Any requirements and constraints on the Software System Element are known, such as performance requirements or memory utilization constraints.", { told: { ...landed.told, constraints: null } }, /which constraints/],
  ["Required interfaces of the Software System Element with other systems are defined.", { outside: [{ system: "GitHub", provedBy: "x", needs: null }] }, /what it needs of GitHub/],
  ["All externally detectable outcomes are specified including data that is returned and events that may be raised.", { told: { ...landed.told, outcomes: null } }, /seen of it from outside/],
  ["The Software System Element implements the operations on its provided interfaces.", { shown: { ...landed.shown, stubs: ["a.ts"] } }, /still a stub in a\.ts/],
  ["The Software System Element is available for integration into the Software System.", { merged: false, joins: false }, /does not join main cleanly/],
  ["All the required testing on the Software System Element is complete.", { checksWaited: ["its check test"] }, /waits on its check test/],
  ["The Software System Element can interoperate with the other Software System Elements in the System.", { testedJoined: false }, /joined with main/],
  ["A portion of work has been clearly identified, isolated and named as a task.", { shown: { ...landed.shown, records: 2 } }, /2 build records carry its id/],
  ["It is clear whether the task is a full team task, group task or individual task.", { told: { ...landed.told, task: null } }, /who does the task/],
  ["The effort required to complete the task has been estimated and agreed.", { told: { ...landed.told, task: null } }, /no estimate of its tokens/],
  ["The progress of the task is monitored.", { claimed: false, merged: false }, /nothing watches it/],
  ["A target completion date for the task has been agreed.", { told: { ...landed.told, task: null } }, /no day to finish by/],
  ["The amount of effort required to complete the task is being tracked.", { tokensSpent: null }, /how many tokens were spent/],
];
test("each new answer holds an item back when its own fact is lacking, and says which", () => {
  for (const [item, change, says] of LACKING) {
    const at = (f: BuildFacts) => itemsOf(f).find((i) => i.item === item)!;
    assert.equal(at(landed).stands, "yes", item);
    assert.equal(at(but(change)).stands, "no", item);
    assert.match(at(but(change)).says, says);
    assert.ok(thingsOf(but(change)).inTheWay.some((w) => w.includes(item)), item);
  }
});

test("what a reviewer or a person judges holds only while the judgement counts, and an item nobody judged does not hold", () => {
  for (const item of JUDGED) {
    const at = (judgement: object | null) => { const { [item]: _, ...others } = landed.told.judged; return itemsOf(but({ told: { ...landed.told, judged: judgement === null ? others : { ...others, [item]: { ...landed.told.judged[item]!, ...judgement } } } })).find((i) => i.item === item)!; };
    assert.match(at({}).says, /claude-code:reviewer judged that it holds: read and agreed/);
    assert.deepEqual([at(null).stands, at({ holds: false }).stands, at({ void: "it changed" }).stands], ["no", "no", "no"]);
    assert.match(at(null).says, /no reviewer and no person has judged it/);
    assert.match(at({ void: "it changed" }).says, /it changed/);
  }
});

test("a build planned before the items could be answered is not asked what its record would say, and each such item is named", () => {
  const old = but({ recordedBeforeTheItems: true, told: { constraints: null, outcomes: null, task: null, judged: {} }, outside: [{ system: "GitHub", provedBy: "x", needs: null }] });
  assert.deepEqual(states(old), ["Verified", "Ready", "Done"]);
  assert.equal(thingsOf(old).notAsked, 10);
  // A gate in front of a judged item is still asked, and an old build that did answer is read as it stands.
  assert.equal(itemsOf({ ...old, readiness: "designed" }).find((i) => i.item === JUDGED[0])!.stands, "no");
  assert.equal(thingsOf({ ...old, told: landed.told }).notAsked, 1);
});

const bug: BugFacts = { reported: true, level: "error", details: { message: "x is wrong", foundAt: "aaa" }, locatedIn: [], impact: null, costTokens: null, heldBy: null, correctedBy: null, fixedAt: null, absentAt: null, closedBy: null, noFault: null, closedInLog: false };
const located: BugFacts = { ...bug, locatedIn: ["packages/x.ts"], impact: { by: "claude-code:reviewer", because: "a founder sees a wrong sum" }, costTokens: 4000 };
const fixed: BugFacts = { ...located, correctedBy: "bbb", fixedAt: "bbb", absentAt: "bbb" };
const closed: BugFacts = { ...fixed, closedBy: "verifier", closedInLog: true };
test("a failing check is a bug that is detected, located, fixed and closed in that order", () => {
  assert.equal(stateOf(BUG, bug), "Detected");
  assert.equal(stateOf(BUG, { ...bug, level: null }), null);
  assert.equal(stateOf(BUG, { ...bug, details: null }), null);
  assert.equal(stateOf(BUG, located), "Located");
  for (const lacking of [{ impact: null }, { costTokens: null }, { heldBy: "another agent" }, { locatedIn: [] }]) assert.equal(stateOf(BUG, { ...located, ...lacking }), "Detected");
  assert.equal(stateOf(BUG, fixed), "Fixed");
  for (const lacking of [{ correctedBy: null }, { fixedAt: null }, { absentAt: null }]) assert.equal(stateOf(BUG, { ...fixed, ...lacking }), "Located");
  assert.equal(stateOf(BUG, closed), "Closed");
  for (const lacking of [{ closedBy: null }, { closedInLog: false }]) assert.equal(stateOf(BUG, { ...closed, ...lacking }), "Fixed");
  assert.equal(stateOf(BUG, { ...bug, fixedAt: "abc", closedBy: "verifier" }), "Detected");
  assert.deepEqual([bugItemsOf(closed).length, bugItemsOf(closed).every((i) => i.stands === "yes")], [12, true]);
});

test("a finding shown to be no fault needs no repair, and says who showed it", () => {
  const shown: BugFacts = { ...bug, locatedIn: ["packages/x.ts"], noFault: { by: "claude-code:reviewer", because: "the rule reads a sample file" }, closedInLog: true };
  assert.equal(stateOf(BUG, shown), "Closed");
  assert.match(bugItemsOf(shown).find((i) => i.item === "The absence of the Bug has been verified.")!.says, /showed that it is no fault: the rule reads a sample file/);
  assert.equal(stateOf(BUG, { ...shown, closedInLog: false }), "Fixed");
});

test("each thing's generated chart, run on the machine, lands on its state", () => {
  for (const f of [landed, but({ merged: false }), but({ readiness: "passed", testsPass: false, verifier: null, merged: false }), but({ rank: null })]) {
    for (const a of [REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK]) {
      assert.equal(settle(a, null, f), stateOf(a, f));
      assert.equal(Object.keys(alphaChart(a).states).length, a.states.length + 2);
    }
  }
});

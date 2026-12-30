/**
 * Essence's activities and its to-do list for a build (EE-791; Essence 1.2: 9.3.4.5, 9.3.4.9 to 9.3.4.11, 9.5.3.5). An
 * activity may start when every entry criterion is reached and is complete when every completion criterion is, whoever
 * brought that about. No order is written down, so these cases play a build through and see that it never gets stuck.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { ACTIVITIES, GOAL, level, said, state, WORK_PRODUCTS, type Activity } from "./activities.ts";
import { JUDGED, type BuildFacts } from "./build-things.ts";
import { ESSENCE, type Thing } from "./the-standard.ts";
import { guidance, holds, isComplete, standingOf, toDo, toDoLines, waitsFor, type Standing } from "./to-do.ts";

const names = (all: readonly Activity[]): string[] => all.map((a) => a.name);
const startable = (now: Standing): string[] => guidance(now).filter((t) => t.waits.length === 0).map((t) => t.activity.name);

test("every state of the four things and every level of a work product is where some activity ends, so each can be planned for", () => {
  const ends = new Set(ACTIVITIES.flatMap((a) => a.completion.map(said)));
  const states = (Object.keys(ESSENCE) as Thing[]).flatMap((of) => ESSENCE[of].states.map((s) => `${of}::${s.name}`));
  const levels = Object.entries(WORK_PRODUCTS).flatMap(([of, p]) => p.levelOfDetail.map((l) => `${of}::${l.name}`));
  assert.deepEqual([...ends].sort(), [...states, ...levels].sort());
});

test("every activity has a name of its own, an approach, and criteria in the standard's words", () => {
  assert.equal(new Set(names(ACTIVITIES)).size, ACTIVITIES.length);
  for (const a of ACTIVITIES) {
    assert.ok(a.approach.length > 0 && a.completion.length > 0, a.name);
    assert.ok([...a.entry, ...a.completion].every((c) => c.description !== ""), a.name);
  }
  assert.equal(state("Task", "Done").description, ESSENCE["Task"].states.find((s) => s.name === "Done")!.description);
});

test("a build that does what may start never gets stuck and arrives", () => {
  let now: Standing = {};
  const done: string[][] = [];
  for (let round = 0; round < ACTIVITIES.length && !GOAL.every((c) => holds(now, c)); round++) {
    const start = guidance(now).filter((t) => t.waits.length === 0).map((t) => t.activity);
    assert.ok(start.length > 0, `stuck at ${JSON.stringify(now)}`);
    done.push(names(start));
    now = { ...now, ...Object.fromEntries(start.flatMap((a) => a.completion.map((c) => [c.of, c.reached]))) };
  }
  assert.deepEqual(done, [["Record what is needed"], ["Write its specification"], ["Agree its specification"], ["Take the task"], ["Build it"], ["Verify it"], ["Land it"]]);
  assert.deepEqual(guidance(now), []);
});

test("a bug that does what may start is closed", () => {
  let now: Standing = {};
  const order: string[] = [], closed = state("Bug", "Closed");
  while (!holds(now, closed)) {
    const start = guidance(now, [closed]).filter((t) => t.waits.length === 0).map((t) => t.activity);
    assert.equal(start.length, 1);
    order.push(start[0]!.name);
    now = { Bug: start[0]!.completion[0].reached };
  }
  assert.deepEqual(order, ["Run the checks", "Find the cause", "Fix it", "Confirm the fix"]);
});

test("the standard's own list holds the activities that end at the target or at a state on the way, and no other", () => {
  assert.deepEqual(names(toDo({ Bug: "Detected" }, state("Bug", "Closed"))), ["Find the cause", "Fix it", "Confirm the fix"]);
  assert.deepEqual(names(toDo({ Bug: "Detected" }, state("Bug", "Fixed"))), ["Find the cause", "Fix it"]);
  assert.deepEqual(names(toDo({ Bug: "Closed" }, state("Bug", "Fixed"))), []);
  // It looks only at the target's own thing, so it does not name the verifier. Our list does, because landing waits for it.
  const built: Standing = { "Requirement Item": "Implemented", "Software System Element": "Developed", Task: "In Progress" };
  assert.deepEqual(names(toDo(built, state("Requirement Item", "Verified"))), ["Land it"]);
  assert.deepEqual(names(guidance(built, [state("Requirement Item", "Verified")]).map((t) => t.activity)), ["Verify it", "Land it"]);
});

test("an activity may start only when all of its entry criteria are reached, and is complete only when all of its completion criteria are", () => {
  const take = ACTIVITIES.find((a) => a.name === "Take the task")!, record = ACTIVITIES[0]!;
  assert.deepEqual(waitsFor({ Task: "Identified", "Requirement Item": "Described" }, take).map(said), ["Software System Element::Interfaces Agreed"]);
  assert.deepEqual(waitsFor({ Task: "Identified", "Requirement Item": "Verified", "Software System Element": "Ready" }, take), []);
  assert.equal(isComplete({ Task: "Identified", "Requirement Item": "Identified" }, record), false);
  assert.equal(isComplete({ Task: "Done", "Requirement Item": "Verified", "Software System Element": "Ready" }, record), true);
  assert.ok(level("Specification", "Checked").description.length > 0);
});

/** A build whose pull request is up, tested and waiting for the verifier. */
const waiting: BuildFacts = {
  record: true, decisions: ["EE-791"], planLine: true, realizes: ["D11"], acceptance: 1, readiness: "ready", recordedBeforeTheRule: false, recordedBeforeTheItems: false,
  buildOrBuy: { explored: "two libraries", decided: "build" }, rank: 3, outside: [], claimed: true, testsPass: true, verifier: null, merged: false, about: "a list", specified: true,
  shown: { changes: ["packages/x/a.ts"], unnamed: [], undescribed: [], neededBy: [], reaches: [], untested: [], stubs: [], records: 1 },
  told: { constraints: [], outcomes: [], task: { doneBy: "one individual", tokens: 9, finishBy: "2027-01-02", agreedBy: "EE-791" }, judged: Object.fromEntries(JUDGED.map((item) => [item, { holds: true, by: "claude-code:reviewer", because: "read", void: null }])) },
  report: null, joins: true, checksWaited: ["its check verifier"], testedJoined: false, tokensSpent: 8,
};
const on = (change: Partial<BuildFacts>): Standing => standingOf({ ...waiting, ...change });

test("from the facts of a build, what may start now follows it to main, and back when something stops holding", () => {
  assert.deepEqual(startable(on({ record: false, decisions: [], planLine: false, realizes: [], acceptance: 0, readiness: "unplanned", claimed: false, testsPass: false })), ["Record what is needed"]);
  assert.deepEqual(startable(on({ readiness: "decided", claimed: false, testsPass: false })), ["Write its specification"]);
  assert.deepEqual(startable(on({ readiness: "modeled", claimed: false, testsPass: false })), ["Agree its specification"]);
  assert.deepEqual(startable(on({ readiness: "encoded", claimed: false, testsPass: false })), ["Take the task"]);
  assert.deepEqual(startable(on({ readiness: "encoded", testsPass: false })), ["Build it"]);
  assert.deepEqual(startable(waiting && on({})), ["Verify it"]);
  assert.deepEqual(startable(on({ verifier: "pass", report: "https://github.com/o/n/pull/7" })), ["Land it"]);
  assert.deepEqual(startable(on({ verifier: "fail" })), ["Verify it"]);
  // A test that fails again sends it back to the building, even after a verdict.
  assert.deepEqual(startable(on({ verifier: "pass", testsPass: false })), ["Build it"]);
  // A judgement that stopped counting sends it back to the person who agrees it.
  assert.deepEqual(startable(on({ told: { ...waiting.told, judged: {} } })), ["Agree its specification"]);
});

test("the lines say what may start now, who does it and what completes it, then what waits and for what", () => {
  assert.deepEqual(toDoLines(on({})), [
    "  may start now: Verify it (the verifier). Complete at Verification Report::Passed",
    "  waits: Land it (the merge queue), for Verification Report::Passed",
  ]);
  assert.deepEqual(toDoLines(on({ merged: true, verifier: "pass", report: "https://github.com/o/n/pull/7", checksWaited: [], testedJoined: true })), ["  nothing is left to do"]);
});

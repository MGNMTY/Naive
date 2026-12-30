/**
 * What is seen of a real build becomes the facts its four things are judged on (EE-731, EE-736): nothing is guessed,
 * what was not read counts as not there, and the lines a person reads say the state of each thing and what is in the way.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { thingsOf } from "./build-things.ts";
import { ASKED_FROM, factsOf, linesOf, type Seen } from "./facts.ts";

const seen: Seen = {
  record: { id: "essence-states", realizes: ["kernel/the-machine"], five_step: "2026-12-28-essence-states", decisions: ["EE-727"], spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: ["packages/statechart/src/alpha-test.ts"], skeleton: "ad3217568e", frozen: [], agreed_by: "EE-727" } },
  planLine: true, readiness: "ready", planned: "2026-12-28", rank: 2,
  github: { claimed: true, preflight: false, testsPass: true, verifier: "pass", merged: false },
};

test("the facts are what was seen: the record's own fields, the gates' state, and what GitHub says of the head", () => {
  const f = factsOf(seen);
  assert.deepEqual([f.record, f.decisions, f.planLine, f.realizes, f.acceptance, f.readiness, f.rank], [true, ["EE-727"], true, ["kernel/the-machine"], 1, "ready", 2]);
  assert.deepEqual([f.claimed, f.testsPass, f.verifier, f.merged], [true, true, "pass", false]);
});

test("a build planned from the day the rule starts is asked the three new facts, and one planned earlier never is", () => {
  assert.equal(ASKED_FROM, "2026-12-29");
  assert.equal(factsOf(seen).recordedBeforeTheRule, true);
  assert.equal(factsOf({ ...seen, planned: "2026-12-29" }).recordedBeforeTheRule, false);
  assert.equal(factsOf(seen, "2026-12-28").recordedBeforeTheRule, false);
  assert.equal(factsOf({ ...seen, planned: "2026-12-27" }, "2026-12-28").recordedBeforeTheRule, true);
  // A plan line nobody could date is asked: an old one is never assumed.
  assert.equal(factsOf({ ...seen, planned: null }, "2026-12-28").recordedBeforeTheRule, false);
});

test("the preflight that passed on the pushed head is the gates' answer, because a landed build cannot be judged again from main", () => {
  assert.equal(factsOf({ ...seen, readiness: "modeled", github: { ...seen.github!, preflight: true } }).readiness, "ready");
  assert.equal(factsOf({ ...seen, readiness: "modeled" }).readiness, "modeled");
});

test("a record that says nothing of buy or build or of outside systems leaves both unanswered, and one that does is read as it stands", () => {
  assert.deepEqual([factsOf(seen).buildOrBuy, factsOf(seen).outside], [null, null]);
  const answered = factsOf({ ...seen, record: { ...seen.record, buy_or_build: { explored: [{ name: "Camunda", where: "its docs", outcome: "no" }, { name: "Flowable", where: "its docs", outcome: "no" }], decided: "build", decided_by: "EE-742" }, outside: [{ system: "GitHub", proved_by: "a-test.ts" }, { system: "Neon" }] } });
  assert.deepEqual(answered.buildOrBuy, { explored: "Camunda, Flowable", decided: "build" });
  assert.deepEqual(answered.outside, [{ system: "GitHub", provedBy: "a-test.ts" }, { system: "Neon", provedBy: null }]);
  assert.deepEqual(factsOf({ ...seen, record: { ...seen.record, outside: [] } }).outside, []);
});

test("what GitHub was not asked counts as not there", () => {
  const f = factsOf({ ...seen, github: null });
  assert.deepEqual([f.claimed, f.testsPass, f.verifier, f.merged], [false, false, null, false]);
});

test("a spec with no acceptance test, or no spec at all, defines no finish condition", () => {
  assert.equal(factsOf({ ...seen, record: { ...seen.record, spec: undefined } }).acceptance, 0);
});

test("the lines say the state of each thing in the standard's words and every checkpoint in the way", () => {
  const f = factsOf({ ...seen, github: { claimed: true, preflight: true, testsPass: true, verifier: null, merged: false } });
  assert.deepEqual(linesOf("essence-states", thingsOf(f), true), [
    "essence-states",
    "  Requirement Item: Implemented   Software System Element: Developed   Task: In Progress",
    "  Requirement Item::Verified: tests of acceptable quality were run: the independent verifier has not passed its head",
    "  Requirement Item::Verified: the report is kept: it is not on main",
    "  Software System Element::Ready: all the required testing is complete: the independent verifier has not passed its head",
    "  Software System Element::Ready: it is available for use: it is not on main",
    "  Task::Done: its finish condition is met as agreed: it is not on main with its acceptance tests passing",
  ]);
  assert.deepEqual(linesOf("x", { requirement: null, element: null, task: null, inTheWay: [] }, false).slice(0, 3), [
    "x",
    "  Requirement Item: (no state)   Software System Element: (no state)   Task: (no state)",
    "  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there",
  ]);
});

test("only the first gate that fails is named as failing, and a later gate is said not to be judged yet", () => {
  const way = thingsOf(factsOf({ ...seen, readiness: "unplanned", github: null })).inTheWay;
  assert.ok(way.includes("Requirement Item::Described: it is described clearly and consistently: a view it realizes is missing or not verified"));
  assert.ok(way.includes("Requirement Item::Described: it is justified as necessary: not judged yet, because an earlier gate fails"));
  assert.ok(way.includes("Software System Element::Interfaces Agreed: its interfaces are defined and agreed: not judged yet, because an earlier gate fails"));
  assert.ok(!way.some((w) => w.includes("no person agreed its specification")));
});

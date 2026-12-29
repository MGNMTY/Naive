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
  planLine: true, readiness: "ready", firstRecorded: "2026-12-28T08:20:00Z", rank: 2,
  github: { claimed: true, preflight: false, testsPass: true, verifier: "pass", merged: false },
};

test("the facts are what was seen: the record's own fields, the gates' state, and what GitHub says of the head", () => {
  const f = factsOf(seen);
  assert.deepEqual([f.record, f.decisions, f.planLine, f.realizes, f.acceptance, f.readiness, f.rank], [true, ["EE-727"], true, ["kernel/the-machine"], 1, "ready", 2]);
  assert.deepEqual([f.claimed, f.testsPass, f.verifier, f.merged], [true, true, "pass", false]);
});

test("no build is asked the three new facts until a record can hold them, and from that day one recorded earlier is still not asked", () => {
  // A build record has no field for the answers yet, so no day is set and nobody is asked.
  assert.equal(ASKED_FROM, null);
  assert.equal(factsOf(seen).recordedBeforeTheRule, true);
  assert.equal(factsOf(seen, "2026-12-28").recordedBeforeTheRule, false);
  assert.equal(factsOf({ ...seen, firstRecorded: "2026-12-27T23:59:59Z" }, "2026-12-28").recordedBeforeTheRule, true);
  // Once a day is set, a record nobody could date is asked: an old answer is never assumed.
  assert.equal(factsOf({ ...seen, firstRecorded: null }, "2026-12-28").recordedBeforeTheRule, false);
});

test("the preflight that passed on the pushed head is the gates' answer, because a landed build cannot be judged again from main", () => {
  assert.equal(factsOf({ ...seen, readiness: "modeled", github: { ...seen.github!, preflight: true } }).readiness, "ready");
  assert.equal(factsOf({ ...seen, readiness: "modeled" }).readiness, "modeled");
});

test("a record has no field yet for buy or build or for outside systems, so both are unanswered", () => {
  assert.deepEqual([factsOf(seen).buildOrBuy, factsOf(seen).outside], [null, null]);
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
  assert.ok(way.includes("Requirement Item::Described: it is described clearly and consistently: a view it realizes is not on main and verified"));
  assert.ok(way.includes("Requirement Item::Described: it is justified as necessary: not judged yet, because an earlier gate fails"));
  assert.ok(way.includes("Software System Element::Interfaces Agreed: its interfaces are defined and agreed: not judged yet, because an earlier gate fails"));
  assert.ok(!way.some((w) => w.includes("no person agreed its specification")));
});

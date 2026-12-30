/**
 * What is seen of a real build becomes the facts its four things are judged on (EE-731, EE-736): nothing is guessed,
 * what was not read counts as not there, and the lines a person reads say the state of each thing and what is in the way.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { JUDGED, thingsOf, type JudgedItem } from "./build-things.ts";
import { ASKED_FROM, factsOf, itemLinesOf, ITEMS_FROM, linesOf, type Seen } from "./facts.ts";

const seen: Seen = {
  record: { id: "essence-states", realizes: ["kernel/the-machine"], five_step: "2026-12-28-essence-states", decisions: ["EE-727"], spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: ["packages/statechart/src/alpha-test.ts"], skeleton: "ad3217568e", frozen: [], agreed_by: "EE-727" } },
  planLine: true, readiness: "ready", planned: "2026-12-28", rank: 2,
  github: { claimed: true, preflight: false, testsPass: true, verifier: "pass", merged: false },
  alsoGitHub: { report: null, joins: true, checksWaited: [], testedJoined: false, body: "" }, tokensSpent: 5, about: "a build's states",
  evidence: { shown: { changes: ["packages/x/a.ts"], unnamed: [], undescribed: [], neededBy: [], reaches: [], untested: [], stubs: [], records: 1 }, builders: ["claude-code:builder"], digests: Object.fromEntries(JUDGED.map((item) => [item, "d1"])) as Record<JudgedItem, string> },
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
  const answered = factsOf({ ...seen, record: { ...seen.record, buy_or_build: { explored: [{ name: "Camunda", where: "its docs", outcome: "no" }, { name: "Flowable", where: "its docs", outcome: "no" }], decided: "build", decided_by: "EE-742" }, outside: [{ system: "GitHub", proved_by: "a-test.ts", needs: "a pull request" }, { system: "Neon" }] } });
  assert.deepEqual(answered.buildOrBuy, { explored: "Camunda, Flowable", decided: "build" });
  assert.deepEqual(answered.outside, [{ system: "GitHub", provedBy: "a-test.ts", needs: "a pull request" }, { system: "Neon", provedBy: null, needs: null }]);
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
    "  no answer yet, Task::Identified: \"The activities that need to be done have been clearly described.\" it arrives with the activities, which are not built",
    "  13 items are not asked of it, because it was planned before they could be answered, so each state says less than the standard's",
    "  Requirement Item::Verified: \"Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed.\" the independent verifier has not passed its head",
    "  Requirement Item::Verified: \"Verification report is stored and available for future reference.\" the verifier's report on its head cannot be opened",
    "  Software System Element::Ready: \"All the required testing on the Software System Element is complete.\" the independent verifier has not passed its head",
    "  Software System Element::Ready: \"The Software System Element can interoperate with the other Software System Elements in the System.\" the tests have not passed on it joined with main",
    "  Software System Element::Ready: \"Software System Element is available for use in the live environment.\" it is not on main",
    "  Task::Done: \"The task is determined to be complete according to its agreed to completion criteria.\" it is not on main with its acceptance tests passing",
  ]);
  assert.deepEqual(linesOf("x", { requirement: null, element: null, task: null, inTheWay: [], notAsked: 0 }, false), [
    "x",
    "  Requirement Item: (no state)   Software System Element: (no state)   Task: (no state)",
    "  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there",
    "  no answer yet, Task::Identified: \"The activities that need to be done have been clearly described.\" it arrives with the activities, which are not built",
  ]);
});

test("only the first gate that fails is named as failing, and a later gate is said not to be judged yet", () => {
  const way = thingsOf(factsOf({ ...seen, readiness: "unplanned", github: null })).inTheWay;
  assert.ok(way.includes("Requirement Item::Described: \"The Requirement Item is described clearly, concisely, and consistently.\" a view it realizes is missing or not verified"));
  assert.ok(way.includes("Requirement Item::Described: \"The Requirement Item is justified as necessary and achievable.\" not judged yet, because an earlier gate fails"));
  assert.ok(way.includes("Software System Element::Interfaces Agreed: \"Interfaces of the Software System Element with the other system elements are defined.\" not judged yet, because an earlier gate fails"));
  assert.ok(!way.some((w) => w.includes("no person agreed its specification")));
});

test("a plan line that came with the change is on main once the change landed, and not before", () => {
  const brought = { ...seen, planLine: false };
  assert.equal(factsOf(brought).planLine, false);
  assert.equal(factsOf({ ...brought, github: { ...seen.github!, merged: true } }).planLine, true);
  assert.equal(factsOf({ ...brought, planned: null, github: { ...seen.github!, merged: true } }).planLine, false);
});

test("a build planned from the day after the items were agreed is asked what its record says beside its specification", () => {
  assert.equal(ITEMS_FROM, "2026-12-31");
  assert.deepEqual(["2026-12-30", "2026-12-31", null].map((planned) => factsOf({ ...seen, planned }).recordedBeforeTheItems), [true, false, false]);
  assert.deepEqual(factsOf(seen).told, { constraints: null, outcomes: null, task: null, judged: {} });
  const record = { ...seen.record, constraints: ["it ends within a second"], outcomes: [], task: { done_by: "one individual", tokens: 900, finish_by: "2027-01-02", agreed_by: "EE-900" } } as const;
  assert.deepEqual(factsOf({ ...seen, record }).told, { constraints: ["it ends within a second"], outcomes: [], task: { doneBy: "one individual", tokens: 900, finishBy: "2027-01-02", agreedBy: "EE-900" }, judged: {} });
});

test("a judgement counts when somebody else made it on the text as it stands, and the last one of an item stands", () => {
  const item = JUDGED[2], said = { item, by: "claude-code:reviewer", at: "2026-12-31T00:00:00Z", of: "d1", holds: true, because: "it names no solution" };
  const judged = (...all: readonly (typeof said)[]) => factsOf({ ...seen, record: { ...seen.record, judged: all } }).told.judged[item];
  assert.deepEqual(judged(said), { holds: true, by: "claude-code:reviewer", because: "it names no solution", void: null });
  assert.match(judged({ ...said, by: "claude-code:builder" })!.void!, /claude-code:builder judged it and also built it/);
  assert.match(judged({ ...said, of: "d0" })!.void!, /has changed since/);
  assert.equal(judged(said, { ...said, holds: false, because: "it names Postgres" })!.because, "it names Postgres");
  assert.equal(judged(), undefined);
});

test("asked for every item, the lines give each in the standard's words with how it stands and what says so", () => {
  const lines = itemLinesOf(factsOf(seen));
  assert.deepEqual(lines.slice(0, 5), ["Requirement Item::Identified", "  yes: Requirement Item is briefly described.", "      a build's states", "  yes: The Requirement Item is logged.", "      it has a build record"]);
  assert.equal(lines.filter((l) => /^ {2}(?:yes|no|not asked|no answer yet): /.test(l)).length, 46);
  assert.ok(lines.includes("  not asked: The Requirement Item does not specify a design or solution."));
});

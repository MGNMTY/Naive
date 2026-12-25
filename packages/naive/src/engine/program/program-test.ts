// The program metamodel (B15, EE-340): the step grammar, the guards and checks, the activity's derived state, the
// holes a program has, and the owned-field merge, each broken on a copy where it is a rule.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { QuestionFile } from "../../core/judge-questions.ts";
import {
  activity, activityState, allOf, anyOf, both, every, has, holesOf, judged, mergeOwned, met, performerOf, process, stepsOf, task, taskId, typesOf,
  unchecked, unwritten, type Facts, type Rec,
} from "./program.ts";

// The elements as the engine reads them (the engine imports nothing from the functions unit).
const e1_1_1 = { id: "1.1.1", level: 3, apqc: { name: "Assess the external environment" } };
const e1_1 = { id: "1.1", level: 2, apqc: { name: "Define the business concept and long-term vision" } };

const facts = (records: Record<string, Rec[]>, metIds: string[] = [], verdicts: Record<string, Record<string, string>> = {}): Facts => ({
  today: "2026-12-15",
  records: new Map(Object.entries(records)),
  met: new Set(metIds),
  verdicts: new Map(Object.entries(verdicts).map(([k, v]) => [k, new Map(Object.entries(v))])),
});
/** A question file as small as its type allows, for a task that is never run here. */
const questionsFor = (site: string) => ({ site, line: { yes: 0.7 }, questions: {} }) as unknown as QuestionFile;
const rec = (id: string, value: Record<string, unknown> = {}): Rec => ({ id, value: { id, ...value } });

test("each task kind expands to its fixed steps, and every write names its node and states", () => {
  const g = task.worker.generate({ title: "t", reads: ["a"], writes: "b", schema: "s", prompt: { id: "p", text: "x" } });
  assert.deepEqual(stepsOf(g).map((s) => `${s.op}:${s.by}`), ["read:code", "generate:worker", "validate:code", "write:code"]);
  assert.deepEqual(stepsOf(g).at(-1), { id: "s4", op: "write", by: "code", node: "b", before: "absent", after: "drafted" });
  const fetched = task.worker.generate({ title: "t", reads: ["a"], writes: "b", schema: "s", prompt: { id: "p", text: "x" }, search: () => null });
  assert.deepEqual(stepsOf(fetched).map((s) => s.op), ["read", "fetch", "generate", "validate", "write"]);
  assert.deepEqual(stepsOf(task.worker.judge({ title: "j", judges: "b", question: { id: "q", text: "?" }, answers: ["y", "n"] })).map((s) => s.op), ["read", "judge", "write"]);
  const label = task.worker.label({ title: "l", reads: ["b"], writes: "b", site: questionsFor("case-triage"), only: () => true, ask: () => ({ state: {}, questions: {} }), decide: (r) => ({ value: r.value, verdict: "settled", why: "" }), owns: ["reason"] });
  assert.deepEqual(stepsOf(label).map((s) => `${s.op}:${s.by}`), ["read:code", "judge:worker", "compute:code", "write:code"]);
  assert.deepEqual(stepsOf(task.person({ title: "p", reads: ["b"], writes: "b", asks: { id: "a", text: "?" }, confirm: { status: "approved" } })).map((s) => `${s.op}:${s.by}`), ["read:code", "ask:person", "write:code"]);
  assert.deepEqual(stepsOf(task.send({ title: "s", reads: ["b"], sends: "email" })).map((s) => s.op), ["compile", "hold", "send"]);
  assert.deepEqual(stepsOf(task.hole("h", "why")), []);
});

test("the performer is fixed by the kind: a worker writes words or answers, code computes, a person decides", () => {
  assert.equal(performerOf(task.worker.judge({ title: "j", judges: "b", question: { id: "q", text: "?" }, answers: ["y"] })), "worker");
  assert.equal(performerOf(task.code.compute({ title: "c", reads: [], writes: "b", compute: () => [] })), "code");
  assert.equal(performerOf(task.person({ title: "p", reads: [], writes: "b", asks: { id: "a", text: "?" }, confirm: {} })), "person");
  assert.equal(performerOf(task.hole("h", "why")), null);
});

test("guards and checks are pure over facts and say what failed", () => {
  assert.equal(has("a", "b").holds(facts({ a: [rec("1")] })), false);
  assert.equal(has("a", "b").holds(facts({ a: [rec("1")], b: [rec("2")] })), true);
  assert.equal(met("x").holds(facts({}, ["x"])), true);
  assert.equal(both(has("a"), met("x")).holds(facts({ a: [rec("1")] })), false);
  const named = every("a", "has a name", (r) => typeof r.value.name === "string" ? null : "no name");
  assert.deepEqual(named.check(facts({})), { ok: false, why: "a holds 0 records, and at least 1 is needed" });
  assert.equal(named.check(facts({ a: [rec("1", { name: "n" }), rec("2")] })).why, "2: no name");
  assert.equal(judged("T", "yes").check(facts({}, [], { T: { "1": "no" } })).why, "T: 1 is no");
  assert.equal(allOf(named, judged("T", "yes")).check(facts({ a: [rec("1", { name: "n" })] }, [], { T: { "1": "yes" } })).ok, true);
});

test("an activity's state is derived: waiting until its guard holds, then open, unmet, ended or met", () => {
  const a = activity({ title: "A", entry: has("a"), exit: unchecked, tasks: {} });
  const seen = { tries: 0, failed: false, ended: false };
  assert.equal(activityState(a, facts({}), "A", seen), "waiting");
  assert.equal(activityState(a, facts({ a: [rec("1")] }), "A", seen), "open");
  assert.equal(activityState(a, facts({ a: [rec("1")] }), "A", { ...seen, failed: true }), "unmet");
  assert.equal(activityState(a, facts({ a: [rec("1")] }), "A", { ...seen, ended: true }), "ended");
  assert.equal(activityState(a, facts({}, ["A"]), "A", seen), "met");
});

test("holes count every part not written yet, and only a level 3 element has a program", () => {
  const p = process(e1_1_1, {
    activities: {
      "1.1.1.1": activity({ title: "x", entry: unwritten, exit: unchecked, tasks: {} }),
      "1.1.1.2": activity({ title: "y", entry: has("a"), exit: unchecked, tasks: { [taskId("1.1.1.2", 1)]: task.hole("t", "not written yet") } }),
    },
  });
  assert.deepEqual(holesOf(p).map((h) => `${h.kind}@${h.at}`), ["guard@1.1.1.1", "check@1.1.1.1", "no-task@1.1.1.1", "check@1.1.1.2", "task@1.1.1.2.N1"]);
  assert.deepEqual(holesOf(process(e1_1_1, { activities: {} })).map((h) => h.kind), ["no-activity"]);
  assert.throws(() => process(e1_1, { activities: {} }), /only a level 3 process has a program/);
  assert.deepEqual(typesOf(p), ["a"]);
});

test("a task that owns fields takes only those from the draft, so it never overwrites another task's fields", () => {
  const now = { id: "i", cells: { rivalry: { value: "high" }, regulation: { value: "light" } } };
  const draft = { id: "i", cells: { rivalry: { value: "low" }, regulation: { value: "heavy" } } };
  assert.deepEqual(mergeOwned(now, draft, ["cells.regulation"]), { id: "i", cells: { rivalry: { value: "high" }, regulation: { value: "heavy" } } });
  assert.deepEqual(now.cells.regulation, { value: "light" });
});

test("a test cannot settle a task and a body cannot guard an activity", () => {
  const run = () => { throw new Error("not run"); };
  assert.throws(() => task.code.rule("r", { element: "1.1.1.1", from: "f", step: "s", kind: "test", run }), /guards an activity/);
});

test("anyOf passes on the first check that passes, carrying what it lowers; allOf carries lowers through; none passing names every failure", () => {
  const fail = { says: "a", reads: [], check: () => ({ ok: false, why: "no a" }) };
  const weak = { says: "b", reads: [], check: () => ({ ok: true, why: "b holds", lowers: "only b" }) };
  const strong = { says: "c", reads: [], check: () => ({ ok: true, why: "c holds" }) };
  assert.deepEqual(anyOf(fail, weak, strong).check(facts({})), { ok: true, why: "b holds", lowers: "only b" });
  assert.deepEqual(anyOf(strong, weak).check(facts({})), { ok: true, why: "c holds" });
  assert.deepEqual(anyOf(fail, fail).check(facts({})), { ok: false, why: "no a; or no a" });
  assert.equal(allOf(strong, weak).check(facts({})).lowers, "only b");
});

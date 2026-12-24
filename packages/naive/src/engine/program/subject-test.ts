// The rules of ./subject.ts and ./intake.ts: what belongs to a subject, when a subject has ended, and which activities a
// run owes. The subject is a support case, because its type has a declared lifecycle and other types name it.
//   node packages/naive/src/engine/program/subject-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../../core/element-id.ts";
import { ReturnAuthorisation } from "../../records/types/return-authorisation.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { KnowledgeArticle } from "../../records/types/knowledge-article.record.ts";
import { ProductionOrder } from "../../records/types/production-order.record.ts";
import { SupportCase } from "../../records/types/support-case.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { create, modify } from "./acts.ts";
import { activitiesOf, partsOf } from "./intake.ts";
import { activity, process as programOf, task, unchecked, unwritten } from "./program.ts";
import { canName, isLive, ownersOf, sameThing } from "./subject.ts";

const owners = (type: string, value: Record<string, unknown>) => [...ownersOf(SupportCase, type, { id: "x", value })];

test("a record belongs to itself, to the subject a declared reference names, or to the one a request is raised for", () => {
  assert.deepEqual(owners(SupportCase.id, {}), ["x"]);
  assert.deepEqual(owners(ReturnAuthorisation.id, { case: "m1" }), ["m1"]);
  assert.deepEqual(owners(Request.id, { basis: ["support-case/m1", "return-authorisation/d1", "support-case/m2"] }), ["m1", "m2"]);
});

test("a record that names no subject belongs to none, and a type with no way to name one is known", () => {
  assert.deepEqual(owners(ReturnAuthorisation.id, {}), []);
  assert.deepEqual(owners(Request.id, { basis: ["6.2.2@run"] }), []);
  assert.equal(canName(SupportCase, ReturnAuthorisation.id), true); assert.equal(canName(SupportCase, Request.id), true);
  assert.equal(canName(SupportCase, Goal.id), false);
});

test("a decision belongs to each subject whose file one of its reasons cites, and to no other", () => {
  const cites = (...refs: string[]) => ({ reasons: [{ claim: "c", kind: "context", citations: refs.map((ref) => ({ ref })) }, { claim: "no citation", kind: "for" }] });
  assert.equal(canName(SupportCase, DecisionRecord.id), true);
  assert.deepEqual(owners(DecisionRecord.id, cites("support/cases/m1.json", "support/cases/m2", "support/policy.json")), ["m1", "m2"]);
  assert.deepEqual(owners(DecisionRecord.id, cites("support/cases/m1/notes/n1.json", "support/cases-old/m3.json")), []);
  assert.deepEqual(owners(DecisionRecord.id, { question: "about support/cases/m1.json" }), [], "naming it in words is not a citation");
});

test("a subject ends in a state its lifecycle never leaves, and a type with no lifecycle never ends", () => {
  const at = (status?: string) => isLive(SupportCase, { id: "m1", value: status === undefined ? {} : { status } });
  assert.deepEqual(["new", "open", "waiting-on-customer", "resolved", undefined, "nonsense"].map(at), [true, true, true, true, true, true]);
  assert.equal(at("closed"), false);
  assert.equal(isLive({ id: "no-such-type" as typeof SupportCase.id }, { id: "a", value: { status: "closed" } }), true);
});

test("the activities that create the subject are the intake, and a program with no subject owes them all in every run", () => {
  const empty = { title: "t", entry: unwritten, exit: unchecked };
  const activities = {
    "6.2.2.1": activity({ ...empty, tasks: { "6.2.2.1.N1": task.code.compute({ title: "open", act: create(SupportCase), reads: [], compute: () => [] }) } }),
    "6.2.2.2": activity({ ...empty, tasks: { "6.2.2.2.N1": task.code.compute({ title: "reply", act: create(ReturnAuthorisation), reads: [], compute: () => [] }) } }),
  };
  const of = (subject?: typeof SupportCase) => programOf({ id: elementId("6.2.2"), level: 3 }, { activities, ...(subject ? { subject } : {}) });
  assert.deepEqual([activitiesOf(of(SupportCase), "intake"), activitiesOf(of(SupportCase), "subject")], [["6.2.2.1"], ["6.2.2.2"]]);
  assert.deepEqual([activitiesOf(of(), "intake"), activitiesOf(of(), "subject")], [["6.2.2.1", "6.2.2.2"], ["6.2.2.1", "6.2.2.2"]]);
});

test("an activity with a person after its last create is split there, and one with nobody after it is not", () => {
  const make = task.code.compute({ title: "make", act: create(SupportCase), reads: [], compute: () => [] });
  const label = task.code.compute({ title: "label", act: modify(SupportCase, ["summary"]), reads: [], compute: () => [] });
  const ask = task.person({ title: "accept", act: modify(SupportCase, ["status"]), reads: [SupportCase], asks: { id: "a", text: "?" }, confirm: { status: "open" } });
  const parts = (tasks: Parameters<typeof activity>[0]["tasks"]) => {
    const p = programOf({ id: elementId("6.2.2"), level: 3 }, { subject: SupportCase, activities: { "6.2.2.1": activity({ title: "t", entry: unwritten, exit: unchecked, tasks }) } });
    return (["intake", "subject"] as const).map((run) => partsOf(p, run).map((x) => `${x.tasks.join("+")}${x.finishes ? " to the end" : ""}`).join());
  };
  assert.deepEqual(parts({ make, label, ask }), ["make", "label+ask to the end"]);
  assert.deepEqual(parts({ make, label, again: make, ask }), ["make+label+again", "ask to the end"], "up to the last one that makes the subject");
  assert.deepEqual(parts({ make, label }), ["make+label to the end", ""], "with nobody to wait for, the intake closes at once with all of it");
  assert.deepEqual(parts({ make, ask, again: make }), ["make+ask+again to the end", ""], "a person before the last create cannot be split off, and the check refuses it");
});

test("two records are about the same thing when both name one record, or the first names the second", () => {
  const rec = (id: string, value: object) => ({ id, value: { id, ...value } });
  const help = rec("help-1", { product: "bag" }), other = rec("help-2", { product: "box" }), order = rec("o1", { product: "bag" });
  assert.deepEqual([help, other].map((s) => sameThing(KnowledgeArticle, s, ProductionOrder.id, order)), [true, false]);
  assert.deepEqual([[...ownersOf(KnowledgeArticle, ProductionOrder.id, order)]], [[]], "and still the order does not belong to the article");
});

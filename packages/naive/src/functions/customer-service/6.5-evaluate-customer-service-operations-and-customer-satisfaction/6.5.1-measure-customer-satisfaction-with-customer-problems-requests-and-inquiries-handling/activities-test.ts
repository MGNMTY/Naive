// What the frozen cases of 6.5.1.2 and 6.5.1.3 do not try: other months, several decisions, figures corrected twice.

import assert from "node:assert/strict";
import { test } from "node:test";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { complaint, decided, metric, question, responses } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { given, having, lacking, playOn, rows } from "../play-activity.ts";
import { program } from "./program.ts";

const answer = (id: string, of: string, on: string, ...scores: readonly number[]): Value => ({ ...responses[0], id, case: of, answered_at: `${on}T09:00:00Z`, answers: scores.map((score) => ({ question: "rate", score })) });
const measure = (more: Value = {}): Value => metric("handling-satisfaction", { target: { value: 4.8, direction: "up" }, bands: { breach: 4.5 }, ...more });
const other: Value = { ...question, id: "test-other", reason: "login", product: "test-other-product" };
const december = given([SupportCase, [question, other, complaint]], [Metric, [measure()]],
  [SurveyResponse, [answer("november", "test-question", "2026-11-30", 1), answer("first", "test-question", "2026-12-01", 4), answer("last", "test-other", "2026-12-31", 2, 3), answer("january", "test-question", "2027-01-02", 5), answer("angry", "test-complaint", "2026-12-05", 1)]]);
const figures = (wrote: readonly Value[]) => rows(wrote.filter((v) => "metric" in v), "id", "value", "count");

test("6.5.1.2 in January reads December, the month of the year before, and an answer with two scores counts once", () => {
  const { wrote, ends } = playOn(program, "6.5.1.2", "2027-01-04", december);
  assert.deepEqual(rows(wrote, "id", "value", "count", "period_start", "as_of"), [["handling-satisfaction-2026-12-1", 3.25, 2, "2026-12-01", "2026-12-31"], ["improve-handling-2026-12", undefined, undefined, undefined, undefined]]);
  assert.match(JSON.stringify(wrote[1]), /3\.25 against 4\.5.*billing, login.*test-question\.json.*test-other\.json/);
  assert.equal(ends, "done");
});

test("6.5.1.2 writes nothing twice, and a figure corrected back to what it was is a third reading", () => {
  const first = playOn(program, "6.5.1.2", "2027-01-04", december);
  assert.deepEqual(playOn(program, "6.5.1.2", "2027-01-20", first.after).wrote, []);
  const worse = playOn(program, "6.5.1.2", "2027-01-04", having(first.after, SurveyResponse, answer("first", "test-question", "2026-12-01", 1)));
  assert.deepEqual(figures(worse.wrote), [["handling-satisfaction-2026-12-2", 1.75, 2]]);
  const back = playOn(program, "6.5.1.2", "2027-01-04", having(worse.after, SurveyResponse, answer("first", "test-question", "2026-12-01", 4)));
  assert.deepEqual(figures(back.wrote), [["handling-satisfaction-2026-12-3", 3.25, 2]]);
  assert.match(JSON.stringify(back.wrote[1]), /"improve-handling-2026-12".*3\.25 against 4\.5/);
});

test("6.5.1.2 leaves the reading and the question as they are when one of two answers is taken back", () => {
  const first = playOn(program, "6.5.1.2", "2027-01-04", december), again = playOn(program, "6.5.1.2", "2027-01-04", lacking(first.after, SurveyResponse, "last"));
  assert.deepEqual([again.wrote, again.ends], [[], "done"]);
});

test("6.5.1.2 is done with nobody asked when the score is good or no answer came, and waits while its measure is not there", () => {
  const good = playOn(program, "6.5.1.2", "2027-01-04", having(december, Metric, measure({ bands: { breach: 3 } })));
  assert.deepEqual([figures(good.wrote).length, good.wrote.length, good.ends], [1, 1, "done"]);
  assert.deepEqual(rows([playOn(program, "6.5.1.2", "2026-06-10", december)], "wrote", "ends"), [[[], "done"]]);
  assert.equal(playOn(program, "6.5.1.2", "2027-01-04", given([SupportCase, [question]], [SurveyResponse, [...responses]], [Metric, [metric("complaint-satisfaction")]])).ends, "waits");
});

const yes = (month: string, cites: readonly string[], more: Value = {}): Value => ({ ...decided(`improve-handling-${month}`, "What do we change?", "change the product", cites.map((c) => `support/cases/${c}.json`)), ...more });

test("6.5.1.3 raises one request for each decision, each with the cases that decision cites and never the customer", () => {
  const { wrote, ends } = playOn(program, "6.5.1.3", "2027-01-04", given([SupportCase, [question, other]], [DecisionRecord, [yes("2026-11", ["test-question"]), yes("2026-12", ["test-other"]), yes("2026-10", [], { answer: "leave it" })]]));
  assert.deepEqual(rows(wrote, "id", "basis"), [
    ["wants-product-capability--decision-record--improve-handling-2026-11", ["decision-record/improve-handling-2026-11", "support-case/test-question"]],
    ["wants-product-capability--decision-record--improve-handling-2026-12", ["decision-record/improve-handling-2026-12", "support-case/test-other"]],
  ]);
  assert.match(String(wrote[1]?.["about"]), /login on test-other-product \(1 case\)/);
  assert.doesNotMatch(JSON.stringify(wrote), /test-customer/);
  assert.equal(ends, "done");
});

test("6.5.1.3 asks for the one request back whose yes is gone, and leaves what another element asked for", () => {
  const first = playOn(program, "6.5.1.3", "2027-01-04", given([DecisionRecord, [yes("2026-11", []), yes("2026-12", [])]]));
  const theirs: Value = { ...first.wrote[0], id: "wants-product-capability--decision-record--theirs", from: "3.3.5", basis: ["decision-record/theirs"] };
  const now = having(having(first.after, Request, theirs), DecisionRecord, yes("2026-11", [], { answer: "leave it" }));
  assert.deepEqual(rows([playOn(program, "6.5.1.3", "2027-01-05", now)], "wrote", "asks", "ends"), [[[], ["wants-product-capability--decision-record--improve-handling-2026-11"], "done"]]);
  assert.deepEqual(playOn(program, "6.5.1.3", "2027-01-05", lacking(first.after, DecisionRecord, "improve-handling-2026-11", "improve-handling-2026-12")).asks.length, 2);
});

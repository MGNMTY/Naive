// What the frozen cases of 6.5.2.2 and 6.5.2.3 do not try: several common reasons, another month, and none at all.

import assert from "node:assert/strict";
import { test } from "node:test";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { complaint, metric, question, responses } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { given, having, lacking, playOn, rows } from "../play-activity.ts";
import { program } from "./program.ts";

const TODAY = "2027-01-04";
const about = (reason: string, ...ids: readonly string[]): readonly Value[] => ids.map((id) => ({ ...complaint, id, reason, opened: "2026-12-10T09:00:00Z", resolved: "2026-12-11T09:00:00Z" }));
const december = given([SupportCase, [...about("delivery", "d-1", "d-2", "d-3"), ...about("billing", "b-1", "b-2"), ...about("login", "l-1"), complaint, { ...question, opened: "2026-12-10T09:00:00Z" }]], [Metric, [metric("complaints-by-reason", { min_count: 2 })]]);
const asked = (wrote: readonly Value[]) => rows(wrote.filter((v) => "question" in v), "id", "question").map(([id, q]) => [id, /about (\w+), which (\d)/.exec(String(q))?.slice(1).join(" ")]);

test("6.5.2.2 in January reads the complaints answered in December", () => {
  const on = (day: string, n: number): Value => ({ ...responses[1], id: `answer-${n}`, answered_at: `${day}T09:00:00Z`, answers: [{ question: "rate", score: n }] });
  const records = given([SupportCase, [complaint]], [Metric, [metric("complaint-satisfaction")]], [SurveyResponse, [on("2026-11-30", 5), on("2026-12-01", 1), on("2026-12-31", 2), on("2027-01-01", 5)]]);
  const { wrote, after, ends } = playOn(program, "6.5.2.2", TODAY, records);
  assert.deepEqual(rows(wrote, "id", "value", "count"), [["complaint-satisfaction-2026-12-1", 1.5, 2]]);
  assert.deepEqual([playOn(program, "6.5.2.2", TODAY, after).wrote, ends], [[], "done"]);
});

test("6.5.2.3 counts each reason and opens a question for each that enough complaints share, once", () => {
  const { wrote, after, ends } = playOn(program, "6.5.2.3", TODAY, december);
  assert.deepEqual(rows(wrote.filter((v) => "metric" in v), "id", "entity", "value"), [["complaints-by-reason-2026-12-billing-1", "billing", 2], ["complaints-by-reason-2026-12-delivery-1", "delivery", 3], ["complaints-by-reason-2026-12-login-1", "login", 1]]);
  assert.deepEqual(asked(wrote), [["common-complaint-2026-12-billing", "billing 2"], ["common-complaint-2026-12", "delivery 3"]]);
  assert.deepEqual([playOn(program, "6.5.2.3", "2027-01-30", after).wrote, ends], [[], "done"]);
});

test("6.5.2.3 never turns a question that was asked into one about other complaints", () => {
  const first = playOn(program, "6.5.2.3", TODAY, december), more = having(first.after, SupportCase, ...about("billing", "b-3", "b-4", "b-5"));
  assert.deepEqual(asked(playOn(program, "6.5.2.3", TODAY, more).wrote), [["common-complaint-2026-12-billing", "billing 5"]]);
  const taken = having(first.after, DecisionRecord, { ...first.wrote.find((v) => v["id"] === "common-complaint-2026-12"), status: "decided", answer: "leave it" });
  assert.deepEqual(asked(playOn(program, "6.5.2.3", TODAY, having(taken, SupportCase, ...about("login", "l-2", "l-3", "l-4", "l-5"))).wrote), [["common-complaint-2026-12-login", "login 5"]]);
});

test("6.5.2.3 corrects both reasons when a complaint moves between them, and leaves them when one is taken back", () => {
  const first = playOn(program, "6.5.2.3", TODAY, december);
  const moved = playOn(program, "6.5.2.3", TODAY, having(first.after, SupportCase, ...about("login", "d-3")));
  assert.deepEqual(rows(moved.wrote.filter((v) => "metric" in v), "id", "value"), [["complaints-by-reason-2026-12-delivery-2", 2], ["complaints-by-reason-2026-12-login-2", 2]]);
  assert.deepEqual(asked(moved.wrote), [["common-complaint-2026-12-login", "login 2"], ["common-complaint-2026-12", "delivery 2"]]);
  const back = playOn(program, "6.5.2.3", TODAY, lacking(first.after, SupportCase, "d-3"));
  assert.deepEqual([back.wrote, back.ends], [[], "done"]);
});

test("6.5.2.3 is done with nobody asked in a month with no complaint", () => {
  assert.deepEqual(rows([playOn(program, "6.5.2.3", "2026-09-04", december)], "wrote", "ends"), [[[], "done"]]);
});

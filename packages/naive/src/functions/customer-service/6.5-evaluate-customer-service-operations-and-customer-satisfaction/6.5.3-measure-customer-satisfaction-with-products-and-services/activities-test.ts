// What the frozen cases of 6.5.3.4 and 6.5.3.5 do not try: several products, another month, and a corrected figure.

import assert from "node:assert/strict";
import { test } from "node:test";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { metric, reading, responses } from "../../silent-activities/given.ts";
import { patched, type Value } from "../../silent-activities/shape.ts";
import { given, having, playOn, rows } from "../play-activity.ts";
import { program } from "./program.ts";

const TODAY = "2027-01-04";
const said = (id: string, product: string | null, on: string, score: number, text?: string): Value =>
  patched(responses[0]!, { id, product, answered_at: `${on}T09:00:00Z`, answers: [{ question: "rate", score }, ...(text ? [{ question: "why", text }] : [])] });
const measure = metric("product-satisfaction", { target: { value: 4, direction: "up" }, bands: { breach: 3 } });
const december = given([Metric, [measure]], [SurveyResponse, [
  said("a-1", "lamp", "2026-12-01", 2, "It flickers"), said("a-2", "lamp", "2026-12-31", 1), said("a-3", "chair", "2026-12-15", 5, "I love it"), said("a-4", "stool", "2026-12-15", 1, "It wobbles"),
  said("a-5", null, "2026-12-15", 1, "No product"), said("a-6", "lamp", "2026-11-30", 5, "Last month"),
]]);

test("6.5.3.4 in January reads December for each product, and an answer that names none counts for none", () => {
  const { wrote, after, ends } = playOn(program, "6.5.3.4", TODAY, december);
  assert.deepEqual(rows(wrote, "id", "entity", "value", "count"), [["product-satisfaction-2026-12-chair-1", "chair", 5, 1], ["product-satisfaction-2026-12-lamp-1", "lamp", 1.5, 2], ["product-satisfaction-2026-12-stool-1", "stool", 1, 1]]);
  assert.deepEqual([playOn(program, "6.5.3.4", TODAY, after).wrote, ends], [[], "done"]);
});

test("6.5.3.5 asks for each product past the line, in the words of its own customers of that month, and names no customer", () => {
  const { wrote, after, ends } = playOn(program, "6.5.3.5", TODAY, playOn(program, "6.5.3.4", TODAY, december).after);
  assert.deepEqual(rows(wrote, "id", "basis"), [
    ["wants-product-capability--metric-reading--product-satisfaction-2026-12-lamp-1", ["metric-reading/product-satisfaction-2026-12-lamp-1", "survey-response/a-1"]],
    ["wants-product-capability--metric-reading--product-satisfaction-2026-12-stool-1", ["metric-reading/product-satisfaction-2026-12-stool-1", "survey-response/a-4"]],
  ]);
  assert.match(String(wrote[0]?.["about"]), /lamp was 1\.5 against 3 .*"It flickers"/);
  assert.doesNotMatch(JSON.stringify(wrote), /Last month|It wobbles.*It flickers|test-customer/);
  assert.deepEqual([playOn(program, "6.5.3.5", TODAY, after).wrote, ends], [[], "done"]);
});

test("6.5.3.5 asks again on a corrected figure, and a person is asked to withdraw the request on the old one", () => {
  const first = playOn(program, "6.5.3.5", TODAY, playOn(program, "6.5.3.4", TODAY, december).after);
  const again = playOn(program, "6.5.3.5", TODAY, playOn(program, "6.5.3.4", TODAY, having(first.after, SurveyResponse, said("a-2", "lamp", "2026-12-31", 3))).after);
  assert.deepEqual(rows(again.wrote, "id"), [["wants-product-capability--metric-reading--product-satisfaction-2026-12-lamp-2"]]);
  assert.deepEqual(again.asks, ["wants-product-capability--metric-reading--product-satisfaction-2026-12-lamp-1"]);
});

test("6.5.3.5 goes by the newest figure that was measured, and by which way is better", () => {
  const read = (id: string, on: string, value: number, more: Value = {}): Value => reading(id, "product-satisfaction", value, { entity: "lamp", as_of: on, period_start: `${on.slice(0, 7)}-01`, ...more });
  const records = given([Metric, [measure]], [MetricReading, [read("new", "2026-12-31", 4), read("old", "2026-11-30", 1), read("plan", "2027-01-31", 1, { scenario: "budget" })]]);
  assert.deepEqual(rows([playOn(program, "6.5.3.5", TODAY, records)], "wrote", "ends"), [[[], "done"]]);
  assert.equal(playOn(program, "6.5.3.5", TODAY, having(records, Metric, { ...measure, target: { value: 1, direction: "down" } })).wrote.length, 1);
});

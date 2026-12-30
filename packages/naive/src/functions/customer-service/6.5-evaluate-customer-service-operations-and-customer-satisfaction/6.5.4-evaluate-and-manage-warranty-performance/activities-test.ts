// What the frozen cases of 6.5.4.2 to 6.5.4.4 do not try: several products and claims, another month, and good figures.

import assert from "node:assert/strict";
import { test } from "node:test";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { claim, decided, metric, product, question, reading, sale } from "../../silent-activities/given.ts";
import { patched, type Value } from "../../silent-activities/shape.ts";
import { given, having, lacking, playOn, rows } from "../play-activity.ts";
import { program } from "./program.ts";

const TODAY = "2027-01-04";
const said = (id: string, answer: string, on: string): Value => ({ ...decided(id, "Is the claim covered?", answer, []), decided_at: `${on}T09:00:00Z` });
const came = (id: string, on: string, of: string): Value => ({ ...claim, id, product: of, opened: `${on}T09:00:00Z` });
const sold = (id: string, on: string, status: string, ...lines: readonly (readonly [string, number])[]): Value => ({ ...sale, id, issue_date: on, status, lines: lines.map(([of, quantity], n) => ({ id: `l-${n}`, description: "Test line", product: of, quantity })) });
const december = given(
  [Metric, [metric("warranty-claims-approved"), metric("warranty-claims")]],
  [DecisionRecord, [said("warranty-claim-a", "approve", "2026-12-01"), said("warranty-claim-b", "reject", "2026-12-31"), said("warranty-claim-c", "reject", "2026-12-20"), said("warranty-claim-d", "approve", "2027-01-02"), said("another-decision", "approve", "2026-12-20")]],
  [SupportCase, [came("a", "2026-12-01", "lamp"), came("b", "2026-12-31", "lamp"), came("old", "2026-11-30", "lamp"), { ...question, opened: "2026-12-05T09:00:00Z", product: "chair" }]],
  [SalesOrder, [sold("s-1", "2026-05-01", "settled", ["lamp", 10], ["chair", 4]), sold("s-2", "2026-12-31", "issued", ["lamp", 5]), sold("s-3", "2027-01-02", "issued", ["lamp", 100]), sold("s-4", "2026-06-01", "void", ["lamp", 100]), sold("s-5", "2026-06-01", "draft", ["stool", 1])]],
);
const read = (wrote: readonly Value[]) => rows(wrote, "id", "value", "count");

test("6.5.4.2 in January reads December: the claims decided then, and each product sold by the end of it", () => {
  const { wrote, after, ends } = playOn(program, "6.5.4.2", TODAY, december);
  assert.deepEqual(read(wrote), [["warranty-claims-approved-2026-12-1", 0.33, 3], ["warranty-claims-2026-12-chair-1", 0, 4], ["warranty-claims-2026-12-lamp-1", 2, 15]]);
  assert.deepEqual([playOn(program, "6.5.4.2", TODAY, after).wrote, ends], [[], "done"]);
});

test("6.5.4.2 corrects both products when a claim names another one, and leaves the figures when a claim is taken back", () => {
  const first = playOn(program, "6.5.4.2", TODAY, december).after;
  assert.deepEqual(read(playOn(program, "6.5.4.2", TODAY, having(first, SupportCase, came("b", "2026-12-31", "chair"))).wrote), [["warranty-claims-2026-12-chair-2", 1, 4], ["warranty-claims-2026-12-lamp-2", 1, 15]]);
  assert.deepEqual(playOn(program, "6.5.4.2", TODAY, lacking(first, SupportCase, "b")).wrote, []);
});

test("6.5.4.2 gives no product a figure while a claim names none, and reads only the measure that is in use", () => {
  const unnamed = patched(came("c", "2026-12-10", "lamp"), { product: null });
  assert.deepEqual(read(playOn(program, "6.5.4.2", TODAY, having(december, SupportCase, unnamed)).wrote), [["warranty-claims-approved-2026-12-1", 0.33, 3]]);
  assert.equal(playOn(program, "6.5.4.2", TODAY, having(december, Metric, metric("warranty-claims-approved", { status: "retired" }))).wrote.length, 2);
});

const line = metric("warranty-claims-approved", { target: { value: 0.9, direction: "up" }, bands: { breach: 0.5 } });
const share = (id: string, month: string, value: number): Value => reading(id, "warranty-claims-approved", value, { as_of: `${month}-28`, period_start: `${month}-01` });

test("6.5.4.3 asks about the newest month alone, and asks nobody when that one is good", () => {
  const records = given([Metric, [line]], [MetricReading, [share("november", "2026-11", 0.2), share("december", "2026-12", 0.4)]]);
  const { wrote, after, ends } = playOn(program, "6.5.4.3", TODAY, records);
  assert.deepEqual([rows(wrote, "id"), ends, playOn(program, "6.5.4.3", TODAY, after).wrote], [[["warranty-handling-2026-12"]], "done", []]);
  assert.deepEqual(rows([playOn(program, "6.5.4.3", TODAY, having(records, MetricReading, share("december", "2026-12", 0.8)))], "wrote", "asks", "ends"), [[[], [], "done"]]);
});

const none = (id: string, of: string, more: Value = {}): Value => reading(id, "warranty-claims", 0, { entity: of, count: 40, ...more });
const goods = given([Product, ["lamp", "chair", "stool", "table"].map((id) => ({ ...product, id, name: `Test ${id}`, ...(id === "table" ? { status: "retired" } : {}) }))],
  [MetricReading, [none("r-lamp", "lamp"), none("r-chair", "chair"), none("r-stool", "stool", { value: 3 }), none("r-table", "table")]]);

test("6.5.4.4 asks about each product on sale that nobody claims on", () => {
  const { wrote, after, ends } = playOn(program, "6.5.4.4", TODAY, goods);
  assert.deepEqual([rows(wrote, "id").flat().toSorted(), ends, playOn(program, "6.5.4.4", TODAY, after).wrote], [["warranty-waste-chair", "warranty-waste-lamp"], "done", []]);
});

test("6.5.4.3 and 6.5.4.4 ask to withdraw only their own question, and only the one whose grounds are gone", () => {
  const theirs: Value = { id: "test-theirs", question: "Test question?", status: "open", options: ["yes", "no"] };
  const open = having(playOn(program, "6.5.4.4", TODAY, goods).after, DecisionRecord, theirs);
  assert.deepEqual(playOn(program, "6.5.4.4", TODAY, open).asks, []);
  assert.deepEqual(playOn(program, "6.5.4.4", TODAY, lacking(open, Product, "lamp")).asks, ["warranty-waste-lamp"]);
  assert.deepEqual(playOn(program, "6.5.4.4", TODAY, lacking(open, MetricReading, "r-chair")).asks, ["warranty-waste-chair"]);
  const asked = having(playOn(program, "6.5.4.3", TODAY, given([Metric, [line]], [MetricReading, [share("december", "2026-12", 0.4)]])).after, DecisionRecord, theirs);
  assert.deepEqual(playOn(program, "6.5.4.3", TODAY, lacking(asked, MetricReading, "december")).asks, ["warranty-handling-2026-12"]);
});

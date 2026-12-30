// Tests two rules the code of process group 3.3 settles, on records made here: which groups a packaging test is held
// against, and what waits beside an answer about spending once the plan is back at the sum a person agreed to.
//
//   node packages/naive/src/functions/marketing-and-sales/3.3-develop-and-manage-marketing-plans/what-code-settles-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { toProposeAgain } from "./3.3.2-establish-marketing-budgets/3.3.2.4-determine-projected-roi-for-marketing-investment/spending-question.ts";
import { specification as spending } from "./3.3.2-establish-marketing-budgets/3.3.2.4-determine-projected-roi-for-marketing-investment/what-it-writes.ts";
import { toOpen } from "./3.3.7-develop-and-manage-packaging-strategy/3.3.7.2-test-packaging-options/what-the-tests-showed.ts";
import { specification as trials } from "./3.3.7-develop-and-manage-packaging-strategy/3.3.7.2-test-packaging-options/what-it-writes.ts";

type Row = { readonly record: RecordHandle; readonly id: string; readonly value: Readonly<Record<string, unknown>> };
const factsOf = (rows: readonly Row[]): Facts => {
  const records = new Map<string, { id: string; value: Record<string, unknown> }[]>();
  for (const { record, id, value } of rows) records.set(placeOf(record), [...(records.get(placeOf(record)) ?? []), { id, value: { ...value } }]);
  return { records, today: "2026-03-02" } as unknown as Facts;
};
const over = (rows: readonly Row[], type: RecordHandle, set: Readonly<Record<string, unknown>>): readonly Row[] => rows.map((r) => (r.record.id === type.id ? { ...r, value: { ...r.value, ...set } } : r));

void test("a packaging test is held against the groups its options name, and against no other when those are gone", () => {
  const others: Row = { record: Segment, id: "test-hosts", value: { id: "test-hosts", name: "Test hosts", definition: "People who bring test soap when they visit", status: "active" } };
  const aimed = (segment: string) => ({ candidates: [{ id: "gift-box", label: "A box", patch: [{ file: "sales/price-lists/test-prices.json", field: "packages", value: [{ line: "test-gift-box", segment }] }] }, { id: "single-bar", label: "A band" }] });
  const groups = (rows: readonly Row[]): readonly unknown[] => (toOpen(factsOf([...rows, others]))[0]?.inputs["segments"] as readonly { readonly ref: string }[]).map((s) => s.ref);
  const rows = trials.example.business;
  assert.deepEqual(groups(over(rows, DecisionRecord, aimed("test-gift-buyers"))), ["segment/test-gift-buyers"]);
  assert.deepEqual(groups(over(over(rows, DecisionRecord, aimed("test-gift-buyers")), Segment, { status: "retired" })), []);
  assert.deepEqual(groups(rows), ["segment/test-gift-buyers", "segment/test-hosts"]);
});

void test("an answer beside an agreed sum goes when the plan is back at that sum", () => {
  const [asked] = spending.example.leaves, agreed = { status: "decided", answer: "Spend what the plan asks for" };
  assert.ok(asked);
  const at = (value: number, more: Readonly<Record<string, unknown>> = {}) => toProposeAgain(factsOf([...over(spending.example.business, MarketingPlan, { budget_request: { value, currency: "USD" } }), { ...asked, value: { ...asked.value, ...agreed, ...more } }]));
  const [raised] = at(900);
  assert.deepEqual((raised?.value["proposed"] as { readonly options: readonly string[] }).options, ["Keep to the 600 USD that was agreed", "Spend the 900 USD the plan now asks for"]);
  const [back] = at(600, { proposed: raised?.value["proposed"] });
  assert.ok(back && !("proposed" in back.value), "what waited is taken away");
  assert.deepEqual(at(600), []);
});

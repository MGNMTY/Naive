// Tests what the code of process group 3.2 sends back to a worker, on records made here: a target price that loses money,
// a promise or a goal cited without its words, and a set of pricing rules that does not say plainly that it gives no
// discount. It also holds which survey answers a worker is shown when there are many.
//
//   node packages/naive/src/functions/marketing-and-sales/3.2-develop-marketing-strategy/what-code-sends-back-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { LoyaltyProgram } from "../../../records/types/loyalty-program.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { specification as targets } from "./3.2.3-define-pricing-strategy/3.2.3.3-establish-pricing-targets/what-it-writes.ts";
import { setTargets } from "./3.2.3-define-pricing-strategy/3.2.3.3-establish-pricing-targets/pricing-targets.ts";
import { makeCase } from "./3.2.3-define-pricing-strategy/3.2.3.4-approve-pricing-strategies-policies-and-targets/pricing-case.ts";
import { specification as approval } from "./3.2.3-define-pricing-strategy/3.2.3.4-approve-pricing-strategies-policies-and-targets/what-it-writes.ts";
import { discountOf } from "./3.2.3-define-pricing-strategy/pricing-question.ts";
import { changeTasks } from "./3.2.7-design-and-manage-customer-loyalty-program/3.2.7.4-monitor-customer-loyalty-program-benefits-to-the-enterprise-and-the-customer/loyalty-change.ts";
import { specification as loyalty } from "./3.2.7-design-and-manage-customer-loyalty-program/3.2.7.4-monitor-customer-loyalty-program-benefits-to-the-enterprise-and-the-customer/what-it-writes.ts";

type Row = { readonly record: RecordHandle; readonly id: string; readonly value: Readonly<Record<string, unknown>> };
const factsOf = (rows: readonly Row[]): Facts => {
  const records = new Map<string, { id: string; value: Record<string, unknown> }[]>();
  for (const { record, id, value } of rows) records.set(placeOf(record), [...(records.get(placeOf(record)) ?? []), { id, value: { ...value } }]);
  return { records, today: "2026-03-02" } as unknown as Facts;
};
const over = (rows: readonly Row[], type: RecordHandle, set: Readonly<Record<string, unknown>>): readonly Row[] => rows.map((r) => (r.record.id === type.id ? { ...r, value: { ...r.value, ...set } } : r));

void test("a target price that loses money goes back, also when no tested price keeps to the rules", () => {
  const losing = factsOf(over(targets.example.business, ValidationPricing, { points: [{ name: "Loaf", amount: 5, cost: 6, currency: "USD" }] })), [kept] = targets.example.leaves;
  assert.ok(kept);
  const line = (projected: string) => ({ id: kept.id, value: { ...kept.value, outcomes: [{ id: "test-bread", projected, evidence: ["validation-pricing"] }, ...(kept.value["outcomes"] as readonly { readonly id: string }[]).filter((o) => o.id === "test-class")] } });
  assert.match(setTargets.refuse?.(line("Test bread aims for 5 USD a loaf"), losing, []) ?? "", /aims for 5, which keeps too little over a cost of 6/);
  assert.equal(setTargets.refuse?.(line("No price to aim for: Test bread costs 6 USD a loaf, and no tested price covers that"), losing, []), null);
});

void test("a reason that rests on a goal names the field it quotes", () => {
  const f = factsOf([...approval.example.business]), [kept] = approval.example.leaves;
  assert.ok(kept);
  type Cited = { readonly citations: readonly { readonly ref: string; readonly locator?: string }[] };
  const goal = approval.example.business.find((r) => r.record.id === Goal.id)?.id, bare = (kept.value["reasons"] as readonly Cited[]).map((r) => ({ ...r, citations: r.citations.map((c) => (c.ref === goal ? { ref: c.ref } : c)) }));
  assert.equal(makeCase.refuse?.({ id: kept.id, value: { ...kept.value } }, f, []), null);
  assert.match(makeCase.refuse?.({ id: kept.id, value: { ...kept.value, reasons: bare } }, f, []) ?? "", /does not name the field it quotes/);
});

void test("a set of rules gives no discount only when it says so", () => {
  assert.equal(discountOf({ label: "No discount is given until costs are known." }), 0);
  assert.equal(discountOf({ label: "No other discount is given." }), 0);
  assert.equal(discountOf({ label: "A discount is given to friends." }), undefined);
  assert.equal(discountOf({ label: "No discount goes over 10 percent." }), 0.1);
});

void test("a worker is shown the latest survey answers, whatever order they are kept in", () => {
  const days = Array.from({ length: 61 }, (_, n) => new Date(Date.UTC(2026, 0, 1 + n)).toISOString()).toReversed(), answer = loyalty.example.business.find((r) => r.record.id === SurveyResponse.id);
  assert.ok(answer);
  const many = days.map((answered_at, n) => ({ ...answer, id: `test-answer-${n}`, value: { ...answer.value, id: `test-answer-${n}`, answered_at } }));
  const f = factsOf([...loyalty.example.business.filter((r) => r.record.id === LoyaltyProgram.id || r.record.id === SalesOrder.id), ...many]);
  const [brief] = changeTasks["3.2.7.4.N3"]?.each?.(f) ?? [], shown = (brief?.inputs["answers"] ?? []) as readonly { readonly id: string }[];
  assert.equal(shown.length, 60);
  assert.ok(!shown.some((s) => s.id === "test-answer-60"), "the oldest answer is the one left out");
});

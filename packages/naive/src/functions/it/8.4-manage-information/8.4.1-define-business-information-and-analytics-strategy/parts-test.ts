// Which records the work of 8.4.1's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { dataGoals, dataRequestAnswers } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const request = (id: string, more: Rec["value"]): Rec => ({ id, value: { kind: "access", status: "submitted", ...more } });

test("a question is raised for each request to use records, with that request and the rules in force only", () => {
  const read = readOf({
    [ServiceRequest.id]: [request("one", {}), request("laptop", { kind: "equipment" }), request("leaver", { access_action: "remove" }), request("two", { kind: "information" }), request("dropped", { status: "cancelled" }), request("answered-by-a-rule", { status: "approved" })],
    [Policy.id]: [{ id: "in-force", value: { status: "approved", effective_from: "2026-01-01" } }, { id: "draft", value: { status: "draft" } }, { id: "not-yet", value: { status: "approved", effective_from: "2026-04-01" } }],
  });
  const items = dataRequestAnswers[1].parts[DecisionRecord.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ServiceRequest.id), linksTo(i, Policy.id)]), [["data-use-one", ["one"], ["in-force"]], ["data-use-two", ["two"], ["in-force"]]]);
});

test("an answered request keeps the question it was answered by", () => {
  const read = readOf({ [ServiceRequest.id]: [request("one", { status: "rejected" })] }), items = dataRequestAnswers[1].parts[DecisionRecord.id]!.items;
  assert.deepEqual(items(read, none), []);
  assert.deepEqual(items(read, { ...none, records: new Map([[placeOf(DecisionRecord), [{ id: "data-use-one", value: {} }]]]) }).map((i) => i.about), ["data-use-one"]);
});

test("a last day after today allows the request, and today turns it down", () => {
  const yes = dataRequestAnswers[1].parts[ServiceRequest.id]!.yes!;
  assert.deepEqual(["2026-03-03", "2026-03-02"].map((access_ends) => yes(request("one", { access_ends }), none, "test-founder")["status"]), ["approved", "rejected"]);
});

test("a goal is drafted for each need on the data that stands, and one for guarding data on its way", () => {
  const need = (id: string, more: Rec["value"]): Rec => ({ id, value: { statement: "test value", derives_from: ["grow/customers-kept"], ...more } });
  const read = readOf({
    [Requirement.id]: [need("ours", { constrains: ["it"] }), need("for-all", { derives_from: ["save"] }), need("of-finance", { constrains: ["finance"] }), need("dropped", { status: "deleted" })],
    [Metric.id]: [{ id: "kept", value: { goal: "grow", status: "active" } }, { id: "spent", value: { goal: "save", status: "active" } }, { id: "no-goal", value: {} }, { id: "old", value: { status: "retired" } }],
    [VentureDataModel.id]: [{ id: "now", value: { status: "approved" } }, { id: "old", value: { status: "superseded" } }],
  });
  const items = dataGoals[1].parts[Goal.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Requirement.id), linksTo(i, Metric.id), linksTo(i, VentureDataModel.id)]), [
    ["data-goal-for-ours", ["ours"], ["kept", "no-goal"], ["now"]], ["data-goal-for-for-all", ["for-all"], ["spent", "no-goal"], ["now"]], ["data-guarded-between-systems", [], [], ["now"]],
  ]);
  assert.deepEqual(dataGoals[1].parts[Goal.id]!.items(readOf({}), none).map((i) => i.about), ["data-goal-of-the-founder", "data-guarded-between-systems"]);
});

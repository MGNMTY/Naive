// Which records the work of 8.3.1's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import type { Writing } from "../../writing.ts";
import { aims, duties, owners, resilience, risks } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const itemsOf = (a: readonly [Writing, How], type: string, all: Readonly<Record<string, readonly Rec[]>>): readonly Item[] => a[1].parts[type]!.items(readOf(all), none);
const shown = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("a person is asked who answers for each open risk to the systems, each beside its own system", () => {
  const items = itemsOf(owners, Risk.id, {
    [Risk.id]: [
      rec("names-a-system", { status: "open", category: "security", related: ["it/configuration-items/two"] }), rec("names-none", { status: "open", category: "operational" }),
      rec("closed", { status: "closed", category: "security" }), rec("about-a-lease", { status: "open", category: "legal", related: ["facilities/leases/test-lease"] }), rec("about-money", { status: "open", category: "financial" }),
    ],
    [ConfigurationItem.id]: [rec("one"), rec("two"), rec("gone", { status: "retired" })],
  });
  assert.deepEqual(items.map((i) => [i.about, shown(i, ConfigurationItem.id)]), [["owner-of-names-a-system", ["two"]], ["owner-of-names-none", ["one", "two"]]]);
});

test("duties of one kind share an aim due on the first of their days, and a duty that never falls on a system has none", () => {
  const items = itemsOf(aims, Goal.id, { [Obligation.id]: [
    rec("late", { kind: "notice", due_date: "2026-09-01", owner: "test-b" }), rec("early", { kind: "notice", due_date: "2026-05-01", owner: "test-a" }), rec("alone", { kind: "other", due_date: "2026-06-01", owner: "test-a" }),
    rec("tax", { kind: "tax", due_date: "2026-04-01" }), rec("not-ours", { kind: "report", status: "not-applicable" }), rec("over", { kind: "report", status: "met", recurrence: "once" }),
  ] });
  assert.deepEqual(items.map((i) => [i.about, shown(i, Obligation.id), i.settled?.["due"], i.settled?.["owner"]]), [["aim-of-notice-duties", ["early", "late"], "2026-05-01", "test-a"], ["aim-of-alone", ["alone"], "2026-06-01", "test-a"]]);
});

test("a risk is asked for each thing that could go wrong with a system, and for no other", () => {
  const items = itemsOf(risks, Risk.id, {
    [ConfigurationItem.id]: [
      rec("old", { criticality: "low", support_ends: "2026-08-01", capacity_limit: { value: 1, unit: "test value" } }), rec("later", { criticality: "low", support_ends: "2028-01-01" }),
      rec("vital", { criticality: "high" }), rec("broke", { criticality: "high" }), rec("gone", { status: "retired", criticality: "high" }),
    ],
    [Incident.id]: [rec("known", { kind: "service", cause: "test value", configuration_items: ["broke"] }), rec("unexplained", { kind: "service", configuration_items: ["vital"] }), rec("elsewhere", { kind: "delivery", cause: "test value" }), rec("on-the-gone", { kind: "service", cause: "test value", configuration_items: ["gone"] })],
  });
  assert.deepEqual(items.map((i) => [i.about, shown(i, ConfigurationItem.id), shown(i, Incident.id)]), [["old-no-more-fixes", ["old"], []], ["old-full", ["old"], []], ["vital-down", ["vital"], ["unexplained"]], ["known-again", ["broke"], ["known"]]]);
  assert.equal("capacity_limit" in items[0]!.from[0]![1][0]!.value, false);
});

test("a gap is reported for a way in nobody can go round, for one nobody checked, and for a system that names no need", () => {
  const dependencies = [{ id: "login", what: "test value", single_point: true }, { id: "unchecked", what: "test value" }, { id: "doubled", what: "test value", single_point: false }];
  const all = { [Risk.id]: [rec("mine", { status: "open", category: "security" }), rec("other", { status: "open", category: "security" })], [ConfigurationItem.id]: [rec("whole", { depends_on: ["login"] }), rec("silent")] };
  const planned = itemsOf(resilience, AuditFinding.id, { ...all, [ContinuityPlan.id]: [rec("plan", { risks: ["mine"], dependencies })] });
  assert.deepEqual(planned.map((i) => i.about), ["second-way-in-plan-login", "second-way-in-plan-unchecked", "what-silent-needs"]);
  assert.deepEqual(shown(planned[0]!, Risk.id), ["mine"]);
  assert.deepEqual(planned[0]!.from[0]![1][0]!.value["dependencies"], [dependencies[0]]);
  assert.deepEqual(itemsOf(resilience, AuditFinding.id, all).map((i) => i.about), ["no-plan-to-come-back", "what-silent-needs"]);
  const outOfForce = (updated: string): readonly string[] => itemsOf(resilience, AuditFinding.id, { ...all, [ContinuityPlan.id]: [rec("plan", { status: "retired", updated })] }).map((i) => i.about);
  assert.deepEqual([outOfForce("2026-02-01"), outOfForce("2025-02-01")], [["what-silent-needs"], ["no-plan-to-come-back", "what-silent-needs"]]);
});

test("duties are asked for by each kind of data, each outside system that gets facts about people, and each agreement that binds us", () => {
  const term = (id: string, more: object = {}): object => ({ id, kind: "obligation", text: "test value", ...more });
  const items = itemsOf(duties, Obligation.id, {
    [ConfigurationItem.id]: [rec("a", { data_class: "restricted" }), rec("b", { data_class: "restricted" }), rec("c"), rec("gone", { data_class: "public", status: "retired" })],
    [Connection.id]: [rec("gets-names", { personal_data: [{ what: "test value" }] }), rec("gets-none", { personal_data: [] }), rec("undescribed"), rec("cut-off", { status: "revoked" })],
    [Contract.id]: [rec("binds-us", { terms: [term("ours"), term("theirs", { on: "them" }), term("may", { kind: "permission" })] }), rec("binds-them", { terms: [term("theirs", { on: "them" })] }), rec("unread", { terms: [] }), rec("draft", { status: "draft", terms: [term("ours")] })],
  });
  assert.deepEqual(items.map((i) => i.about), ["law-on-restricted-data", "law-on-unknown-data", "law-on-data-sent-to-gets-names", "law-on-data-sent-to-undescribed", "promises-in-binds-us", "promises-in-unread"]);
  assert.deepEqual(shown(items[0]!, ConfigurationItem.id), ["a", "b"]);
  assert.deepEqual(items[4]!.from[0]![1][0]!.value["terms"], [term("ours")]);
});

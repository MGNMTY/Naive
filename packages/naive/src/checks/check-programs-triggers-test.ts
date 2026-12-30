// The typed triggers and the static trigger cycle check (B15 run lifecycle 8.3, model TriggerCycle.tla and its three
// configs). Build spec typed-triggers, written before the bodies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readSchema } from "../records/index.ts";
import { elementId } from "../core/element-id.ts";
import { activity, process, task, unchecked, unwritten, type Program, type ProgramTrigger } from "../engine/program/program.ts";
import { allPrograms } from "../functions/programs.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { routes } from "../records/routes/routes.ts";
import { Artifact } from "../records/types/artifact.record.ts";
import { Bet } from "../records/types/bet.record.ts";
import { BillOfMaterials } from "../records/types/bill-of-materials.record.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Campaign } from "../records/types/campaign.record.ts";
import { Connection } from "../records/types/connection.record.ts";
import { CorrectiveAction } from "../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { FinancialStatement } from "../records/types/financial-statement.record.ts";
import { FixedAsset } from "../records/types/fixed-asset.record.ts";
import { Forecast } from "../records/types/forecast.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { Handoff } from "../records/types/handoff.record.ts";
import { HazardousSubstance } from "../records/types/hazardous-substance.record.ts";
import { Interaction } from "../records/types/interaction.record.ts";
import { Invoice } from "../records/types/invoice.record.ts";
import { JournalEntry } from "../records/types/journal-entry.record.ts";
import { Lease } from "../records/types/lease.record.ts";
import { MetricReading } from "../records/types/metric-reading.record.ts";
import { Obligation } from "../records/types/obligation.record.ts";
import { Policy } from "../records/types/policy.record.ts";
import { ProductRegistration } from "../records/types/product-registration.record.ts";
import { ProductionOrder } from "../records/types/production-order.record.ts";
import { Recall } from "../records/types/recall.record.ts";
import { RecallHolder } from "../records/types/recall-holder.record.ts";
import { Request } from "../records/types/request.record.ts";
import { ReturnAuthorisation } from "../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../records/types/returned-item.record.ts";
import { SalesOrder } from "../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../records/types/service-offer.record.ts";
import { ServiceRun } from "../records/types/service-run.record.ts";
import { ServiceSystem } from "../records/types/service-system.record.ts";
import { Supplier } from "../records/types/supplier.record.ts";
import { SupplierRecoveryClaim } from "../records/types/supplier-recovery-claim.record.ts";
import { SupportCase } from "../records/types/support-case.record.ts";
import { triggerCycles, typeOfPlace } from "./check-programs.ts";

const listens = (type: RecordHandle): ProgramTrigger => ({ kind: "record-state", type, state: "created" });
const monthly: ProgramTrigger = { kind: "schedule", every: "monthly" };
/** A program that starts on `triggers` and writes `writes`; with `person`, one of its tasks asks a person. */
const prog = (id: string, triggers: readonly ProgramTrigger[], writes: readonly RecordHandle[], person = false): Program =>
  process({ id: elementId(id), level: 3 }, {
    activities: {
      [`${id}.N1`]: activity({
        title: "a", entry: unwritten, exit: unchecked,
        tasks: person ? { [`${id}.N1.N1`]: task.person({ title: "sign", reads: [], writes: "strategy/goals", asks: { id: "p", text: "Sign?" }, confirm: {} }) } : {},
      }),
    },
    triggers,
    writes,
  });

test("tc-design: a to b to c to a by record-state triggers is a cycle, named from the lowest id", () => {
  const a = prog("9.1.1", [listens(Forecast)], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal]), c = prog("9.1.3", [listens(Goal)], [Forecast]);
  assert.deepEqual(triggerCycles([c, a, b]), [["9.1.1", "9.1.2", "9.1.3"]]);
});
test("tc-acyclic: a to b to c is no cycle", () => {
  const a = prog("9.1.1", [{ kind: "request" }], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal]), c = prog("9.1.3", [listens(Goal)], [Forecast]);
  assert.deepEqual(triggerCycles([a, b, c]), []);
});
test("a loop through a schedule trigger is broken: c starts on the clock, not on what b writes", () => {
  const a = prog("9.1.1", [listens(Forecast)], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal]), c = prog("9.1.3", [monthly], [Forecast]);
  assert.deepEqual(triggerCycles([a, b, c]), []);
});
test("a loop through a person step is broken: b's writes wait on a person, so b starts nothing by itself", () => {
  const a = prog("9.1.1", [listens(Forecast)], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal], true), c = prog("9.1.3", [listens(Goal)], [Forecast]);
  assert.deepEqual(triggerCycles([a, b, c]), []);
  assert.deepEqual(triggerCycles([a, prog("9.1.2", [listens(Budget)], [Goal]), c]), [["9.1.1", "9.1.2", "9.1.3"]]);
});
test("a self loop is no cycle: a program's own writes do not start it again, and a program on two cycles names both", () => {
  assert.deepEqual(triggerCycles([prog("9.1.1", [listens(Bet)], [Bet])]), []);
  const two = [
    prog("9.1.1", [listens(Forecast)], [Budget]), prog("9.1.2", [listens(Budget)], [Forecast]),
    prog("9.1.3", [listens(Goal)], [Handoff]), prog("9.1.4", [listens(Handoff)], [Goal]), prog("9.1.5", [listens(Budget)], [Bet]),
  ];
  assert.deepEqual(triggerCycles(two), [["9.1.1", "9.1.2"], ["9.1.3", "9.1.4"]]);
});
test("a task's write named by place counts through typeOf, the same as a carried handle", () => {
  const table = routes();
  const a: Program = process({ id: elementId("9.1.1"), level: 3 }, {
    activities: { "9.1.1.N1": activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { "9.1.1.N1.N1": task.code.compute({ title: "w", reads: [], writes: "strategy/bets", compute: () => [] }) } }) },
    triggers: [listens(Goal)],
  });
  const b = prog("9.1.2", [listens(Bet)], [Goal]);
  assert.deepEqual(triggerCycles([a, b], (place) => typeOfPlace(table, place)), [["9.1.1", "9.1.2"]]);
});
test("the shipped record-state triggers, each listed here, name their record types by handle", () => {
  const found = allPrograms.flatMap((p) => (p.triggers ?? []).flatMap((t) => t.kind === "record-state" ? [[p.id, t.type, t.state] as const] : []));
  assert.deepEqual(found.map(([id, type, state]) => [id, type.id, state]).toSorted(), [
    ["1.3.2", "bet", "registered"],
    ["10.1.1", "goal", undefined], ["10.1.1", "lease", undefined], ["10.1.1", "requirement", undefined], ["10.1.1", "strategic-initiative", undefined], ["10.1.1", "team-plan", undefined],
    ["10.2.1", "budget", undefined], ["10.2.1", "decision-record", undefined], ["10.2.1", "fixed-asset", undefined], ["10.2.1", "goal", undefined], ["10.2.1", "maintenance-plan", undefined],
    ["10.2.2", "lease", undefined], ["10.2.2", "maintenance-plan", undefined], ["10.2.2", "risk", undefined], ["10.2.2", "supplier", undefined],
    ["10.3.1", "fixed-asset", undefined], ["10.3.1", "maintenance-plan", undefined], ["10.3.1", "work-order", undefined],
    ["10.3.2", "contract", undefined], ["10.3.2", "maintenance-plan", undefined], ["10.3.2", "metric", undefined], ["10.3.2", "metric-reading", undefined], ["10.3.2", "work-order", undefined],
    ["10.4.1", "decision-record", undefined], ["10.4.1", "fixed-asset", undefined], ["10.4.1", "maintenance-plan", undefined], ["10.4.1", "work-order", undefined],
    ["10.4.10", "lease", undefined], ["10.4.10", "obligation", undefined], ["10.4.10", "permit", undefined],
    ["10.4.11", "hazardous-substance", undefined], ["10.4.11", "obligation", undefined], ["10.4.11", "supplier", undefined], ["10.4.11", "waste-manifest", undefined], ["10.4.11", "work-order", undefined],
    ["10.4.9", "fixed-asset", undefined], ["10.4.9", "lease", undefined], ["10.4.9", "obligation", undefined], ["10.4.9", "waste-manifest", undefined],
    ["11.1.1", "policy", "approved"],
    ["11.1.3", "metric-reading", "created"],
    ["11.3.3", "corrective-action", undefined], ["11.3.3", "corrective-action", "active"], ["11.3.3", "corrective-action", "created"], ["11.3.3", "decision-record", undefined],
    ["11.4.5", "corrective-action", "completed"],
    ["13.1.4", "process", undefined], ["13.1.4", "skill", undefined],
    ["13.1.5", "benchmark-comparison", undefined], ["13.1.5", "decision-record", undefined], ["13.1.5", "goal", undefined], ["13.1.5", "metric", undefined], ["13.1.5", "metric-reading", undefined], ["13.1.5", "postmortem", undefined], ["13.1.5", "process", undefined], ["13.1.5", "process-improvement", undefined], ["13.1.5", "project", undefined],
    ["13.10.1", "contract", undefined], ["13.10.1", "decision-record", undefined], ["13.10.1", "metric", undefined], ["13.10.1", "process", undefined], ["13.10.1", "supplier", undefined],
    ["13.10.2", "metric", undefined], ["13.10.2", "people", undefined], ["13.10.2", "policy", undefined], ["13.10.2", "process", undefined],
    ["13.2.1", "goal", undefined],
    ["13.2.2", "goal", undefined],
    ["13.2.3", "metric", undefined], ["13.2.3", "project", undefined],
    ["13.3.1", "metric", undefined], ["13.3.1", "metric-reading", undefined], ["13.3.1", "obligation", undefined], ["13.3.1", "product-capability", undefined], ["13.3.1", "requirement", undefined], ["13.3.1", "support-case", undefined], ["13.3.1", "team-plan", undefined],
    ["13.3.3", "handoff", "failed"],
    ["13.3.4", "goal", undefined], ["13.3.4", "process", undefined],
    ["13.4.1", "people", undefined], ["13.4.1", "project", undefined], ["13.4.1", "project-stakeholder-register", undefined], ["13.4.1", "values", undefined],
    ["13.4.2", "process", undefined], ["13.4.2", "project", undefined], ["13.4.2", "project-stakeholder-register", undefined], ["13.4.2", "strategic-initiative", undefined], ["13.4.2", "team-plan", undefined],
    ["13.4.3", "metric-reading", undefined], ["13.4.3", "project", undefined], ["13.4.3", "project-stakeholder-register", undefined],
    ["13.4.4", "metric", undefined], ["13.4.4", "metric-reading", undefined], ["13.4.4", "postmortem", undefined], ["13.4.4", "process", undefined],
    ["13.5.1", "decision-record", undefined], ["13.5.1", "obligation", undefined], ["13.5.1", "people", undefined], ["13.5.1", "process", undefined], ["13.5.1", "spend-register", undefined],
    ["13.5.2", "goal", undefined], ["13.5.2", "metric", undefined], ["13.5.2", "metric-reading", undefined], ["13.5.2", "metric-reading", undefined],
    ["13.5.3", "decision-record", undefined], ["13.5.3", "process", undefined],
    ["13.5.4", "metric-reading", undefined], ["13.5.4", "performance-assessment", undefined], ["13.5.4", "team-plan", undefined],
    ["13.6.1", "decision-record", undefined], ["13.6.1", "goal", undefined], ["13.6.1", "metric", undefined], ["13.6.1", "metric-reading", undefined], ["13.6.1", "process", undefined], ["13.6.1", "project", undefined], ["13.6.1", "team-plan", undefined],
    ["13.6.2", "glossary", undefined], ["13.6.2", "marketing-brand", undefined], ["13.6.2", "obligation", undefined],
    ["13.6.3", "knowledge-sources", undefined], ["13.6.3", "team-plan", undefined],
    ["13.6.4", "audit", undefined], ["13.6.4", "audit-finding", undefined], ["13.6.4", "decision-record", undefined], ["13.6.4", "knowledge-article", undefined], ["13.6.4", "knowledge-sources", undefined], ["13.6.4", "obligation", undefined],
    ["13.7.2", "industry-anatomy", undefined],
    ["13.7.3", "metric-reading", undefined],
    ["13.8.10", "metric-reading", undefined], ["13.8.10", "pre-registration", undefined], ["13.8.10", "project", undefined],
    ["13.8.2", "project", undefined],
    ["13.8.3", "bet", undefined], ["13.8.3", "project", undefined],
    ["13.8.4", "pre-registration", undefined], ["13.8.4", "project", undefined], ["13.8.4", "venture-data-model", undefined],
    ["13.8.6", "metric", undefined], ["13.8.6", "pre-registration", undefined],
    ["13.8.7", "bet", undefined], ["13.8.7", "project", undefined], ["13.8.7", "venture-data-model", undefined],
    ["13.8.8", "project", undefined], ["13.8.8", "venture-data-model", undefined],
    ["13.8.9", "decision-record", undefined], ["13.8.9", "venture-data-model", undefined],
    ["13.9.1", "fixed-asset", undefined], ["13.9.1", "hazardous-substance", undefined], ["13.9.1", "product", undefined],
    ["13.9.2", "hazardous-substance", undefined], ["13.9.2", "lease", undefined], ["13.9.2", "obligation", undefined], ["13.9.2", "postmortem", undefined], ["13.9.2", "process", undefined], ["13.9.2", "team-plan", undefined],
    ["13.9.3", "hazardous-substance", undefined], ["13.9.3", "hazardous-substance", "active"], ["13.9.3", "lease", "active"], ["13.9.3", "obligation", undefined], ["13.9.3", "people", undefined], ["13.9.3", "project", undefined],
    ["3.2.6", "campaign", undefined], ["3.2.6", "campaign", "proposed"], ["3.2.7", "channel", undefined], ["3.4.2", "campaign", undefined], ["3.4.2", "campaign", "active"],
    ["4.1.7", "decision-record", undefined],
    ["5.3.1", "connection", "connected"], ["5.3.1", "fixed-asset", "created"], ["5.3.1", "lease", "active"], ["5.3.1", "request", "rejected"], ["5.3.1", "service-offer", undefined], ["5.3.1", "service-offer", "offered"], ["5.3.1", "supplier", "approved"],
    ["5.3.2", "connection", "connected"], ["5.3.2", "connection", "failing"], ["5.3.2", "service-system", "planned"],
    ["5.3.3", "decision-record", undefined],
    ["5.3.4", "service-run", "missed"],
    ["5.4.3", "service-engagement", undefined], ["5.4.3", "service-engagement", "closed"],
    ["6.2.1", "forecast", undefined], ["6.2.1", "interaction", undefined], ["6.2.1", "metric", undefined], ["6.2.1", "support-case", undefined], ["6.2.1", "support-policy", undefined], ["6.2.1", "team-plan", undefined], ["6.2.1", "timesheet", undefined],
    ["6.2.2", "support-case", undefined], ["6.2.2", "support-case", "created"],
    ["6.2.3", "metric", undefined], ["6.2.3", "support-case", undefined],
    ["6.2.4", "return-authorisation", undefined], ["6.2.4", "return-authorisation", "created"], ["6.2.4", "returned-item", undefined], ["6.2.4", "returned-item", "created"], ["6.2.4", "sales-order", undefined], ["6.2.4", "sales-order", "created"], ["6.2.4", "support-case", undefined], ["6.2.4", "support-case", "created"],
    ["6.2.5", "obligation", undefined], ["6.2.5", "obligation", "created"], ["6.2.5", "recall", undefined], ["6.2.5", "recall", "created"], ["6.2.5", "support-case", undefined], ["6.2.5", "support-case", "created"],
    ["6.3.1", "product-registration", "created"], ["6.3.1", "sales-order", undefined], ["6.3.1", "support-case", undefined], ["6.3.1", "support-case", "created"],
    ["6.3.2", "artifact", undefined], ["6.3.2", "artifact", "created"], ["6.3.2", "decision-record", undefined], ["6.3.2", "product-registration", undefined], ["6.3.2", "product-registration", "created"], ["6.3.2", "return-authorisation", undefined], ["6.3.2", "returned-item", undefined], ["6.3.2", "sales-order", undefined], ["6.3.2", "support-case", undefined], ["6.3.2", "support-case", "created"], ["6.3.2", "warranty-claim", undefined],
    ["6.3.3", "decision-record", undefined], ["6.3.3", "product-registration", undefined], ["6.3.3", "recall", undefined], ["6.3.3", "recall", "created"], ["6.3.3", "supplier", undefined], ["6.3.3", "supplier", "created"], ["6.3.3", "supplier-recovery-claim", undefined], ["6.3.3", "supplier-recovery-claim", "created"], ["6.3.3", "support-case", undefined], ["6.3.3", "warranty-claim", undefined],
    ["6.3.4", "support-case", undefined], ["6.3.4", "support-case", "created"], ["6.3.4", "team-plan", undefined],
    ["6.4.4", "obligation", undefined], ["6.4.4", "obligation", "created"], ["6.4.4", "recall", undefined], ["6.4.4", "recall", "created"],
    ["6.4.5", "recall", undefined], ["6.4.5", "recall-holder", "created"], ["6.4.5", "sales-order", undefined], ["6.4.5", "sales-order", "created"],
    ["6.5.1", "decision-record", undefined], ["6.5.1", "metric", undefined], ["6.5.1", "support-case", undefined], ["6.5.1", "survey-response", undefined],
    ["6.5.2", "metric", undefined], ["6.5.2", "support-case", undefined], ["6.5.2", "survey-response", undefined],
    ["6.5.3", "metric", undefined], ["6.5.3", "metric-reading", "created"], ["6.5.3", "survey-response", undefined],
    ["6.5.4", "decision-record", undefined], ["6.5.4", "metric", undefined], ["6.5.4", "metric-reading", "created"], ["6.5.4", "product", undefined], ["6.5.4", "sales-order", undefined], ["6.5.4", "support-case", undefined],
    ["6.5.5", "metric", undefined], ["6.5.5", "recall", undefined],
    ["7.1.1", "budget", undefined], ["7.1.1", "constraints", undefined], ["7.1.1", "goal", undefined], ["7.1.1", "team-plan", undefined],
    ["7.1.2", "budget", undefined], ["7.1.2", "goal", undefined], ["7.1.2", "people", undefined], ["7.1.2", "policy", undefined], ["7.1.2", "team-plan", undefined],
    ["7.1.3", "team-plan", undefined],
    ["7.2.2", "budget", undefined], ["7.2.2", "people", undefined], ["7.2.2", "team-plan", undefined],
    ["7.3.1", "training-plan", undefined], ["7.3.1", "training-record", undefined],
    ["7.3.2", "meeting", undefined], ["7.3.2", "org-unit", undefined], ["7.3.2", "people", undefined],
    ["7.3.4", "goal", undefined], ["7.3.4", "people", undefined], ["7.3.4", "skill", undefined], ["7.3.4", "training-plan", undefined], ["7.3.4", "training-record", undefined],
    ["7.4.1", "obligation", undefined], ["7.4.1", "people", undefined],
    ["7.4.3", "contract", undefined], ["7.4.3", "meeting", undefined],
    ["7.4.5", "obligation", undefined], ["7.4.5", "people", undefined],
    ["7.5.4", "obligation", undefined], ["7.5.4", "people", undefined], ["7.5.4", "timesheet", undefined],
    ["7.7.4", "connection", undefined],
    ["7.7.5", "goal", undefined], ["7.7.5", "metric", undefined],
    ["7.7.7", "goal", undefined],
    ["7.7.8", "research-synthesis", undefined],
    ["9.1.3", "bill-of-materials", undefined], ["9.1.3", "bill-of-materials", "approved"], ["9.1.3", "financial-statement", "approved"],
    ["9.1.3", "invoice", undefined], ["9.1.3", "invoice", "issued"], ["9.1.3", "invoice", "void"],
    ["9.1.3", "journal-entry", undefined], ["9.1.3", "journal-entry", "issued"], ["9.1.3", "journal-entry", "void"], ["9.1.3", "ledger-account", undefined],
    ["9.1.3", "metric-reading", undefined], ["9.1.3", "metric-reading", "created"], ["9.1.3", "policy", undefined], ["9.1.3", "policy", "approved"],
    ["9.1.3", "production-order", undefined], ["9.1.3", "production-order", "completed"], ["9.1.3", "purchase-order", undefined],
    ["9.1.4", "journal-entry", undefined], ["9.1.4", "journal-entry", "issued"], ["9.1.4", "journal-entry", "void"], ["9.1.4", "ledger-account", undefined],
    ["9.1.4", "metric-reading", undefined], ["9.1.4", "metric-reading", "created"],
    ["9.2.4", "decision-record", undefined],
    ["9.2.5", "decision-record", undefined], ["9.2.5", "support-case", "created"],
    ["9.6.1", "interaction", "created"], ["9.6.1", "invoice", "issued"],
  ]);
  for (const [, type, state] of found) if (state !== undefined) assert.equal(type, [Artifact, Bet, BillOfMaterials, Campaign, Connection, CorrectiveAction, FinancialStatement, FixedAsset, Handoff, HazardousSubstance, Interaction, Invoice, JournalEntry, Lease, MetricReading, Obligation, Policy, ProductRegistration, ProductionOrder, Recall, RecallHolder, Request, ReturnAuthorisation, ReturnedItem, SalesOrder, ServiceEngagement, ServiceOffer, ServiceRun, ServiceSystem, Supplier, SupplierRecoveryClaim, SupportCase].find((h) => h.id === type.id));
});
test("every shipped record-state trigger names its record type by handle, and each field it waits for is one the schema has", async () => {
  const found = allPrograms.flatMap((p) => (p.triggers ?? []).flatMap((t) => t.kind === "record-state" ? [{ id: p.id, type: t.type, state: t.state, fields: t.fields }] : []));
  for (const { id, type, state, fields } of found) {
    const module: Record<string, unknown> = await import(`../records/types/${type.id}.record.ts`);
    assert.ok(Object.values(module).includes(type), `${id} waits for ${type.id} by its handle`);
    const { properties } = readSchema(type.id) as { readonly properties: Record<string, unknown> };
    assert.ok(state !== undefined || fields?.length, `${id} says which state or field of ${type.id} it waits for`);
    for (const field of fields ?? []) assert.ok(field in properties, `${id} waits for ${type.id}.${field}`);
  }
});
test("the shipped programs have no trigger cycle", () => {
  const table = routes();
  assert.ok(allPrograms.length > 300, `${allPrograms.length} programs`);
  assert.deepEqual(triggerCycles(allPrograms, (place) => typeOfPlace(table, place)), []);
});

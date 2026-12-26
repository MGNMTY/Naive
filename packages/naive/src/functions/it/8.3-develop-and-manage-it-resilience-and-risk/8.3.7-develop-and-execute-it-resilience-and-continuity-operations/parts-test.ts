// Which records the work of 8.3.7's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { valuesAt } from "../../../../core/field-path.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../../records/types/exercise.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { changeControl, providerRehearsals, recoveryPlans, resilienceProjects, restoreTests } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("a project is proposed for each thing with no stand-in, once for a system two plans lean on", () => {
  const read = readOf({
    [ContinuityPlan.id]: [
      { id: "sales", value: { dependencies: [{ id: "pay", single_point: true, connection: "payments" }, { id: "mail", single_point: false }] } },
      { id: "orders", value: { dependencies: [{ id: "till", single_point: true, connection: "payments" }, { id: "key", single_point: true }] } },
      { id: "old", value: { status: "retired", dependencies: [{ id: "x", single_point: true }] } },
    ],
    [Exercise.id]: [{ id: "of-orders", value: { plan: "orders" } }, { id: "of-old", value: { plan: "old" } }],
    [Incident.id]: [{ id: "payments-down", value: { kind: "service", connection: "payments" } }, { id: "mail-down", value: { kind: "service", connection: "mailbox" } }, { id: "leak", value: { kind: "privacy" } }],
  });
  const items = resilienceProjects[1].parts[Project.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ContinuityPlan.id), linksTo(i, Exercise.id), linksTo(i, Incident.id)]), [
    ["stand-in-for-system-payments", ["sales", "orders"], ["of-orders"], ["payments-down"]],
    ["stand-in-for-orders-key", ["orders"], ["of-orders"], ["payments-down", "mail-down"]],
  ]);
  assert.deepEqual(items[1]!.from[0]![1].flatMap((p) => valuesAt(p.value, "dependencies[].id")), ["key"]);
});

test("a plan is asked for each running service whose loss hurts within days, with its own parts only", () => {
  const read = readOf({
    [Service.id]: [
      { id: "shop", value: { outage_impact: [{ after_hours: 4 }], configuration_items: ["web"], connections: ["payments"] } }, { id: "unknown", value: {} },
      { id: "archive", value: { outage_impact: [{ after_hours: 720 }] } }, { id: "stopped", value: { status: "retired" } },
    ],
    [ConfigurationItem.id]: [{ id: "web", value: {} }, { id: "files", value: { services: ["archive"] } }, { id: "loose", value: {} }],
    [Connection.id]: [{ id: "payments", value: {} }, { id: "mailbox", value: {} }, { id: "left", value: { status: "revoked" } }],
  });
  const items = recoveryPlans[1].parts[ContinuityPlan.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id), linksTo(i, Connection.id)]), [["shop", ["web"], ["payments"]], ["unknown", ["web", "loose"], ["payments", "mailbox"]]]);
});

test("a breach is reported for each live release with no approved change, by the rules of that day", () => {
  const release = (id: string, value: Rec["value"]): Rec => ({ id, value: { environment: "production", deployed_at: "2026-02-01T09:00:00.000Z", ...value } });
  const changes = [{ id: "yes", value: { status: "approved" } }, { id: "waits", value: { status: "submitted" } }];
  const read = readOf({
    [SoftwareRelease.id]: [release("good", { changes: ["yes"] }), release("half", { changes: ["yes", "waits"] }), release("bare", {}), release("lost", { changes: ["nowhere"] }), release("tried-out", { environment: "staging" })],
    [ChangeRequest.id]: changes.slice(1),
    [Policy.id]: [
      { id: "changes-1", value: { topic: "it", status: "superseded", effective_from: "2025-01-01" } }, { id: "changes-2", value: { topic: "it", status: "approved", effective_from: "2026-02-15", supersedes: "changes-1" } },
      { id: "prices", value: { topic: "pricing", status: "approved", effective_from: "2025-01-01" } },
    ],
  });
  const items = changeControl[1].parts[AuditFinding.id]!.items(read, { ...none, records: new Map([[placeOf(ChangeRequest), changes]]) });
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ChangeRequest.id), linksTo(i, Policy.id)]), [["unapproved-release-half", ["yes", "waits"], ["changes-1"]], ["unapproved-release-bare", [], ["changes-1"]], ["unapproved-release-lost", [], ["changes-1"]]]);
});

test("each provider the business can't work without is rehearsed once a year, with the plan that leans on it", () => {
  const read = readOf({
    [ContinuityPlan.id]: [{ id: "sales", value: { dependencies: [{ id: "pay", connection: "payments", party: "pay-company" }] } }, { id: "writing", value: { dependencies: [{ id: "mail" }] } }],
    [Connection.id]: [
      { id: "payments", value: { failure: { blocks: ["test value"], degrades: [], stale: [] } } }, { id: "unsaid", value: { failure: { blocks: [], degrades: [], stale: [] } } },
      { id: "nice-to-have", value: { failure: { blocks: [], degrades: ["test value"], stale: [] } } }, { id: "left", value: { status: "revoked", failure: { blocks: ["test value"] } } },
    ],
    [Supplier.id]: [{ id: "pay-supplier", value: { party: "pay-company" } }, { id: "other", value: { party: "other-company" } }],
  });
  const items = providerRehearsals[1].parts[Exercise.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ContinuityPlan.id), linksTo(i, Supplier.id)]), [["loss-of-payments-2026", ["sales"], ["pay-supplier"]], ["loss-of-unsaid-2026", ["writing"], ["pay-supplier", "other"]]]);
});

test("each store a plan counts on is brought back in its own turn, and a network never is", () => {
  const plans = [{ id: "sales", value: { dependencies: [{ id: "db", connection: "db-host" }] } }], store = (id: string, criticality: string | null, value: Rec["value"] = {}): Rec => ({ id, value: { kind: "data-store", ...(criticality ? { criticality } : {}), ...value } });
  const items = (stores: readonly Rec[]): readonly Item[] => restoreTests[1].parts[Exercise.id]!.items(readOf({ [ContinuityPlan.id]: plans, [ConfigurationItem.id]: stores }), none);
  const stores = [store("orders", "high", { connection: "db-host" }), store("notes", "medium"), store("photos", "low"), store("unsaid", null), store("elsewhere", "high", { connection: "other-host" }), store("gone", "high", { status: "retired" }), { id: "wires", value: { kind: "network" } }];
  assert.deepEqual(items(stores).map((i) => i.about), ["restore-of-orders-2026-q1", "restore-of-notes-2026-h1", "restore-of-photos-2026", "restore-of-unsaid-2026-q1"]);
  assert.deepEqual(items([]).map((i) => i.about), ["restore-for-sales-2026-q1"]);
  assert.deepEqual(items(stores.slice(5)), []);
});

// Which records the work of 8.6.1's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { valuesAt } from "../../../../core/field-path.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { roadIntoUse, standardsForChanges, whoApproves } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const rule = (id: string, topic: string, status = "approved"): Rec => ({ id, value: { topic, status, rules: [{ id: "a", text: "test value" }] } });

test("the road into use rests on the systems that carry a version, the rules in force and the copies it passes through", () => {
  const read = readOf({
    [Connection.id]: [{ id: "runs-it", value: { cluster: "runtime-and-data", status: "connected" } }, { id: "gone", value: { cluster: "runtime-and-data", status: "revoked" } }, { id: "bank", value: { cluster: "money-and-books", status: "connected" } }],
    [Policy.id]: [rule("changes", "it"), rule("old-changes", "it", "retired"), rule("spending", "treasury")],
    [ConfigurationItem.id]: [{ id: "trial-copy", value: { kind: "environment", environment: "staging", status: "active" } }, { id: "no-use-named", value: { kind: "environment", status: "active" } }, { id: "laptop", value: { kind: "device", environment: "office", status: "active" } }, { id: "switched-off", value: { kind: "application", environment: "production", status: "retired" } }],
  });
  const items = roadIntoUse[1].parts[Process.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Connection.id), linksTo(i, Policy.id), linksTo(i, ConfigurationItem.id)]), [["taking-changes-into-use", ["runs-it"], ["changes"], ["trial-copy"]]]);
});

test("without rules on the business's systems every rule in force is shown, and with no system to use there is no road to ask for", () => {
  const systems = [{ id: "runs-it", value: { cluster: "runtime-and-data" } }], policies = [rule("spending", "treasury"), rule("draft", "it", "draft")];
  const items = roadIntoUse[1].parts[Process.id]!.items;
  assert.deepEqual(items(readOf({ [Connection.id]: systems, [Policy.id]: policies }), none).map((i) => linksTo(i, Policy.id)), [["spending"]]);
  assert.deepEqual(items(readOf({ [Policy.id]: policies }), none), []);
});

test("the standards learn only from changes and releases that ended, and cover only services in use", () => {
  const read = readOf({
    [Service.id]: [{ id: "shop", value: { status: "active" } }, { id: "idea", value: { status: "proposed" } }, { id: "closed", value: { status: "retired" } }],
    [ChangeRequest.id]: [{ id: "went-wrong", value: { type: "normal", outcome: "failed" } }, { id: "still-open", value: { type: "normal" } }],
    [SoftwareRelease.id]: [{ id: "unchecked", value: { status: "completed" } }, { id: "undone", value: { status: "cancelled", verification: "test value" } }, { id: "to-come", value: { status: "planned" } }],
  });
  const items = standardsForChanges[1].parts[Policy.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Service.id), linksTo(i, ChangeRequest.id), linksTo(i, SoftwareRelease.id)]), [["changes-and-releases", ["shop"], ["went-wrong"], ["unchecked", "undone"]]]);
  assert.deepEqual(standardsForChanges[1].parts[Policy.id]!.items(readOf({ [Service.id]: [{ id: "closed", value: { status: "retired" } }] }), none), []);
});

test("a role that may be empty is never shown as one who can say yes", () => {
  const read = readOf({ [TeamPlan.id]: [{ id: "team-plan", value: { roles: [{ id: "test-lead", status: "filled" }, { id: "test-reviewer", status: "open" }] } }] });
  const [item, ...more] = whoApproves[1].parts[DecisionRights.id]!.items(read, none);
  assert.equal(more.length, 0);
  assert.deepEqual(item!.from.filter(([r]) => r.id === TeamPlan.id).flatMap(([, rs]) => valuesAt(rs[0]!.value, "roles[].id")), ["test-lead"]);
});

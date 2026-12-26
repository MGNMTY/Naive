// Which records the work of 8.7.2's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { holdersAndHours, kindsOfHelp, rulesOfHelp, toolForHelp, whoGivesHelp } from "./parts.ts";

const f: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const about = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const linksTo = (item: Item | undefined, type: string): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("there is one kind of help for each sort of system, and none for a library or a system that is gone", () => {
  const read = readOf({
    [ConfigurationItem.id]: [rec("laptop", { kind: "device", services: ["a"] }), rec("phone", { kind: "device", services: ["a"] }), rec("mail", { kind: "account", services: ["b"] }), rec("library", { kind: "dependency" }), rec("old", { kind: "network", status: "retired" })],
    [ServiceRequest.id]: [rec("on-a", { service: "a" }), rec("on-b", { service: "b" }), rec("unsaid"), rec("draft", { status: "draft" })],
  });
  const items = kindsOfHelp[1].parts[Service.id]!.items(read, f);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id), linksTo(i, ServiceRequest.id)]), [["help-with-device", ["laptop", "phone"], ["on-a", "unsaid"]], ["help-with-account", ["mail"], ["on-b", "unsaid"]]]);
});

test("hours, givers and rules are about help with IT and not about other services", () => {
  const read = readOf({ [Service.id]: [rec("help-with-device", { status: "active" }), rec("help-with-account", { status: "proposed" }), rec("shop", { status: "active" })], [Process.id]: [rec("one", { functions: ["it"] }), rec("two", { functions: ["finance"] }), rec("three")] });
  assert.deepEqual(about(holdersAndHours[1].parts[Service.id]!.items(read, f)), ["help-with-device"]);
  assert.deepEqual(linksTo(holdersAndHours[1].parts[Process.id]!.items(read, f)[0], Process.id), ["one", "three"]);
  assert.deepEqual(about(whoGivesHelp[1].parts[DecisionRecord.id]!.items(read, f)), ["who-gives-help-with-device", "who-gives-help-with-account"]);
  assert.deepEqual(linksTo(rulesOfHelp[1].parts[Policy.id]!.items(read, f)[0], Service.id), ["help-with-device", "help-with-account"]);
});

test("where no help has been named, a service for customers is not taken for one", () => {
  const read = readOf({ [Service.id]: [rec("inside", { kind: "internal" }), rec("outside", { kind: "customer-facing" })] });
  assert.deepEqual(about(holdersAndHours[1].parts[Service.id]!.items(read, f)), ["inside"]);
});

test("one tool is chosen from the calls that came in, and only once there is one", () => {
  const items = (requests: readonly Rec[]): readonly Item[] => toolForHelp[1].parts[DecisionRecord.id]!.items(readOf({ [ServiceRequest.id]: requests, [Connection.id]: [rec("inbox", { status: "connected" }), rec("gone", { status: "revoked" })] }), f);
  assert.deepEqual(items([rec("back", { status: "cancelled" })]), []);
  assert.deepEqual([about(items([rec("a"), rec("b")])), linksTo(items([rec("a")])[0], Connection.id)], [["tool-for-calls-for-help"], ["inbox"]]);
});

test("the tool is looked at again three months after it was picked", () => {
  const yes = toolForHelp[1].parts[DecisionRecord.id]!.yes!;
  assert.deepEqual(yes(rec("tool", { outcomes: [{ id: "one", projected: "test value" }] }), f, "test-person"), { status: "decided", outcomes: [{ id: "one", projected: "test value", by: "2026-05-31" }] });
});

// Which records the work of 8.7.1's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { places, waysOfDelivering, whoRunsIt } from "./parts.ts";

const f: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const about = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const linksTo = (item: Item | undefined, type: string): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("a way of delivering is asked for each service in use, and not for one that is planned or ended", () => {
  const read = readOf({ [Service.id]: [rec("a", { status: "active" }), rec("b", { status: "retired" }), rec("c"), rec("d", { status: "proposed" })] });
  const items = waysOfDelivering[1].parts[Process.id]!.items(read, f);
  assert.deepEqual(about(items), ["delivering-a", "delivering-c"]);
  assert.deepEqual(linksTo(items[0], Service.id), ["a"]);
});

test("services share the question of place when their data is equally sensitive, and each sees only its own systems", () => {
  const read = readOf({
    [Service.id]: [rec("a", { configuration_items: ["x"] }), rec("b", { configuration_items: ["y"] }), rec("c", { configuration_items: ["y", "z"] })],
    [ConfigurationItem.id]: [rec("x", { data_class: "public" }), rec("y", { data_class: "restricted" }), rec("z", { data_class: "public", status: "retired" })],
    [Obligation.id]: [rec("duty", { status: "upcoming" }), rec("no-duty", { status: "not-applicable" })],
  });
  const items = places[1].parts[DecisionRecord.id]!.items(read, f);
  assert.deepEqual(about(items), ["place-for-services-with-public-data", "place-for-services-with-restricted-data"]);
  assert.deepEqual(items.map((i) => [linksTo(i, Service.id), linksTo(i, ConfigurationItem.id), linksTo(i, Obligation.id)]), [[["a"], ["x"], ["duty"]], [["b", "c"], ["y"], ["duty"]]]);
});

test("who runs a service is asked with its own costs, without suspended suppliers, and never for help with IT", () => {
  const read = readOf({
    [Service.id]: [rec("a", { connections: ["one"] }), rec("help-with-device"), rec("b", { status: "retired" })],
    [SpendRegister.id]: [rec("mine", { connection: "one" }), rec("another", { connection: "two" }), rec("unsaid"), rec("ended", { status: "cancelled" })],
    [Supplier.id]: [rec("good", { status: "approved" }), rec("stopped", { status: "suspended" })],
  });
  const items = whoRunsIt[1].parts[DecisionRecord.id]!.items(read, f);
  assert.deepEqual(about(items), ["who-runs-a"]);
  assert.deepEqual([linksTo(items[0], SpendRegister.id), linksTo(items[0], Supplier.id)], [["mine", "unsaid"], ["good"]]);
});

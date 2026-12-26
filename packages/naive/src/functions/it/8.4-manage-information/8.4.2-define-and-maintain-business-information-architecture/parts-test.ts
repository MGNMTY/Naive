// Which records the work of 8.4.2's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { recordMoves, recordOwners } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
/** A tool that says it is the home of these records, and the source it feeds. */
const tool = (id: string, records: readonly string[], more: Rec["value"] = {}): Rec => ({ id, value: { source: id, status: "connected", authoritative_for: records.map((record) => ({ record, attribute: "*" })), ...more } });
const line = (record: string, system_of_record: string, more: Rec["value"] = {}): Rec["value"] => ({ record, attribute: "*", system_of_record, ...more });
const map = (...rules: readonly Rec["value"][]): Rec => ({ id: "sources", value: { sources: [], records: { listed: "one" }, rules } });
const moves = (all: Readonly<Record<string, readonly Rec[]>>): readonly Item[] => recordMoves[1].parts[ChangeRequest.id]!.items(readOf(all), none);
const about = (all: Readonly<Record<string, readonly Rec[]>>): readonly string[] => moves(all).map((i) => i.about);

test("a record moves when it is kept twice or where the map does not say, and one at home stays", () => {
  const items = moves({ [Connection.id]: [tool("one", ["at-home", "twice", "elsewhere", "listed"]), tool("two", ["twice", "unmapped"])], [KnowledgeSources.id]: [map(line("at-home", "one"), line("twice", "one"), line("elsewhere", "venture"))] });
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Connection.id)]), [["one-home-for-elsewhere", ["one"]], ["one-home-for-twice", ["one", "two"]], ["one-home-for-unmapped", ["two"]]]);
});

test("a record the map keeps in two places on purpose stays", () => {
  assert.deepEqual(about({ [Connection.id]: [tool("one", ["both"]), tool("two", ["both"])], [KnowledgeSources.id]: [map(line("both", "one", { survivorship: { also_in: ["two"], winner: "system-of-record" } }))] }), []);
});

test("a store that loses support within a year moves what its own tool holds, and no other", () => {
  const store = (id: string, connection: string, support_ends: string): Rec => ({ id, value: { kind: "data-store", connection, support_ends } });
  const items = moves({ [Connection.id]: [tool("one", ["a"]), tool("two", ["b"])], [KnowledgeSources.id]: [map(line("a", "one"), line("b", "two"))], [ConfigurationItem.id]: [store("soon", "one", "2027-03-02"), store("later", "two", "2027-03-03"), { id: "laptop", value: { kind: "device" } }, { id: "unlinked", value: { kind: "application" } }] });
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id)]), [["one-home-for-a", ["soon", "unlinked"]]]);
});

test("what a closed tool held needs a home until the map gives it another", () => {
  const all = { [Connection.id]: [tool("shut", ["a", "b"], { status: "revoked" })], [KnowledgeSources.id]: [map(line("a", "shut"), line("b", "venture"))] };
  assert.deepEqual(about(all), ["one-home-for-a"]);
});

test("a failing tool moves the records that go stale with it", () => {
  const all = { [Connection.id]: [tool("one", ["a", "b"], { status: "failing", failure: { stale: ["a"] } })], [KnowledgeSources.id]: [map(line("a", "one"), line("b", "one"))] };
  assert.deepEqual(about(all), ["one-home-for-a"]);
});

test("the map is gone through for the data models in use, and a new one starts with no other place", () => {
  const items = recordOwners[1].parts[KnowledgeSources.id]!.items, models = [{ id: "now", value: { status: "draft" } }, { id: "old", value: { status: "retired" } }];
  const [fresh] = items(readOf({ [VentureDataModel.id]: models }), none), [kept] = items(readOf({ [VentureDataModel.id]: models, [KnowledgeSources.id]: [map()] }), none);
  assert.deepEqual([linksTo(fresh!, VentureDataModel.id), fresh!.settled, kept!.settled], [["now"], { sources: [], records: {} }, undefined]);
  assert.deepEqual(items(readOf({ [VentureDataModel.id]: models.slice(1) }), none), []);
});

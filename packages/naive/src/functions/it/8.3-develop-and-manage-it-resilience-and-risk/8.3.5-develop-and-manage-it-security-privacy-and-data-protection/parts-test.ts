// Which records the work of 8.3.5's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AccessGrant } from "../../../../records/types/access-grant.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { applicationSecurity, dataSafeguards } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("each application in use is looked at, with its own protections and the shared ones", () => {
  const read = readOf({
    [ConfigurationItem.id]: [{ id: "shop", value: { kind: "application", status: "active", connection: "shop-host" } }, { id: "books", value: { kind: "application", connection: "books-host" } }, { id: "gone", value: { kind: "application", status: "retired" } }, { id: "laptop", value: { kind: "device" } }],
    [Control.id]: [{ id: "shop-only", value: { connection: "shop-host" } }, { id: "sign-in", value: { connection: "directory" } }, { id: "everywhere", value: {} }, { id: "not-yet", value: { status: "proposed" } }],
    [Connection.id]: [{ id: "shop-host", value: {} }, { id: "books-host", value: {} }],
  });
  const looks = applicationSecurity[1].parts[Audit.id]!.items(read, none);
  assert.deepEqual(looks.map((i) => [i.about, linksTo(i, Control.id), linksTo(i, Connection.id)]), [
    ["security-of-shop", ["shop-only", "sign-in", "everywhere"], ["shop-host"]],
    ["security-of-books", ["sign-in", "everywhere"], ["books-host"]],
  ]);
  const trials = applicationSecurity[1].parts[ControlTest.id]!.items(read, none);
  assert.deepEqual(trials.map((i) => i.about), ["shop-only-on-shop", "sign-in-on-shop", "everywhere-on-shop", "sign-in-on-books", "everywhere-on-books"]);
  assert.deepEqual(linksTo(trials[0]!, Control.id), ["shop-only"]);
  assert.deepEqual(applicationSecurity[1].parts[AuditFinding.id]!.items(read, none), []);
});

test("each safeguard in force is tried on the keys and roles that hold today, and each place with data a stranger may not see is asked about", () => {
  const place = (id: string, kind: string, more: Rec["value"] = {}): Rec => ({ id, value: { kind, ...more } });
  const read = readOf({
    [Control.id]: [{ id: "sign-in", value: { status: "active" } }, { id: "not-yet", value: { status: "proposed" } }],
    [Permission.id]: [{ id: "seller", value: { status: "active" } }, { id: "old-role", value: { status: "superseded" } }],
    [AccessGrant.id]: [{ id: "front-door", value: {} }, { id: "handed-back", value: { returned: { date: "2026-01-05" } } }],
    [ConfigurationItem.id]: [place("orders", "data-store", { data_class: "restricted" }), place("laptop", "device"), place("price-list", "data-store", { data_class: "public" }), place("shop", "application", { data_class: "restricted" }), place("gone", "account", { status: "retired" })],
  });
  assert.deepEqual(dataSafeguards[1].parts[ControlTest.id]!.items(read, none).map((i) => [i.about, linksTo(i, Permission.id), linksTo(i, AccessGrant.id)]), [["keeping-data-safe-sign-in", ["seller"], ["front-door"]]]);
  assert.deepEqual(dataSafeguards[1].parts[ConfigurationItem.id]!.items(read, none).map((i) => i.about), ["orders", "laptop"]);
});

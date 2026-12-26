// Which records the work of 8.3.8's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { valuesAt } from "../../../../core/field-path.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { accessRounds, sharedSignIn } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const permissions = [
  { id: "seller", value: { role: "seller", status: "active", tooling: { connections: ["mailbox", "left", "never-was"] } } }, { id: "keeper", value: { role: "keeper", status: "active", tooling: { connections: ["mailbox"] } } },
  { id: "idea", value: { role: "seller", status: "drafted", tooling: { connections: ["never-was"] } } }, { id: "open", value: { role: "helper", status: "active" } },
], connections = [{ id: "mailbox", value: { protection: "test value" } }, { id: "files", value: {} }, { id: "left", value: { status: "revoked" } }];

test("a round goes through every right in force, once each quarter", () => {
  const items = (today: string): readonly Item[] => accessRounds[1].parts[Audit.id]!.items(readOf({ [Permission.id]: permissions, [Connection.id]: connections }), { ...none, today });
  assert.deepEqual(items("2026-03-31").map((i) => [i.about, linksTo(i, Permission.id), linksTo(i, Connection.id)]), [["accounts-and-rights-2026-q1", ["seller", "keeper", "open"], ["mailbox", "files"]]]);
  assert.deepEqual(items("2026-04-01").map((i) => i.about), ["accounts-and-rights-2026-q2"]);
});

test("a right to a system the business does not use is written up, with whoever holds the role, and no other right", () => {
  const people = [{ id: "people", value: { people: [{ id: "one", role: "seller" }, { id: "two", role: "keeper" }] } }];
  const items = accessRounds[1].parts[AuditFinding.id]!.items(readOf({ [Permission.id]: permissions, [Connection.id]: connections, [People.id]: people }), none);
  assert.deepEqual(items.map((i) => i.about), ["right-of-seller-to-left", "right-of-seller-to-never-was"]);
  assert.deepEqual(items[0]!.from.flatMap(([, rs]) => rs).flatMap((r) => [...valuesAt(r.value, "people[].id"), ...valuesAt(r.value, "tooling.connections[]")]), ["left", "one"]);
});

test("a gap is written up for each joined system whose sign-in nobody described, and for no other", () => {
  const read = readOf({
    [Permission.id]: permissions, [Connection.id]: connections,
    [ConfigurationItem.id]: [{ id: "drive", value: { connection: "files" } }, { id: "post", value: { connection: "mailbox" } }, { id: "loose", value: {} }],
  });
  const items = sharedSignIn[1].parts[AuditFinding.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ConfigurationItem.id), linksTo(i, Permission.id)]), [["sign-in-to-files", ["drive", "loose"], ["open"]]]);
  assert.deepEqual(sharedSignIn[1].parts[Audit.id]!.items(read, none).map((i) => [i.about, linksTo(i, Connection.id)]), [["shared-sign-in-2026-q1", ["mailbox", "files"]]]);
});

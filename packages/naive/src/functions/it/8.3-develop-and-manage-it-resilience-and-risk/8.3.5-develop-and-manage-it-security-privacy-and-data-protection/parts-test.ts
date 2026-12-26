// Which records the work of 8.3.5's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { applicationSecurity, governance } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("the question of who answers for security rests on the rules about it and the duties that apply", () => {
  const read = readOf({
    [Policy.id]: [{ id: "privacy", value: { topic: "privacy", status: "approved" } }, { id: "prices", value: { topic: "pricing", status: "approved" } }, { id: "old", value: { topic: "security", status: "retired" } }],
    [Obligation.id]: [{ id: "applies", value: { status: "upcoming" } }, { id: "does-not", value: { status: "not-applicable" } }],
  });
  const [item, ...more] = governance[1].parts[DecisionRecord.id]!.items(read, none);
  assert.equal(more.length, 0);
  assert.deepEqual(linksTo(item!, Policy.id), ["privacy"]);
  assert.deepEqual(linksTo(item!, Obligation.id), ["applies"]);
});

test("no draft lets an agent loosen a safeguard by itself", () => {
  const refuse = governance[1].parts[DecisionRights.id]!.refuse!, item: Item = { about: "decision-rights", from: [] };
  const by = (owner: string, level: string): string | null => refuse({ classes: [{ id: "security-loosening", owner, level }] }, item);
  assert.notEqual(by("it-agent", "decide"), null);
  assert.equal(by("it-agent", "recommend-approve"), null);
  assert.equal(by("founder", "decide"), null);
});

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

// Which records the work of 8.4.4's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { allowedUses, usageRounds } from "./parts.ts";

const on = (today: string): Facts => ({ today, records: new Map(), met: new Set(), verdicts: new Map() });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const inStates = (...states: readonly string[]): readonly Rec[] => states.map((status) => ({ id: status, value: { status } }));

test("one round is asked for each quarter that is over", () => {
  const items = usageRounds[1].parts[Audit.id]!.items;
  assert.deepEqual(["2026-01-01", "2026-03-31", "2026-04-01", "2026-12-26"].map((d) => items(readOf({}), on(d)).map((i) => i.about)), [["information-use-2025-q4"], ["information-use-2025-q4"], ["information-use-2026-q1"], ["information-use-2026-q3"]]);
});

test("a round looks at rights that were in force and tools that were connected, and claims no finding", () => {
  const read = readOf({ [Permission.id]: inStates("drafted", "active", "superseded"), [Connection.id]: inStates("declared", "connected", "revoked") });
  const [round] = usageRounds[1].parts[Audit.id]!.items(read, on("2026-03-02"));
  assert.deepEqual([linksTo(round!, Permission.id), linksTo(round!, Connection.id)], [["active", "superseded"], ["connected", "revoked"]]);
  assert.deepEqual(usageRounds[1].parts[AuditFinding.id]!.items(read, on("2026-03-02")), []);
});

test("uses are asked for each model in use that may be about people, and for no other", () => {
  const model = (id: string, entity: Rec["value"], status = "approved"): Rec => ({ id, value: { status, entities: [entity] } });
  const read = readOf({
    [VentureDataModel.id]: [model("people", { personal_data: true }), model("things", { personal_data: false }), model("unsaid", {}), model("old", { personal_data: true }, "retired")],
    [Connection.id]: inStates("connected", "revoked"),
    [Policy.id]: inStates("approved", "draft"),
  });
  const items = allowedUses[1].parts[VentureDataModel.id]!.items(read, on("2026-03-02"));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, VentureDataModel.id), linksTo(i, Connection.id), linksTo(i, Policy.id)]), ["people", "unsaid"].map((id) => [id, [id], ["connected"], ["approved"]]));
});

// Which records the work of 8.5.1's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { buildOrBuy, leaveToDepart, testsForReadyMadeParts } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

test("each need of the systems gets its own question of build or buy, and one that is gone or is another function's gets none", () => {
  const read = readOf({
    [Requirement.id]: [rec("a"), rec("for-it", { constrains: ["it", "finance"] }), rec("for-finance", { constrains: ["finance"] }), rec("gone", { status: "deleted" })],
    [SpendRegister.id]: [rec("paid"), rec("ended", { status: "cancelled" })],
  });
  const items = buildOrBuy[1].parts[DecisionRecord.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Requirement.id), linksTo(i, SpendRegister.id)]), [["build-or-buy-a", ["a"], ["paid"]], ["build-or-buy-for-it", ["for-it"], ["paid"]]]);
});

test("the two sets of rules are asked for once each, from the needs, rules and standards that still count", () => {
  const read = readOf({
    [Requirement.id]: [rec("a"), rec("gone", { status: "deleted" })], [ArchitecturePrinciple.id]: [rec("rule"), rec("old-rule", { status: "retired" })],
    [InstructionFile.id]: [rec("standards"), rec("old-standards", { status: "retired" })],
  });
  const parts = testsForReadyMadeParts[1].parts[Policy.id]!.items(read, none), leave = leaveToDepart[1].parts[Policy.id]!.items(read, none);
  assert.deepEqual(parts.map((i) => [linksTo(i, Requirement.id), linksTo(i, ArchitecturePrinciple.id)]), [[["a"], ["rule"]]]);
  assert.deepEqual(leave.map((i) => [linksTo(i, InstructionFile.id), linksTo(i, ArchitecturePrinciple.id)]), [[["standards"], ["rule"]]]);
  assert.notEqual(parts[0]!.about, leave[0]!.about);
});

// Which records the work of 8.3.2's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { stayingUp, treatment } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const shown = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("the standard rests on what the business promised, and not on a draft or on a supplier's promise to it", () => {
  const items = stayingUp[1].parts[Policy.id]!.items(readOf({ [ServiceLevel.id]: [rec("agreed", { status: "approved", kind: "customer" }), rec("draft", { status: "draft" }), rec("theirs", { status: "approved", kind: "supplier" }), rec("old", { status: "retired" })] }), none);
  assert.deepEqual(items.map((i) => shown(i, ServiceLevel.id)), [["agreed"]]);
});

const risk = (id: string, high: number, more: Rec["value"] = {}): Rec => rec(id, { status: "open", category: "security", treatment: "reduce", owner: `owner-of-${id}`, likelihood: { low: 0, high: 0.5 }, impact: { low: 0, high }, ...more });
const read = readOf({
  [Risk.id]: [risk("small", 10), risk("large", 90), risk("lived-with", 99, { treatment: "accept" }), risk("closed", 99, { status: "closed" })],
  [Control.id]: [
    rec("both", { name: "test value a", risks: ["small", "large"] }), rec("one", { name: "test value b", risks: ["large"], operation: "automated" }), rec("in-place", { risks: ["small"], status: "active" }),
    rec("by-hand", { risks: ["small"], operation: "manual" }), rec("has-its-tool", { risks: ["small"], connection: "test-tool" }), rec("for-the-accepted", { risks: ["lived-with"] }),
  ],
  [Budget.id]: [rec("now", { scenario: "base", end: "2026-12" }), rec("over", { scenario: "base", end: "2025-12" }), rec("worst-case", { scenario: "downside", end: "2026-12" })],
});

test("a plan is asked for each risk that is not simply lived with, beside its own safeguards", () => {
  assert.deepEqual(treatment[1].parts[Risk.id]!.items(read, none).map((i) => [i.about, shown(i, Control.id)]), [["plan-for-small", ["both", "in-place", "by-hand", "has-its-tool"]], ["plan-for-large", ["both", "one"]]]);
});

test("safeguards that need a tool nobody has yet go into one project with the largest risk they answer", () => {
  const items = treatment[1].parts[Project.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, shown(i, Control.id), shown(i, Risk.id), shown(i, Budget.id)]), [["safeguards-against-large", ["both", "one"], ["large", "small"], ["now"]]]);
  assert.deepEqual(items[0]!.settled, { kind: "it", sponsor: "owner-of-large", deliverables: ["test value a", "test value b"] });
});

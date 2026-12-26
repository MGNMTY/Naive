// Which records the work of 8.1.2's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { aimsForSystems, needsOfTheBusiness } from "./parts.ts";

const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
/** What an activity reads and the business as code sees it, from the same test records. */
const business = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): readonly [Read, Facts] => [
  (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [],
  { today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() },
];
const linksTo = (item: Item | undefined, type: RecordHandle): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));

test("a need is due for each goal of the whole business and each described part of the product, with its own goal only", () => {
  const items = needsOfTheBusiness[1].parts[Requirement.id]!.items(...business(
    [Goal, [rec("a", { kind: "venture", status: "active" }), rec("b", { kind: "product", status: "active" }), rec("of-one-function", { kind: "function", status: "active" })]],
    [ProductCapability, [rec("described", { kind: "capability", summary: "test value", goals: ["b"] }), rec("not-described", { kind: "capability" }), rec("group", { kind: "category", summary: "test value" }), rec("gone", { kind: "capability", summary: "test value", status: "retired" })]],
    [Service, [rec("runs", { status: "active" }), rec("ended", { status: "retired" })]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Goal)]), [["systems-for-goal-a", ["a"]], ["systems-for-goal-b", ["b"]], ["systems-for-capability-described", ["b"]]]);
  assert.deepEqual(linksTo(items[0], Service), ["runs"]);
});

test("the two goals with the most needs behind them get an aim, each with its own needs", () => {
  const items = aimsForSystems[1].parts[Goal.id]!.items(...business([Vision, [rec("vision")]], [Requirement, [
    rec("one", { derives_from: ["b/measure"] }), rec("two", { derives_from: ["b", "a"] }), rec("three", { derives_from: ["a"] }), rec("four", { derives_from: ["c"] }),
    rec("dropped", { derives_from: ["c"], status: "deleted" }), rec("of-another-function", { derives_from: ["c"], constrains: ["finance"] }),
  ]]));
  assert.deepEqual(items.map((i) => [i.about, i.settled, linksTo(i, Requirement)]), [["systems-aim-for-a", { kind: "function", parent: "a" }, ["two", "three"]], ["systems-aim-for-b", { kind: "function", parent: "b" }, ["one", "two"]]]);
});

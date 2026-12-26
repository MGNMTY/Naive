// Which records the work of 8.1.3's activity calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { figures } from "./parts.ts";

const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
/** What an activity reads and the business as code sees it, from the same test records. */
const business = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): readonly [Read, Facts] => [
  (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [],
  { today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() },
];
const linksTo = (item: Item | undefined, type: RecordHandle): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));

test("the figures cover all services in use together, and one about cost is due only where a bill still runs", () => {
  const items = (...bills: readonly Rec[]) => figures[1].parts[Metric.id]!.items(...business(
    [Service, [rec("mail"), rec("shop"), rec("planned", { status: "proposed" })]], [Goal, [rec("sell-more"), rec("systems-aim-for-a"), rec("systems-aim-given-up", { status: "dropped" })]], [SpendRegister, bills],
  ));
  const ended = rec("ended", { status: "cancelled" });
  assert.deepEqual(items(rec("mail-bill"), ended).map((i) => [i.about, linksTo(i, Service), linksTo(i, Goal), linksTo(i, SpendRegister)]), [
    ["it-time-down", ["mail", "shop"], ["systems-aim-for-a"], []], ["it-faults", ["mail", "shop"], ["systems-aim-for-a"], []], ["it-cost", ["mail", "shop"], ["systems-aim-for-a"], ["mail-bill"]],
  ]);
  assert.deepEqual(items(ended).map((i) => i.about), ["it-time-down", "it-faults"]);
});

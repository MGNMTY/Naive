// Which records the work of 8.6.5's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { whoWasTrained } from "./parts.ts";

const f: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));
const { items, days } = whoWasTrained[1].parts[TrainingRecord.id]!;

const plan = rec("learning-new-till", {
  needs: [{ id: "closing", competency: "close-the-day", people: ["test-one", "test-two"] }, { id: "refunds", competency: "refund", people: ["test-one"] }],
  actions: [{ id: "morning", need: "closing", starts: "2026-02-20", hours: 2 }, { id: "later", need: "refunds", starts: "2026-03-20" }],
});

test("each person in a session that had its day gets one record, dated that day, and a session still to come gets none", () => {
  const got = items(readOf({ [TrainingPlan.id]: [plan], [SoftwareRelease.id]: [rec("till-2", { status: "completed", changes: ["new-till"] }), rec("shop-4", { status: "completed", changes: ["new-shop"] }), rec("till-3", { status: "planned", changes: ["new-till"] })] }), f);
  assert.deepEqual(got.map((i) => [i.about, i.settled, linksTo(i, SoftwareRelease.id), days!["completed_on"]!(f, i)]), [
    ["learning-new-till-morning-test-one", { person: "test-one", competency: "close-the-day", hours: 2 }, ["till-2"], "2026-02-20"],
    ["learning-new-till-morning-test-two", { person: "test-two", competency: "close-the-day", hours: 2 }, ["till-2"], "2026-02-20"],
  ]);
  assert.doesNotMatch(JSON.stringify(got[0]!.from), /test-two|refund/);
});

test("the day and the hours somebody agreed to stay when the work is done again", () => {
  const undated = rec("plan", { needs: [{ id: "a", competency: "test-skill", people: ["test-one"] }], actions: [{ id: "s", need: "a" }] });
  const kept: Facts = { ...f, records: new Map([[placeOf(TrainingRecord), [rec("plan-s-test-one", { completed_on: "2026-02-01", hours: 3 })]]]) };
  const [first] = items(readOf({ [TrainingPlan.id]: [undated] }), f), [again] = items(readOf({ [TrainingPlan.id]: [undated] }), kept);
  assert.deepEqual([first!.settled!["hours"], days!["completed_on"]!(f, first!)], [undefined, "2026-03-02"]);
  assert.deepEqual([again!.settled!["hours"], days!["completed_on"]!(kept, again!)], [3, "2026-02-01"]);
});

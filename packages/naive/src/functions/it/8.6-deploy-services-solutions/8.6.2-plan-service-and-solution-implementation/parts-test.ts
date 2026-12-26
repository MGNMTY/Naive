// Which records the work of 8.6.2's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { learningForChanges } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("learning is planned for each agreed change still to come, each with its own change only", () => {
  const read = readOf({
    [ChangeRequest.id]: [
      { id: "new-till", value: { type: "normal", status: "approved" } }, { id: "no-state", value: { type: "normal" } },
      { id: "not-agreed", value: { type: "normal", status: "submitted" } }, { id: "called-off", value: { type: "normal", status: "cancelled" } },
      { id: "carried-out", value: { type: "normal", status: "approved", outcome: "successful" } }, { id: "urgent", value: { type: "emergency", status: "approved" } },
    ],
    [Skill.id]: [{ id: "selling", value: { status: "active" } }, { id: "dropped", value: { status: "retired" } }],
  });
  const items = learningForChanges[1].parts[TrainingPlan.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ChangeRequest.id), linksTo(i, Skill.id)]), [["learning-new-till", ["new-till"], ["selling"]], ["learning-no-state", ["no-state"], ["selling"]]]);
});

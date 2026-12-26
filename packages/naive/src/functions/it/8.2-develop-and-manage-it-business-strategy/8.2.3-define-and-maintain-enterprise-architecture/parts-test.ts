// Which records the work of 8.2.3's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { adviceOnProjects, reviews } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("a review is due for each request that says what changes, why and where, and for no other", () => {
  const whole = { description: "test value", reason: "test value", configuration_items: ["test-item"] };
  const read = readOf({ [ChangeRequest.id]: [{ id: "a", value: whole }, { id: "b", value: { ...whole, reason: "" } }, { id: "c", value: whole }] });
  const items = reviews[1].parts[DecisionRecord.id]!.items(read, none);
  assert.deepEqual(items.map((i) => i.about), ["review-of-a", "review-of-c"]);
  assert.deepEqual(linksTo(items[0]!, ChangeRequest.id), ["a"]);
});

test("advice goes to questions about a project, each with its own project only", () => {
  const read = readOf({
    [Project.id]: [{ id: "one", value: {} }, { id: "two", value: {} }],
    [DecisionRecord.id]: [{ id: "names-two", value: { decides: { record: "project", path: "projects/two.json" } } }, { id: "names-none", value: {} }, { id: "other", value: { decides: { record: "policy" } } }],
  });
  const items = adviceOnProjects[1].parts[DecisionRecord.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Project.id)]), [["names-two", ["two"]], ["names-none", ["one", "two"]]]);
});

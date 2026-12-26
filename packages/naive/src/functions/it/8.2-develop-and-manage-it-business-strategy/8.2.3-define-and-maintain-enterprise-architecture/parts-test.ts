// Which records the work of 8.2.3's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { adviceOnProjects } from "./parts.ts";

const none: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const linksTo = (item: Item, type: string): readonly string[] => item.from.filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

test("advice goes to questions about a project, each with its own project only", () => {
  const read = readOf({
    [Project.id]: [{ id: "one", value: {} }, { id: "two", value: {} }],
    [DecisionRecord.id]: [{ id: "names-two", value: { decides: { record: "project", path: "projects/two.json" } } }, { id: "names-none", value: {} }, { id: "other", value: { decides: { record: "policy" } } }],
  });
  const items = adviceOnProjects[1].parts[DecisionRecord.id]!.items(read, none);
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Project.id)]), [["names-two", ["two"]], ["names-none", ["one", "two"]]]);
});

test("the reasons and ways of somebody else do not count as advice, and their reasons stay where they are", () => {
  const theirs = { claim: "Test reason of a person", kind: "for" }, ours = { claim: "Test reason", kind: "for", citations: [{ ref: "rule" }] };
  const start = { id: "start", label: "Start", why: "test", proposed_by: { kind: "person" } }, change = { id: "change", label: "Change", proposed_by: { kind: "agent", id: "it" } };
  const read = readOf({ [Project.id]: [{ id: "one", value: {} }], [ArchitecturePrinciple.id]: [{ id: "rule", value: {} }], [DecisionRecord.id]: [{ id: "q", value: { reasons: [theirs], candidates: [start] } }] });
  const part = adviceOnProjects[1].parts[DecisionRecord.id]!, item = part.items(read, none)[0]!, q = (value: Rec["value"]): Rec => ({ id: "q", value });
  assert.deepEqual([part.written!(q({ reasons: [theirs], candidates: [start] }), item), part.written!(q({ reasons: [theirs, ours], candidates: [start, change] }), item)], [false, true]);
  assert.deepEqual([part.said!(q({ candidates: [start, change] }), item), part.said!(q({ candidates: [start, { ...change, why: "test" }] }), item)], [false, true]);
  assert.match(part.refuse!({ reasons: [ours] }, item) ?? "", /somebody else's/);
  assert.equal(part.refuse!({ reasons: [theirs, ours] }, item), null);
});

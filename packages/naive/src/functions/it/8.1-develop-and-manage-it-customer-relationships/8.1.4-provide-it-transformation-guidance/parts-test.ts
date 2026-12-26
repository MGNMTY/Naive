// Which records the work of 8.1.4's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { businessCases, designs, ideas, moves, roadmaps } from "./parts.ts";

const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
/** What an activity reads and the business as code sees it, from the same test records. */
const business = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): readonly [Read, Facts] => [
  (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [],
  { today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() },
];
const linksTo = (item: Item | undefined, type: RecordHandle): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));

test("a move is due for each goal with needs behind it, and shows no need of another goal", () => {
  const items = moves[1].parts[StrategicInitiative.id]!.items(...business(
    [Goal, [rec("a"), rec("b"), rec("no-need"), rec("given-up", { status: "dropped" })]],
    [Requirement, [rec("one", { derives_from: ["a"] }), rec("two", { derives_from: ["b/measure"] }), rec("three", { derives_from: ["given-up"] })]],
    [ConfigurationItem, [rec("runs"), rec("gone", { status: "retired" })]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Requirement), linksTo(i, ConfigurationItem)]), [["systems-move-for-a", ["one"], ["runs"]], ["systems-move-for-b", ["two"], ["runs"]]]);
});

test("a design question is due for each need that counts, with only the move that serves its goal", () => {
  const items = designs[1].parts[DecisionRecord.id]!.items(...business(
    [Requirement, [rec("one", { derives_from: ["a"] }), rec("two", { derives_from: ["b"] }), rec("dropped", { derives_from: ["a"], status: "deleted" })]],
    [StrategicInitiative, [rec("for-a", { serves: ["a"] }), rec("for-c", { serves: ["c"] })]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, StrategicInitiative)]), [["design-for-one", ["for-a"]], ["design-for-two", []]]);
});

test("a case is due for an open question about a design, and for no other question", () => {
  const all = business(
    [DecisionRecord, [
      rec("design", { status: "open", requirements: [{ id: "one" }] }), rec("answered", { status: "decided", requirements: [{ id: "one" }] }), rec("answered-elsewhere", { status: "decided" }),
      rec("systems-ideas-2026-q1", { status: "open" }), rec("about-a-policy", { status: "open", decides: { record: "policy" } }),
    ]],
    [Requirement, [rec("one", { derives_from: ["a"] }), rec("two", { derives_from: ["b"] })]], [Goal, [rec("a"), rec("b")]], [Project, [rec("work-for-answered")]],
  );
  const work = businessCases[1].parts[Project.id]!.items(...all), reasons = businessCases[1].parts[DecisionRecord.id]!.items(...all);
  assert.deepEqual(work.map((i) => [i.about, linksTo(i, Requirement), linksTo(i, Goal)]), [["work-for-design", ["one"], ["a"]], ["work-for-answered", ["one"], ["a"]]]);
  assert.deepEqual(reasons.map((i) => i.about), ["design", "answered"]);
});

test("a roadmap is due for a move somebody agreed to pay for, with the work that was agreed", () => {
  const read = (answer: string) => roadmaps[1].parts[StrategicInitiative.id]!.items(...business(
    [StrategicInitiative, [rec("systems-move-for-a"), rec("hire-a-team"), rec("systems-move-for-b", { status: "dropped" })]],
    [DecisionRecord, [rec("design", { status: "decided", answer }), rec("price", { status: "decided", answer: "test value" })]],
    [Project, [rec("work-for-design", { kind: "it" }), rec("work-for-other", { kind: "it" }), rec("fit-out", { kind: "fit-out" })]],
  ));
  assert.deepEqual(read("shared-list").map((i) => [i.about, linksTo(i, Project), linksTo(i, DecisionRecord)]), [["systems-move-for-a", ["work-for-design"], ["design"]]]);
  assert.deepEqual(read("None of them"), []);
});

test("a round of ideas is one a quarter, and one that still waits for an answer stays the round", () => {
  const about = (...rounds: readonly Rec[]) => ideas[1].parts[DecisionRecord.id]!.items(...business([Requirement, [rec("one")]], [DecisionRecord, rounds], [ConfigurationItem, [rec("ends", { support_ends: "2026-06-01" }), rec("no-day")]]));
  assert.deepEqual(about(rec("systems-ideas-2025-q4", { status: "decided" })).map((i) => [i.about, linksTo(i, ConfigurationItem)]), [["systems-ideas-2026-q1", ["ends"]]]);
  assert.deepEqual(about(rec("systems-ideas-2025-q4", { status: "open" })).map((i) => i.about), ["systems-ideas-2025-q4"]);
});

test("a reason somebody else gave is not the case's own, and stays where it stands", () => {
  const theirs = { claim: "test value of somebody else", kind: "context", citations: [{ ref: "strategy/problem.json" }] }, own = { claim: "test value of the case", kind: "for", citations: [{ ref: "one" }] };
  const part = businessCases[1].parts[DecisionRecord.id]!, items = (reasons: readonly object[]) => part.items(...business([DecisionRecord, [rec("design", { status: "open", reasons })]], [Requirement, [rec("one")]]));
  const [item] = items([theirs]), after = rec("design", { reasons: [theirs, own] });
  assert.deepEqual([part.written!(rec("design", { reasons: [theirs] }), item!), part.written!(after, item!)], [false, true]);
  assert.match(part.refuse!({ reasons: [own] }, item!) ?? "", /reason 1 was given by somebody else/);
  assert.equal(part.refuse!(after.value, item!), null);
  // One of its own may say something else once a bill it pointed at is gone.
  assert.equal(part.refuse!({ reasons: [own] }, items([{ ...own, claim: "test value from before", citations: [{ ref: "gone-bill" }] }])[0]!), null);
});

test("a roadmap still waits for a person while one planned stage has no day", () => {
  const said = (...milestones: readonly object[]) => roadmaps[1].parts[StrategicInitiative.id]!.said!(rec("move", { milestones }), { about: "move", from: [] }), dated = { name: "test value", due: "2026-06-01", status: "planned" };
  assert.deepEqual([said(dated), said(dated, { name: "test value", status: "planned" }), said(dated, { name: "test value", status: "dropped" })], [true, false, true]);
});

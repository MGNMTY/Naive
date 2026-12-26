// Which records the work of 8.2.7's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { investments, takeItUp, verdicts } from "./parts.ts";

type Placed = readonly (readonly [RecordHandle, readonly Rec[]])[];
const facts = (all: Placed): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Placed): Read => (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [];
const linksTo = (item: Item, type: RecordHandle): readonly string[] => item.from.filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

test("a judged trial is put to a person with its own lessons, and not before they are written", () => {
  const all: Placed = [
    [PreRegistration, [rec("scan"), rec("talk"), rec("pulled", { status: "withdrawn" })]],
    [ResearchSynthesis, [rec("on-scan", { findings: [{ supported_by: ["scan"] }] })]],
    [Goal, [rec("want"), rec("gone", { status: "dropped" })]],
  ];
  const [item, ...more] = takeItUp[1].parts[DecisionRecord.id]!.items(readOf(all), facts(all));
  assert.equal(more.length, 0);
  assert.deepEqual([item!.about, linksTo(item!, PreRegistration), linksTo(item!, ResearchSynthesis), linksTo(item!, Goal), item!.settled!["due"]], ["use-of-scan", ["scan"], ["on-scan"], ["want"], "2026-03-16T00:00:00.000Z"]);
});

test("a project is planned for each yes to a technology, and for no other decision", () => {
  const yes = { answer: "take-up", candidates: [{ id: "take-up", why: "test" }], decides: { record: "configuration-item" } };
  const all: Placed = [
    [DecisionRecord, [rec("scan", yes), rec("refused", { ...yes, answer: "no-change" }), rec("price", { ...yes, decides: { record: "offer" } }), rec("review", { answer: "yes", options: ["yes", "no"] }), rec("planned", yes)]],
    [Project, [rec("already", { decision: "planned" })]],
    [Budget, [rec("now", { scenario: "base", end: "2026-12" })]],
  ];
  const items = investments[1].parts[Project.id]!.items(readOf(all), facts(all));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, DecisionRecord), linksTo(i, Budget)]), [["bring-in-scan", ["scan"], ["now"]]]);
});

test("a trial is judged once every measure is counted, and its lessons wait for the verdict", () => {
  const trial = (id: string, results: readonly string[], more: Rec["value"] = {}): Rec => rec(id, { status: "registered", measures: ["a", "b"].map((m) => ({ id: m, threshold: { value: 1 } })), results: results.map((measure) => ({ measure, observed: 1, verdict: "pass" })), ...more });
  const all: Placed = [[PreRegistration, [trial("whole", ["a", "b"]), trial("half", ["a"]), trial("judged", ["a", "b"], { verdict: { outcome: "pass" } }), trial("pulled", ["a", "b"], { status: "withdrawn" })]]];
  assert.deepEqual(verdicts[1].parts[PreRegistration.id]!.items(readOf(all), facts(all)).map((i) => i.about), ["whole", "judged"]);
  const part = verdicts[1].parts[ResearchSynthesis.id]!, lessons = part.items(readOf(all), facts(all));
  assert.deepEqual(lessons.map((i) => [i.about, part.refuse!({}, i) === null]), [["lessons-of-whole", false], ["lessons-of-judged", true]]);
});

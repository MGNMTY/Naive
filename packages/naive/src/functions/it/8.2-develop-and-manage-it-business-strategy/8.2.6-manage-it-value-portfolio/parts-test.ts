// Which records the work of 8.2.6's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { adjustments, statement } from "./parts.ts";

type Placed = readonly (readonly [RecordHandle, readonly Rec[]])[];
const facts = (all: Placed): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Placed): Read => (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [];
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

const told: Placed = [
  [Goal, [rec("want")]],
  [Project, [rec("ran", { ends: "2026-01-31", status: "completed" }), rec("long-over", { ends: "2024-01-31", status: "completed" }), rec("office", { kind: "fit-out" })]],
  [MetricReading, [rec("this-year", { as_of: "2026-02-01", source: "test" }), rec("last-year", { as_of: "2025-02-01", source: "test" }), rec("no-source", { as_of: "2026-02-01" })]],
];
const copies = (made: readonly Rec[]): readonly Item[] => { const all: Placed = [...told, [Artifact, made]]; return statement[1].parts[Artifact.id]!.items(readOf(all), facts(all)); };

test("the statement tells of this year's IT projects and of figures that name their source, each with its fingerprint", () => {
  const [item, ...more] = copies([]);
  assert.equal(more.length, 0);
  const from = item!.settled!["built_from"] as readonly { readonly record: string; readonly sha256: string }[];
  assert.deepEqual([item!.about, from.map((x) => x.record)], ["what-technology-did-in-2026", ["want", "ran", "this-year"]]);
  assert.ok(from.every((x) => /^[0-9a-f]{64}$/.test(x.sha256)));
});

test("each kind of reader after the first gets a copy of its own", () => {
  assert.deepEqual(copies([rec("what-technology-did-in-2026", { audience: ["team", "investor"] })]).map((i) => [i.about, i.settled!["audience"]]), [["what-technology-did-in-2026", undefined], ["what-technology-did-in-2026-for-investor", ["investor"]]]);
});

const over = { status: "active", ends: "2026-01-31", budget: { value: 5, currency: "USD" }, cost_to_date: { value: 9, currency: "USD" }, benefits: [{ what: "test" }] };
const asked = "When this was asked, the project was to end on 2026-01-31 and might cost 5.";

test("a project over its sum or its last day is put to a person, and one on course is not", () => {
  const all: Placed = [[Project, [rec("late", over), rec("fine", { ...over, ends: "2026-12-31", cost_to_date: { value: 1, currency: "USD" } }), rec("office", { ...over, kind: "fit-out" })]]];
  const items = adjustments[1].parts[DecisionRecord.id]!.items(readOf(all), facts(all));
  assert.deepEqual(items.map((i) => [i.about, i.settled!["note"]]), [["future-of-project-late", asked]]);
});

test("a project changes only after an answer that calls for it, and is left alone once it shows the answer", () => {
  const part = adjustments[1].parts[Project.id]!;
  const after = (answer: string | undefined, now: Rec["value"] = {}): readonly [Item | undefined, Rec] => {
    const p = rec("late", { ...over, updated: "2026-03-02", ...now });
    const all: Placed = [[Project, [p]], [DecisionRecord, [rec("future-of-project-late", { note: asked, ...(answer === undefined ? {} : { answer, provenance: { approved_at: "2026-03-02T09:00:00.000Z" } }) })]]];
    return [part.items(readOf(all), facts(all))[0], p];
  };
  assert.deepEqual([after(undefined)[0], after("go-on")[0], after("reshape", { ends: "2026-09-30" })[0]], [undefined, undefined, undefined]);
  const said = ([item, p]: readonly [Item | undefined, Rec]): boolean => part.said!(p, item!);
  assert.deepEqual([said(after("reshape")), said(after("stop", { status: "on-hold" })), said(after("stop", { status: "cancelled" })), said(after("pause", { status: "on-hold" }))], [false, false, true, true]);
  // The day it carries is from before the choice, so nobody has carried the choice out yet.
  const [item, p] = after("stop", { updated: "2026-02-01" });
  assert.equal(part.written!(p, item!), false);
});

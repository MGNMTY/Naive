// Which records the work of 8.2.6's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { statement } from "./parts.ts";

type Placed = readonly (readonly [RecordHandle, readonly Rec[]])[];
const facts = (all: Placed): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Placed): Read => (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [];
const linksTo = (item: Item, type: RecordHandle): readonly string[] => item.from.filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));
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

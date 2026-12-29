// A metric's derived state (B17 section 6). Build spec b17-metric-state, tests 1 to 7, written before the bodies.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { EdgeKind, Effective, NodeId } from "../../../../statechart/src/machine.ts";
import { REGISTERED, STATES, inputFromEdges, metricState, metricStateKind, type MetricDefinition, type MetricInput, type MetricReadingIn } from "./metric-state.ts";

const V1 = "2026-12-01";
const def = (over: Partial<MetricDefinition> = {}): MetricDefinition =>
  ({ status: "active", version: V1, direction: "up", target: 90, bands: { warning: 80, breach: 60 }, ...over });
const reading = (value: number, over: Partial<MetricReadingIn> = {}): MetricReadingIn =>
  ({ as_of: "2026-12-10", value, definition_version: V1, inputs: [{ route: "finance/spend/a", version: "aaa" }], ...over });
const sources = new Map([["finance/spend/a", "aaa"]]);
const input = (readings: MetricReadingIn[], over: Partial<MetricInput> = {}): MetricInput => ({ definition: def(), readings, sources, ...over });

test("metric 1: no readings is nodata", () => {
  assert.equal(metricState(input([])).s, "nodata");
  assert.equal(metricState(input([reading(95, { definition_version: "2026-01-01" })])).s, "nodata", "readings under an older definition do not count");
});
test("metric 2: one reading with min_count 2 is insufficient, never a band", () => {
  assert.equal(metricState(input([reading(10)], { definition: def({ min_count: 2 }) })).s, "insufficient");
});
test("metric 3: fresh readings read their band, direction up and down", () => {
  assert.equal(metricState(input([reading(95)])).s, "within");
  assert.equal(metricState(input([reading(70)])).s, "warning");
  assert.equal(metricState(input([reading(50)])).s, "breach");
  const down = def({ direction: "down", target: 2, bands: { warning: 5, breach: 10 } });
  assert.equal(metricState(input([reading(1)], { definition: down })).s, "within");
  assert.equal(metricState(input([reading(7)], { definition: down })).s, "warning");
  assert.equal(metricState(input([reading(12)], { definition: down })).s, "breach");
  assert.equal(metricState(input([reading(95), reading(50, { as_of: "2026-12-11" })])).s, "breach", "the latest reading decides");
});
test("metric 4: the MetricBreachStored trace: two readings, breach, a source moves, the state reads stale", () => {
  const two = [reading(55), reading(50, { as_of: "2026-12-11" })];
  assert.equal(metricState(input(two, { definition: def({ min_count: 2 }) })).s, "breach");
  const moved = metricState(input(two, { definition: def({ min_count: 2 }), sources: new Map([["finance/spend/a", "bbb"]]) }));
  assert.equal(moved.s, "stale");
  assert.deepEqual(moved.data.moved, ["finance/spend/a"]);
});
test("metric 4: a record added to a source after the reading makes it stale, and so does one that went away", () => {
  const late = metricState(input([reading(95)], { sources: new Map([...sources, ["finance/spend/b", "bbb"]]) }));
  assert.equal(late.s, "stale");
  assert.deepEqual(late.data.moved, ["finance/spend/b"], "the state names the record that was added");
  const both = { inputs: [{ route: "finance/spend/a", version: "aaa" }, { route: "finance/spend/b", version: "bbb" }] };
  assert.equal(metricState(input([reading(95, both)], { sources: new Map([...sources, ["finance/spend/b", "bbb"]]) })).s, "within", "a reading that counted both is current");
  const gone = metricState(input([reading(95, both)]));
  assert.equal(gone.s, "stale");
  assert.deepEqual(gone.data.moved, ["finance/spend/b"]);
});
test("metric 5: a reading under the old definition version beside one under the new is read by the new only", () => {
  const r = metricState(input([reading(50), reading(95, { as_of: "2026-12-11", definition_version: "2026-12-05" })], { definition: def({ version: "2026-12-05" }) }));
  assert.equal(r.s, "within");
  assert.equal(r.data.latest?.definition_version, "2026-12-05");
});
test("metric 6: a superseded definition is superseded, whatever the readings", () => {
  assert.equal(metricState(input([reading(50)], { definition: def({ status: "superseded" }) })).s, "superseded");
  assert.equal(metricState(input([], { definition: def({ status: "superseded" }) })).s, "superseded");
});
test("metric 7: metric-state is registered, derived from edges, with its seven states", () => {
  const [k] = REGISTERED;
  assert.equal(k!.id, "metric-state");
  assert.equal(k!.source, "edges");
  assert.deepEqual(Object.keys(metricStateKind.states).sort(), [...STATES].sort());
  for (const s of STATES) assert.ok(k!.stageOf(s));
  const node = (id: string, data: unknown): Effective => ({
    id: id as NodeId, own: { s: "active", data, causes: [] }, stage: "open", standing: "sound", level: null, capped_by: [], causes: [],
  });
  const edges: Partial<Record<EdgeKind, Effective[]>> = {
    derives: [node("metric/churn", { status: "active", defined_on: V1, target: { value: 90, direction: "up" }, bands: { warning: 80, breach: 60 } })],
    "naive:feeds": [node("metric-reading/r1", { metric: "churn", as_of: "2026-12-10", value: 50, definition_version: V1, inputs: [{ route: "finance/spend/a", version: "aaa" }] })],
    requires: [node("finance/spend/a", { version: "aaa" })],
  };
  const got = inputFromEdges((e) => edges[e] ?? []);
  assert.equal(got.definition.version, V1);
  assert.equal(got.sources.get("finance/spend/a"), "aaa");
  assert.equal(metricState(got).s, "breach");
});

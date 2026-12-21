// The static requirement cycle check (the inputs view). Build spec b8-import-request, written before the bodies.
// An import outside the level 1 contract is refused statically already: contractRule in functions/metamodel/element.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { open, proposed, type Element } from "../functions/metamodel/element.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import type { RecordRef } from "../records/record-type.ts";
import { Bet } from "../records/types/bet.record.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Competitor } from "../records/types/competitor.record.ts";
import { Forecast } from "../records/types/forecast.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { requirementCycles } from "./check-requirements.ts";

const el = (id: string, reads: readonly RecordRef[], writes: readonly RecordRef[]): Element => ({
  ...open({ id, level: 3, parent: elementId("9.2"), pcf_id: null }),
  outputs: writes.map((record) => ({ record, type: "stored" as const, place: "inside" as const })),
  inputs: reads.map((record) => ({ record, place: "inside" as const })),
});

test("requirements 7: a needs what b writes and b needs what a writes is a cycle, named in order from the lowest id (Cycle.cfg)", () => {
  assert.deepEqual(requirementCycles([el("9.2.2", [Budget], [Forecast]), el("9.2.1", [Forecast], [Budget])]), [["9.2.1", "9.2.2"]]);
  assert.deepEqual(requirementCycles([el("9.2.1", [Bet], [Budget]), el("9.2.2", [Budget], [Forecast]), el("9.2.3", [Forecast], [Bet])]), [["9.2.1", "9.2.2", "9.2.3"]]);
});
test("requirements 7b: a chain, an input nobody writes and an element that writes what it reads are no cycle", () => {
  assert.deepEqual(requirementCycles([el("9.2.1", [Goal], [Budget]), el("9.2.2", [Budget], [Forecast])]), []);
  assert.deepEqual(requirementCycles([el("9.2.1", [Competitor], [Budget])]), []);
  assert.deepEqual(requirementCycles([el("9.2.1", [Budget], [Budget])]), []);
});
test("requirements 7c: two separate cycles are both found, sorted, and an element on neither is left out", () => {
  assert.deepEqual(requirementCycles([
    el("9.2.4", [Goal], [Competitor]), el("9.2.3", [Competitor], [Goal]),
    el("9.2.2", [Budget], [Forecast]), el("9.2.1", [Forecast], [Budget]), el("9.2.5", [Budget], [Bet]),
  ]), [["9.2.1", "9.2.2"], ["9.2.3", "9.2.4"]]);
});
test("requirements 7d: a proposed slot is not settled, so it makes no edge", () => {
  const a = el("9.2.1", [Forecast], [Budget]);
  const b: Element = { ...el("9.2.2", [Budget], []), outputs: proposed([{ record: Forecast, type: "stored" as const, place: "inside" as const }], "a view") };
  assert.deepEqual(requirementCycles([a, b]), []);
});
test("requirements 9: the shipped elements have no requirement cycle", () => {
  assert.deepEqual(requirementCycles(pcfElements), []);
});

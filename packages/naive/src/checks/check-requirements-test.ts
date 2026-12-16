// The static requirement cycle check (B8). Build spec b8-import-request, tests 7 and 9, written before the bodies.
// Test 8 of the spec (an import outside the level 1 contract is refused statically) is already built and tested:
// contractRule in functions/metamodel/element.ts and its test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { hole, type Element } from "../functions/metamodel/element.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { requirementCycles } from "./check-requirements.ts";

const el = (id: string, reads: readonly string[], writes: readonly string[]): Element => ({
  id, level: 3, parent: "9.2", apqc: null,
  verb: { generic: hole("x"), content: hole("x") },
  outputs: writes.map((t) => ({ record_type: t, type: "stored" as const, place: "inside" as const })),
  output_types: hole("x"),
  inputs: reads.map((t) => ({ record_type: t, place: "inside" as const })),
  controls: hole("x"), mechanism: hole("x"), trigger: hole("x"), conditions: hole("x"), purpose: hole("x"), arrows: hole("x"),
});

test("requirements 7: a needs what b writes and b needs what a writes is a cycle, refused statically (Cycle.cfg)", () => {
  assert.deepEqual(requirementCycles([el("9.2.1", ["forecast"], ["budget"]), el("9.2.2", ["budget"], ["forecast"])]), [["9.2.1", "9.2.2"]]);
  assert.deepEqual(requirementCycles([el("9.2.1", ["a"], ["b"]), el("9.2.2", ["b"], ["c"]), el("9.2.3", ["c"], ["a"])]), [["9.2.1", "9.2.2", "9.2.3"]]);
});
test("requirements 7b: a chain, an unwritten input and an element that writes what it reads are no cycle", () => {
  assert.deepEqual(requirementCycles([el("9.2.1", ["goal"], ["budget"]), el("9.2.2", ["budget"], ["forecast"])]), []);
  assert.deepEqual(requirementCycles([el("9.2.1", ["nobody-writes-this"], ["budget"])]), []);
  assert.deepEqual(requirementCycles([el("9.2.1", ["ledger"], ["ledger"])]), []);
});
test("requirements 9: the shipped elements have no requirement cycle", () => {
  assert.deepEqual(requirementCycles(pcfElements), []);
});

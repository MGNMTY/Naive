// The record placement check passes over a type only the projector writes (T8, the theorems view): no element writes it,
// so no element can place it. The gate refuses every other writer for such a type (projector-only, engine/gate.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { placementProblems, placements, projectedProblems, shippedSource, type Baseline, type Source } from "./check-record-placement.ts";
import { runPromise } from "../core/effect/run.ts";

const written = (writer: string | undefined): Source => ({
  elements: [], functions: [], workflows: [], routes: {}, contracts: [],
  declared: [{ id: "signals", function: null, level: "venture", data: "transactional", writer }],
});
const none: Baseline = { says: "", no_writer: [], unproved: [] };

test("a type the projector writes is not placed, and nothing is asked of it", () => {
  assert.deepEqual(placements(written("projection")), []);
  assert.deepEqual(placementProblems(placements(written("projection")), none), []);
});

test("the same type with any other writer, or none named, still needs a declared writer", () => {
  for (const writer of ["function", undefined]) assert.match(placementProblems(placements(written(writer)), none).join(), /signals: no element is declared to write it/);
});

test("a type the projector writes is refused by name when a workflow step or an element also writes it", () => {
  const step: Source = { ...written("projection"), routes: { "strategy/signals": ["signals"] }, workflows: [{ function: "strategy", steps: [{ activity: "1.1.1.2", writes: ["strategy/signals"] }] }] };
  assert.match(projectedProblems(step).join(), /^signals: .*only the projector writes it, but 1\.1\.1\.2 write it too/);
  assert.deepEqual(projectedProblems({ ...step, declared: written("function").declared }), []);
  assert.deepEqual(projectedProblems(written("projection")), []);
});

test("in the shipped modules nothing but the projector writes such a type, and there are some", async () => {
  const shipped = await runPromise(shippedSource());
  assert.ok(shipped.declared.some((d) => d.writer === "projection"));
  assert.deepEqual(projectedProblems(shipped), []);
});

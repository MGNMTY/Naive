import { test } from "node:test";
import assert from "node:assert/strict";
import { goalReach, lifeStep, progressOf, type GoalState, type Measure } from "./kernel-goal.ts";
import type { Effective, Instant, KindId } from "../../../../kernel/src/machine/machine.ts";
import type { GoalRef } from "../../../../kernel/src/machine/kind-aspects.ts";

const at = "2026-12-22T12:00:00Z" as Instant;
const s = (life: GoalState["life"], progress: GoalState["progress"], due: string | null = null): GoalState => ({ life, progress, due: due as Instant | null });
const sales = "sale" as KindId;
const atLeast3: Measure<"sales"> = { reads: [sales], compute: (read) => ({ value: read(sales).length, unit: "sales" }), target: { value: 3, unit: "sales" }, direction: "at-least" };
const nodes = (n: number) => () => Array.from({ length: n }, () => ({}) as Effective);

test("a person may declare a goal met only when its measures say reached: the life region's guard reads the progress region", () => {
  assert.equal(lifeStep(s("active", "short"), { kind: "meet" }, at), null);
  assert.equal(lifeStep(s("active", "reached"), { kind: "meet" }, at), "met");
});

test("missed needs a due date that has passed, so a goal with no due date never settles as missed", () => {
  assert.equal(lifeStep(s("active", "short", null), { kind: "miss" }, at), null);
  assert.equal(lifeStep(s("active", "short", "2026-12-23T00:00:00Z"), { kind: "miss" }, at), null);
  assert.equal(lifeStep(s("active", "short", "2026-12-21T00:00:00Z"), { kind: "miss" }, at), "missed");
});

test("a settled goal reopens only to active, and adopt works only from proposed", () => {
  assert.equal(lifeStep(s("met", "reached"), { kind: "reopen" }, at), "active");
  assert.equal(lifeStep(s("active", "short"), { kind: "adopt" }, at), null);
  assert.equal(lifeStep(s("proposed", null), { kind: "adopt" }, at), "active");
});

test("progress is computed from what the measures read, and is absent while the goal is proposed", () => {
  assert.equal(progressOf("proposed", [atLeast3], nodes(5), at), null);
  assert.equal(progressOf("active", [], nodes(5), at), "unmeasured");
  assert.equal(progressOf("active", [atLeast3], nodes(2), at), "short");
  assert.equal(progressOf("active", [atLeast3], nodes(3), at), "reached");
});

test("a kind serves the goals whose measures read it or read something it feeds", () => {
  const lead = "lead" as KindId;
  const g1: GoalRef = { _tag: "Goal", id: "g1" };
  const reach = goalReach([{ ref: g1, measures: [atLeast3] }], (k) => (k === lead ? [sales] : []));
  assert.deepEqual(reach.goalsReading(sales), [g1]);
  assert.deepEqual(reach.goalsReading(lead), [g1]);
  assert.deepEqual(reach.goalsReading("other" as KindId), []);
});

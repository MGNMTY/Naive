// The two cases of the record types this function asks for (record-types-asked-for.ts) that need a type of another
// function: a drill of an emergency plan, for Capabilities' emergency-plan, and who may declare a crisis, for IT's
// crisis-arrangement. They ask, word for word, what they asked beside the others. The first waits: whoever adds its type
// takes the `todo` mark off it in the same change (EE-740). The type of the second is there, so its mark is off.
//   node packages/naive/src/functions/risk-and-compliance/record-types-that-wait-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { runSync } from "../../core/effect/run.ts";
import { validate } from "../../engine/generators/generate.ts";
import { CHANGES, CHOICES } from "./record-types-asked-for.ts";
import { adds, itemOf, named, readRegister, typeOf, WAITS_FOR } from "./record-types-asked-for-values.ts";

const register = runSync(readRegister);

/** An exercise as its schema asks for it today, with no plan yet. Test values. */
const exercise = { id: "test-a", objective: "Test words", kind: "full" };
test(`exercise has to take a drill of an emergency plan: ${CHANGES.drills_of_an_emergency_plan.change}`, { todo: "needs the type emergency-plan" }, () => {
  assert.deepEqual(validate("exercise", { ...exercise, plan: "test-plan" }).errors, [], "a drill of a continuity plan is taken, as today");
  assert.equal(validate("exercise", exercise).ok, false, "a drill of no plan is refused, as today");
  adds(CHANGES.drills_of_an_emergency_plan, ["id", "kind", "objective"]);
  assert.deepEqual(validate("exercise", { ...exercise, emergency_plan: "test-plan" }).errors, [], "a drill of an emergency plan is taken");
  assert.equal(validate("exercise", { ...exercise, emergency_plan: "Not an id" }).ok, false, "a plan that is not an id is refused");
  const refs = (typeOf("exercise")?.refs ?? []).map((r) => `${r.field} ${r.to}`);
  for (const ref of ["plan continuity-plan", "emergency_plan emergency-plan"]) assert.ok(refs.includes(ref), `the pointer is declared: ${ref}`);
});

for (const c of CHOICES) if (c.holder === WAITS_FOR) {
  test(`${c.holder} has to hold what this choice gives it: ${c.question}`, () => {
    assert.ok(typeOf(c.holder!), `${c.holder} is a record type`);
    for (const at of c.contents) assert.equal(itemOf(register, at).holder, c.holder, `${named(at)}: ${itemOf(register, at).item}`);
  });
}

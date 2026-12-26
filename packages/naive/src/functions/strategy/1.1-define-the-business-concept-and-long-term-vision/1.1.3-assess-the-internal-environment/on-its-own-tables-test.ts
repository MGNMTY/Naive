// Process 1.1.3 "Assess the internal environment" on a real Postgres, onto the record tables its own schemas make.
// 1.1.3.3 and 1.1.3.5 are not written, and nothing is connected to the business yet, so the run is left waiting there.
// The model's answers are stand-ins.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.3-assess-the-internal-environment/on-its-own-tables-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { onTables } from "../../../../interfaces/tests/on-tables-for-tests.ts";
import { program } from "./program.ts";

const limit = (id: string) => ({ id, statement: `TEST ONLY never ${id}`, why: "TEST ONLY one person does it all", source: "people/team-plan" });
const point = (item: string, ...evidence: readonly string[]) => ({ item, evidence });
const left = await onTables(program, {
  says: {
    "people/team-plan": { fill: { roles: [{ id: "founder", occupant: "person", needed_by: "discovery", status: "filled" }] } },
    "strategy/goals": { fill: { statement: "TEST ONLY ten paying customers", kind: "venture" } },
    product: { fill: { name: "TEST ONLY home massage", description: "TEST ONLY a massage at home" } },
    "it/connections": { no: "TEST ONLY nothing is connected yet" },
  },
  approves: { constraints: {} },
  answers: {
    organizationLimits: [JSON.stringify([{ must_not: [limit("hire")] }])],
    operationsLimits: [JSON.stringify([{ must_not: [limit("hire"), limit("travel-far")] }])],
    strengthsAndWeaknesses: [JSON.stringify([{ strengths: [point("TEST ONLY it is known by name", "product/test-only-home-massage")], weaknesses: [point("TEST ONLY one person does it all", "people/team-plan")] }])],
  },
});
after(left.stop);

test("every record it kept says the same in its own table, and nothing else is there", () => {
  assert.deepEqual(left.differ, []);
  const { request: _asked, ...kept } = left.tables;
  assert.deepEqual(kept, { team_plan: 1, goal: 1, product: 1, constraints: 1, swot: 1 });
});

test("what is written of it is met, and the founder approved the limits", () => {
  assert.deepEqual(left.met.toSorted(), ["1.1.3.1", "1.1.3.2", "1.1.3.6"]);
  assert.match(left.ended, /^waiting/);
});

test("SQL lists the limits the founder approved, and joins a strength to the record that shows it", async () => {
  assert.deepEqual(await left.ask("select x ->> 'id' as id from constraints, jsonb_array_elements(rest -> 'must_not') x order by 1"), [{ id: "hire" }, { id: "travel-far" }]);
  assert.deepEqual(await left.ask("select p.name from swot s, jsonb_array_elements(s.rest -> 'strengths') x join product p on x -> 'evidence' ? ('product/' || p.id)"), [{ name: "TEST ONLY home massage" }]);
});

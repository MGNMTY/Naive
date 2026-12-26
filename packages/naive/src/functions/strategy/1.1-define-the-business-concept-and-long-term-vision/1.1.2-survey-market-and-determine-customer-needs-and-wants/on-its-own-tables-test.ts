// Process 1.1.2 "Survey market and determine customer needs and wants" on a real Postgres, onto the record tables its own schemas make.
// It goes as far as it can without an interview. A customer interview is never made up, not even here, so the person says
// nobody was interviewed yet, and what 1.1.2.2 and 1.1.2.3 write is not run by this test. The model's answers are stand-ins.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/on-its-own-tables-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { onTables } from "../../../../interfaces/tests/on-tables-for-tests.ts";
import { program } from "./program.ts";

const plan = { venture: "magnanimity", assumptions: [{ id: "trust", statement: "TEST ONLY trust is what stops them", item: "problem", test: "TEST ONLY ask ten of them", pass: "TEST ONLY six say so unprompted", by: "2027-01-31", status: "open" }] };
const registration = { id: "trust-first", status: "draft", title: "TEST ONLY trust", thesis: { statement: "TEST ONLY trust is what stops them", falsified_if: "TEST ONLY fewer than six say so" } };
const left = await onTables(program, {
  says: {
    "strategy/problem": { fill: { statement: "TEST ONLY people cannot find a massage they trust", segment: "TEST ONLY adults with back pain" } },
    "strategy/icp": { fill: { who: "TEST ONLY adults with back pain" } },
    "validation/interviews": { no: "TEST ONLY nobody was interviewed yet" },
  },
  approves: { "pre-registration": { status: "registered", registered_at: "2026-12-26T09:00:00Z", registered_by: "test-person" } },
  answers: { planResearch: [JSON.stringify([plan])], draftRegistration: [JSON.stringify([registration])] },
  answersThen: { draftRegistration: ["[]"] },
});
after(left.stop);

test("every record it kept says the same in its own table, and nothing else is there", () => {
  assert.deepEqual(left.differ, []);
  const { request: _asked, ...kept } = left.tables;
  assert.deepEqual(kept, { validation_problem: 1, icp: 1, validation_plan: 1, pre_registration: 1 });
});

test("it stops at the interviews nobody has held, and says so", () => {
  assert.match(left.ended, /^waiting/);
  assert.match(left.asked.at(-1) ?? "", /validation\/interviews/);
  assert.deepEqual(left.met, []);
});

test("SQL finds the test a person registered, by when they did and by its claim", async () => {
  assert.deepEqual(await left.ask("select id, registered_by, rest -> 'thesis' ->> 'falsified_if' as fails_if from pre_registration where status = 'registered' and registered_at < '2026-12-27'"),
    [{ id: "trust-first", registered_by: "test-person", fails_if: "TEST ONLY fewer than six say so" }]);
});

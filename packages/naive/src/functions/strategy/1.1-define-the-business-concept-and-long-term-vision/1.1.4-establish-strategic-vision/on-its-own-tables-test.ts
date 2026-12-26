// Process 1.1.4 "Establish strategic vision" on a real Postgres, onto the record tables its own schemas make.
// 1.1.4.2 is not written, so the run is left waiting there. The model's answer is a stand-in.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.4-establish-strategic-vision/on-its-own-tables-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { onTables } from "../../../../interfaces/tests/on-tables-for-tests.ts";
import { program } from "./program.ts";

const vision = { statement: "TEST ONLY a trusted hand in every street", end_state: "TEST ONLY anyone in Austin can book a massage they trust within a day", horizon: 2030 };
/** Another element's request for the same record type, which is none of this process's business. */
const another = { id: "launch-words", wants: "marketing-message", about: "TEST ONLY words for the launch", from: "3.2.4.4", basis: ["TEST ONLY"], raised: "2026-12-25", status: "requested" };
const left = await onTables(program, {
  there: { request: [another] },
  says: {
    "strategy/problem": { fill: { statement: "TEST ONLY people cannot find a massage they trust", segment: "TEST ONLY adults with back pain" } },
    "strategy/constraints": { fill: { must_not: [{ id: "borrow", statement: "TEST ONLY never borrow", why: "TEST ONLY one bad winter would close us" }] } },
  },
  approves: { vision: {} },
  answers: { vision: [JSON.stringify([vision])] },
});
after(left.stop);

test("every record it kept says the same in its own table, and nothing else is there", () => {
  assert.deepEqual(left.differ, []);
  const { request: _asked, ...kept } = left.tables;
  assert.deepEqual(kept, { validation_problem: 1, constraints: 1, vision: 1 });
});

test("what is written of it is met, and it waits only on the activity nobody has written", () => {
  assert.deepEqual(left.met, ["1.1.4.1", "1.1.4.3"]);
  assert.equal(left.ended, "waiting: 1.1.4.2 waits on the activity is written");
});

test("SQL finds the vision by its year, and the two functions asked to tell it", async () => {
  assert.deepEqual(await left.ask("select statement from vision where horizon <= 2030"), [{ statement: vision.statement }]);
  assert.deepEqual(await left.ask("select wants from request where from_ = '1.1.4.3' and about like '%' || (select statement from vision) || '%' order by wants"), [{ wants: "marketing-message" }, { wants: "stakeholder-update" }]);
});

test("it reads only the requests it raised, and the request table is what says which those are", async () => {
  const mine = async () => (await left.reads("operations/requests")).map((r) => r.id);
  assert.deepEqual(await mine(), ["vision-marketing-message-1", "vision-stakeholder-update-1", "wants-vision"]);
  assert.deepEqual(await left.ask("select id from request where id = 'launch-words'"), [{ id: another.id }]);
  await left.tamper("update request set from_ = '3.2.4.4' where id = 'vision-marketing-message-1'");
  assert.deepEqual(await mine(), ["vision-stakeholder-update-1", "wants-vision"]);
});

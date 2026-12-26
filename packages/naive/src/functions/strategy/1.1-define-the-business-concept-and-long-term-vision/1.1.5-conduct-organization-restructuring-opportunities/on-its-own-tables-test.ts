// Process 1.1.5 "Conduct organization restructuring opportunities" on a real Postgres, onto the record tables its own schemas make.
// Every activity of it is met. The model's drafts and its judges' answers are stand-ins; the decision on the deal is the
// test person's.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.5-conduct-organization-restructuring-opportunities/on-its-own-tables-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { onTables } from "../../../../interfaces/tests/on-tables-for-tests.ts";
import { program } from "./program.ts";

const deal = { id: "sell-studio", name: "TEST ONLY sell the studio", status: "proposed", kind: "divestiture", side: "seller", structure: "asset-purchase", target: "TEST ONLY the studio and its two tables" };
const looked = { ...deal, diligence: [{ area: "financial", question: "TEST ONLY does it serve a goal?", finding: "TEST ONLY it lost money for three years", cleared: true }], conditions: ["TEST ONLY the landlord agrees"] };
/** Another element's request for the ownership record, which names the same deal and carries nothing out. */
const another = { id: "who-owns-what", wants: "ownership", about: "TEST ONLY who owns the studio", from: "9.9.2.1", basis: ["strategy/corporate-transactions/sell-studio"], raised: "2026-12-25", status: "requested" };
const left = await onTables(program, {
  there: { request: [another] },
  says: {
    "strategy/goals": { fill: { statement: "TEST ONLY ten paying customers", kind: "venture" } },
    "strategy/constraints": { fill: { must_not: [{ id: "borrow", statement: "TEST ONLY never borrow", why: "TEST ONLY one bad winter would close us" }] } },
    "governance/ownership": { fill: { updated: "2026-12-26", unit: "units", classes: [{ id: "common", kind: "common" }] } },
    "sell-studio": { fill: {} },
  },
  approves: { "corporate-transaction": {} },
  answers: {
    identifyDeals: [JSON.stringify([deal])], investigateDeals: [JSON.stringify([looked])],
    acquisitionFits: ["other-kind"], mergerFits: ["other-kind"], demergerFits: ["other-kind"], divestitureFits: ["fits"],
  },
  answersThen: { identifyDeals: ["[]"] },
});
after(left.stop);

test("every record it kept says the same in its own table, and nothing else is there", () => {
  assert.deepEqual(left.differ, []);
  const { request: _asked, ...kept } = left.tables;
  assert.deepEqual(kept, { goal: 1, constraints: 1, ownership: 1, corporate_transaction: 1 });
});

test("every activity is met, and the person was asked about the deal", () => {
  assert.equal(left.ended, "done: every activity is met: 1.1.5.1, 1.1.5.2, 1.1.5.3");
  assert.ok(left.asked.includes("sell-studio"), left.asked.join(", "));
});

test("SQL finds the deal in force, and joins it to the request that carries it out", async () => {
  assert.deepEqual(await left.ask("select d.name, d.conditions, r.wants from corporate_transaction d join request r on r.basis @> array['strategy/corporate-transactions/' || d.id] where d.status = 'active' and r.from_ = '1.1.5.3'"),
    [{ name: deal.name, conditions: looked.conditions, wants: "ownership" }]);
});

test("another element's request for the same deal does not stand for its own", async () => {
  assert.deepEqual((await left.reads("operations/requests")).map((r) => [r.id, r.value["from"]]), [["carry-out-sell-studio", "1.1.5.3"]]);
});

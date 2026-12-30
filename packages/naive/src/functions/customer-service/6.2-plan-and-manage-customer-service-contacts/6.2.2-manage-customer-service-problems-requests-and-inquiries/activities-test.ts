// What the frozen cases of 6.2.2.6 do not try: several openings at once, a case with none, one that was handed on already,
// and the runs themselves, one after another. Triage has its own test beside it.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { question } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { on, runDays } from "../run-for-tests.ts";
import { opportunityWanted } from "./6.2.2.6-deliver-opportunity-to-sales-team/opportunity-wanted.ts";
import { program } from "./program.ts";

const opening = (id: string, sales_opening: Value, more: Value = {}): Value => ({ ...question, id, sales_opening, ...more });

test("6.2.2.6 asks once for each case with an answer, whichever stands first, and for none handed on already", () => {
  const all = [question, opening("one", { need: "More seats", answer: "Please call" }), opening("open", { need: "A bigger plan" }), opening("two", { need: "Training", answer: "Maybe in May" }, { customer: "other-customer" }),
    opening("done", { need: "An add-on", answer: "Yes", opportunity: "test-opportunity" })];
  const asked = opportunityWanted(on("2027-01-05", [[SupportCase, all]]));
  assert.deepEqual(asked.map((r) => [r.id, r.value["basis"], r.value["raised"]]), [["wants-opportunity--support-case--one", ["support-case/one"], "2027-01-05"], ["wants-opportunity--support-case--two", ["support-case/two"], "2027-01-05"]]);
  assert.match(String(asked[1]?.value["about"]), /other-customer needs: Training.*Maybe in May/);
});

test("6.2.2.6 waits on an ordinary case and asks nobody to try again", async () => {
  const [left] = await runDays(program, "6.2.2.6", [{ day: "2027-01-02", put: [[SupportCase, [question]]] }]);
  assert.deepEqual([left?.outcome, left?.waitsOn, left?.of(Request).length], ["waiting", undefined, 0]);
  assert.match(left?.why ?? "", /a customer stated a need on a case and said whether they want to hear more/);
});

test("6.2.2.6 writes each request once over many days, and asks a person to withdraw only the one whose case is gone", async () => {
  const left = await runDays(program, "6.2.2.6", [
    { day: "2027-01-02", put: [[SupportCase, [opening("one", { need: "More seats", answer: "Yes" })]]] },
    { day: "2027-01-03", put: [[SupportCase, [opening("two", { need: "Training", answer: "Yes" })]]] }, { day: "2027-01-04", gone: [[SupportCase, "one"]] },
  ]);
  assert.deepEqual(left.map((l) => l.outcome), ["done", "done", "waiting"]);
  assert.deepEqual(left.map((l) => l.of(Request).map((r) => [r["id"], r["raised"]])), [
    [["wants-opportunity--support-case--one", "2027-01-02"]], [["wants-opportunity--support-case--one", "2027-01-02"], ["wants-opportunity--support-case--two", "2027-01-03"]], [["wants-opportunity--support-case--one", "2027-01-02"], ["wants-opportunity--support-case--two", "2027-01-03"]],
  ]);
  assert.match(left[2]?.waitsOn ?? "", /6\.2\.2\.6\.N3/);
});

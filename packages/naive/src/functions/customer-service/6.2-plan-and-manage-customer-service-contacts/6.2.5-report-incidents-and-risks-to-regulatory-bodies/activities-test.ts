// What the frozen cases of 6.2.5 do not try: several duties, harms and recalls at once, duties of another kind, nothing to
// tell, and the runs themselves, one after another.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.5-report-incidents-and-risks-to-regulatory-bodies/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { duty, harmed, question, recall } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { on, runDays } from "../run-for-tests.ts";
import { filingWanted } from "./filing-wanted.ts";
import { program } from "./program.ts";

const notice = (id: string, more: Value = {}): Value => ({ ...duty, id, kind: "notice", ...more });

test("6.2.5 asks once for each notice that is not met, each with every harm and recall, and for no other duty", () => {
  const duties = [notice("tax", { kind: "tax" }), notice("report", { kind: "report" }), notice("met", { status: "met" }), notice("one", { authority: "First authority" }), notice("late", { authority: "Second authority", status: "missed", due_date: "2026-12-30" })];
  const cases = [question, harmed, { ...harmed, id: "second-harm", harm: { worst: "incident", description: "A near miss" } }], recalls = [{ ...recall, id: "off", status: "withdrawn" }, recall];
  const asked = filingWanted(on("2027-01-05", [[Obligation, duties], [SupportCase, cases], [Recall, recalls]]));
  assert.deepEqual(asked.map((r) => r.id), ["wants-filing--2026-12-15--obligation--one", "wants-filing--2026-12-30--obligation--late"]);
  assert.deepEqual(asked[1]?.value["basis"], ["obligation/late", "support-case/test-harm", "support-case/second-harm", "recall/test-recall"]);
  assert.match(String(asked[1]?.value["about"]), /Second authority by 2026-12-30.*Test harm.*A near miss.*Test hazard/);
});

test("6.2.5 waits while nothing happened, and nobody is asked for a case or a recall that need not exist", async () => {
  const [left] = await runDays(program, "6.2.5.N1", [{ day: "2027-01-02", put: [[Obligation, [notice("one")]]] }]);
  assert.deepEqual([left?.outcome, left?.waitsOn, left?.of(Request).length], ["waiting", undefined, 0]);
  assert.match(left?.why ?? "", /a case names a harm or a recall stands/);
});

test("6.2.5 adds a second harm to the request nobody has answered, writes nothing twice, and asks to withdraw it once nothing is left to tell", async () => {
  const left = await runDays(program, "6.2.5.N1", [
    { day: "2027-01-02", put: [[Obligation, [notice("one")]], [SupportCase, [harmed]]] }, { day: "2027-01-03", put: [[SupportCase, [{ ...harmed, id: "second-harm" }]]] }, { day: "2027-01-04" },
    { day: "2027-01-05", gone: [[SupportCase, "test-harm"], [SupportCase, "second-harm"]] },
  ]);
  assert.deepEqual(left.map((l) => [l.outcome, l.of(Request).length]), [["done", 1], ["done", 1], ["done", 1], ["waiting", 1]]);
  assert.deepEqual(left.map((l) => l.of(Request)[0]?.["basis"]), [["obligation/one", "support-case/test-harm"], ...Array.from({ length: 3 }, () => ["obligation/one", "support-case/second-harm", "support-case/test-harm"])]);
  assert.match(left[3]?.waitsOn ?? "", /6\.2\.5\.N1\.N3/);
});

test("6.2.5 asks on the new day when a duty is due on another day, and to withdraw the request for the old one", async () => {
  const left = await runDays(program, "6.2.5.N1", [
    { day: "2027-01-02", put: [[Obligation, [notice("one")]], [SupportCase, [harmed]]] }, { day: "2027-01-03", put: [[Obligation, [notice("one", { due_date: "2027-01-20" })]]] },
  ]);
  assert.deepEqual(left.map((l) => l.of(Request).map((r) => r["id"]).toSorted()), [["wants-filing--2026-12-15--obligation--one"], ["wants-filing--2026-12-15--obligation--one", "wants-filing--2027-01-20--obligation--one"]]);
  assert.match(left[1]?.waitsOn ?? "", /6\.2\.5\.N1\.N3/);
});

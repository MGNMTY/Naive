// What the worked example of 6.4.4 does not try: several duties and recalls at once, a duty nothing is owed under, a
// number nobody wrote down, the first day of a year, and a person who withdraws the request.
//   node packages/naive/src/functions/customer-service/6.4-manage-product-recalls-and-regulatory-audits/6.4.4-submit-regulatory-reports/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { duty, recall } from "../../silent-activities/given.ts";
import { TODAY, type Value } from "../../silent-activities/shape.ts";
import { onBusiness, type TestBusiness } from "../../business-for-tests.ts";
import { program } from "./program.ts";

const on = (duties: readonly Value[], recalls: readonly Value[], t: (_b: TestBusiness) => Promise<void>, today = TODAY) => () => onBusiness(program, today, async (b) => {
  for (const d of duties) b.put(Obligation, d);
  for (const r of recalls) b.put(Recall, r);
  await t(b);
});
const second = { ...recall, id: "second-recall", product: "second-product", units: 40, remedied: 3 };
const aboutOf = (b: TestBusiness, id: string): string => String(b.records(Request).find((r) => r["id"] === id)?.["about"]);

test("each duty to report gets a request of its own, and a second run writes nothing more", on([duty, { ...duty, id: "second-duty", authority: "Second authority" }], [recall], async (b) => {
  assert.equal((await b.run()).trace.outcome, "done");
  const first = b.records(Request);
  assert.deepEqual(first.map((r) => r["id"]), ["wants-filing--2026-12-15--obligation--second-duty", "wants-filing--2026-12-15--obligation--test-duty"]);
  assert.match(aboutOf(b, "wants-filing--2026-12-15--obligation--second-duty"), /Second authority/);
  assert.equal((await b.run()).trace.outcome, "done");
  assert.deepEqual(b.records(Request), first);
}));

test("a report covers every recall that runs, and leaves out one that is over", on([duty], [recall, second, { ...recall, id: "old-recall", status: "closed" }], async (b) => {
  await b.run();
  const [r] = b.records(Request);
  assert.deepEqual([b.records(Request).length, r?.["basis"]], [1, ["obligation/test-duty", "recall/second-recall", "recall/test-recall"]]);
  assert.match(aboutOf(b, "wants-filing--2026-12-15--obligation--test-duty"), /second-recall.*3 of 40.*test-recall.*6 of 10/);
}));

test("no report is asked for under a tax, a duty that was met, or once every recall is over, and the run is done", async () => {
  for (const [d, r] of [[{ ...duty, kind: "tax" }, recall], [{ ...duty, status: "met" }, recall], [duty, { ...recall, status: "closed" }]] as const) {
    await on([d], [r], async (b) => {
      assert.equal((await b.run()).trace.outcome, "done");
      assert.deepEqual(b.records(Request), []);
    })();
  }
});

test("a number nobody wrote down is said to be missing and is never nought", on([duty], [{ id: "test-recall", status: "in-progress", product: "test-product", hazard: "Test hazard", remedy: "refund", units: 10 }], async (b) => {
  await b.run();
  const about = aboutOf(b, "wants-filing--2026-12-15--obligation--test-duty");
  assert.match(about, /nobody wrote down how many units were put right/);
  assert.doesNotMatch(about, /\b0\b/);
}));

test("a request raised in January carries that day", on([{ ...duty, due_date: "2027-01-15" }], [recall], async (b) => {
  await b.run();
  assert.equal(b.records(Request)[0]?.["raised"], "2027-01-01");
  assert.match(aboutOf(b, "wants-filing--2027-01-15--obligation--test-duty"), /2027-01-15/);
}, "2027-01-01"));

test("a request for a report no longer owed is withdrawn only on a person's yes, and the run is then done", on([duty], [recall], async (b) => {
  await b.run();
  b.put(Recall, { ...recall, status: "withdrawn" });
  const asked = await b.run();
  assert.deepEqual([[...asked.asks.keys()], b.records(Request)[0]?.["status"]], [["wants-filing--2026-12-15--obligation--test-duty"], "requested"]);
  const after = await b.say(asked, { answer: "confirm" });
  assert.deepEqual([b.records(Request)[0]?.["status"], after.trace.outcome], ["withdrawn", "done"]);
}));

test("a report owed every month is asked for again on its next day, also after the first request was answered", on([duty], [recall], async (b) => {
  await b.run();
  b.put(Request, { ...b.records(Request)[0], status: "accepted" });
  b.put(Obligation, { ...duty, due_date: "2027-01-15" });
  assert.equal((await b.run()).trace.outcome, "done");
  assert.deepEqual(b.records(Request).map((r) => [r["id"], r["status"]]).toSorted(), [["wants-filing--2026-12-15--obligation--test-duty", "accepted"], ["wants-filing--2027-01-15--obligation--test-duty", "requested"]]);
}));

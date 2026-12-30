// What the frozen cases of 6.2.3.5 do not try: several reasons at once, a complaint with no reason, a month in the new year,
// nothing due, and the runs themselves, one after another.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { complaint, metric, question } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { on, runDays } from "../run-for-tests.ts";
import { complaintsUpheld } from "./6.2.3.5-analyze-customer-complaints-and-response-redressal/complaints-upheld.ts";
import { program } from "./program.ts";

const about = (id: string, reason: string, findings: readonly (string | undefined)[], day = "2026-12-10"): Value =>
  ({ ...complaint, id, reason, opened: `${day}T09:00:00Z`, complaint: { issues: findings.map((finding) => ({ issue: "Test issue", ...(finding ? { finding } : {}) })) } });
const upheld = [Metric, [metric("complaints-upheld")]] as const;

test("6.2.3.5 in January reads December, one reading for each reason, and a complaint counts once however many issues it has", () => {
  const all = [question, about("one", "price", ["not-upheld", "partly-upheld", "upheld"]), about("two", "price", ["not-upheld"]), about("three", "delivery", ["not-upheld", undefined]),
    about("four", "delivery", [undefined]), about("five", "delivery", ["upheld"], "2027-01-02"), { ...about("six", "", ["upheld"]), reason: undefined }];
  const rows = complaintsUpheld(on("2027-01-05", [[SupportCase, all], upheld]));
  assert.deepEqual(rows.map((r) => [r.id, r.value["entity"], r.value["value"], r.value["count"]]), [
    ["complaints-upheld-delivery-2026-12-1", "delivery", 0, 1], ["complaints-upheld-price-2026-12-1", "price", 1, 2], ["complaints-upheld-reason-not-recorded-2026-12-1", "reason-not-recorded", 1, 1],
  ]);
  assert.ok(rows.every((r) => r.value["period_start"] === "2026-12-01" && r.value["as_of"] === "2026-12-31"));
});

test("6.2.3.5 waits on a month with no complaint, and adds only the reading that changed", async () => {
  const left = await runDays(program, "6.2.3.5", [
    { day: "2027-01-02", put: [[SupportCase, [{ ...question, opened: "2026-12-03T09:00:00Z" }]], upheld] },
    { day: "2027-01-03", put: [[SupportCase, [about("one", "price", ["upheld"]), about("two", "delivery", ["upheld"])]]] }, { day: "2027-01-04" },
    { day: "2027-01-05", put: [[SupportCase, [about("two", "delivery", ["not-upheld"])]]] },
  ]);
  assert.deepEqual(left.map((l) => [l.outcome, l.waitsOn, l.of(MetricReading).length]), [["waiting", undefined, 0], ["done", undefined, 2], ["done", undefined, 2], ["done", undefined, 3]]);
  assert.match(left[0]?.why ?? "", /a complaint of last month has a finding/);
  assert.deepEqual(left[3]?.of(MetricReading).map((r) => [r["id"], r["value"]]), [["complaints-upheld-delivery-2026-12-1", 1], ["complaints-upheld-delivery-2026-12-2", 0], ["complaints-upheld-price-2026-12-1", 1]]);
});

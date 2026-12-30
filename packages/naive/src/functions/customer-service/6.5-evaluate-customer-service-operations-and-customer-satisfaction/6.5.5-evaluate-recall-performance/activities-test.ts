// What the frozen cases of 6.5.5 do not try: several recalls, a month later, a review that was held, and no recall left.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { metric, recall } from "../../silent-activities/given.ts";
import { patched, type Value } from "../../silent-activities/shape.ts";
import { given, having, lacking, playOn, rows } from "../play-activity.ts";
import { program } from "./program.ts";

const ME = "6.5.5.N1";
const over = (id: string, more: Value = {}): Value => ({ ...recall, id, status: "closed", ...more });
const recalls = given([Metric, [metric("recall-remedied")]], [Recall, [over("one"), over("two", { units: 3, remedied: 1 }), over("running", { status: "in-progress" }), over("dropped", { status: "withdrawn" })]]);
const read = (wrote: readonly Value[]) => rows(wrote.filter((v) => "metric" in v), "id", "value", "count");

test("each recall that is over is read and gets its own request, and one that is not over gets neither", () => {
  const { wrote, after, ends } = playOn(program, ME, "2026-12-10", recalls);
  assert.deepEqual(read(wrote), [["recall-remedied-2026-11-one-1", 0.6, 10], ["recall-remedied-2026-11-two-1", 0.33, 3]]);
  assert.deepEqual(rows(wrote.filter((v) => "wants" in v), "id", "from", "basis"), [["wants-postmortem--recall--one", "6.5.5", ["recall/one"]], ["wants-postmortem--recall--two", "6.5.5", ["recall/two"]]]);
  assert.deepEqual([playOn(program, ME, "2026-12-10", after).wrote, ends], [[], "done"]);
});

test("a recall is read once and not every month, and a count corrected in January is a reading of December", () => {
  const first = playOn(program, ME, "2026-12-10", recalls).after;
  assert.deepEqual(rows([playOn(program, ME, "2027-01-10", first)], "wrote", "ends"), [[[], "done"]]);
  const corrected = playOn(program, ME, "2027-01-10", having(first, Recall, over("one", { remedied: 9 }), over("two", { units: 2, remedied: 1 })));
  assert.deepEqual(read(corrected.wrote), [["recall-remedied-2026-12-one-1", 0.9, 10], ["recall-remedied-2026-12-two-1", 0.5, 2]]);
  assert.deepEqual(playOn(program, ME, "2027-01-11", corrected.after).wrote, []);
});

test("a recall whose review was held is not asked about, and one with no count is asked about with no figure", () => {
  const uncounted = patched(over("uncounted"), { units: null, remedied: null });
  const { wrote, ends } = playOn(program, ME, "2026-12-10", given([Metric, [metric("recall-remedied")]], [Recall, [over("held", { review: "test-review" }), uncounted]]));
  assert.deepEqual([read(wrote).flat(), rows(wrote.filter((v) => "wants" in v), "id"), ends], [["recall-remedied-2026-11-held-1", 0.6, 10], [["wants-postmortem--recall--uncounted"]], "done"]);
  assert.match(String(wrote.find((v) => "wants" in v)?.["about"]), /was not recorded/);
});

test("nothing is written while no recall is over, and a person is asked about a request even when no recall is left", () => {
  assert.deepEqual(rows([playOn(program, ME, "2026-12-10", lacking(recalls, Recall, "one", "two"))], "wrote", "asks", "ends"), [[[], [], "done"]]);
  assert.equal(playOn(program, ME, "2026-12-10", given([Metric, [metric("recall-remedied")]])).ends, "waits");
  const first = playOn(program, ME, "2026-12-10", recalls).after;
  assert.deepEqual(rows([playOn(program, ME, "2026-12-11", lacking(first, Recall, "one", "two", "running", "dropped"))], "wrote", "asks", "ends"), [[[], ["wants-postmortem--recall--one", "wants-postmortem--recall--two"], "done"]]);
});

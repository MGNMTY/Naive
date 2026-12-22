import { test } from "node:test";
import assert from "node:assert/strict";
import { afterHeadMoved, answersFrom, appendAt, duplicateOf, judgeAll, recordTime, signedFields, stepsOnReplay } from "./compare-append.ts";

test("an append lands only at the model's last sequence the writer read (models/judge-at-head)", () => {
  assert.deepEqual(appendAt(7, 7), { _tag: "Appended", seq: 8 });
  assert.deepEqual(appendAt(8, 7), { _tag: "HeadMoved", last: 8 });
});

test("after HeadMoved, a moved subject goes back to the signer; anything else is judged again (models/seen-by-signer)", () => {
  assert.equal(afterHeadMoved(3, 3), "judge-again");
  assert.equal(afterHeadMoved(3, 4), "back-to-signer");
});

test("the door stamps table version and vocabulary; the signer signs what it saw and a digest of the payload", () => {
  const f = signedFields as readonly string[];
  assert.ok(!f.includes("tableversion") && !f.includes("vocabulary") && !f.includes("expected"));
  assert.ok(f.includes("accepts") && f.includes("payloadDigest") && !f.includes("data"));
});

test("held and refused lines are never stepped by replay", () => {
  assert.equal(stepsOnReplay({ _tag: "moved", events: [{ guardsHeld: ["funded"], overridden: [] }] }), true);
  assert.equal(stepsOnReplay({ _tag: "held", draft: "d1" }), false);
  assert.equal(stepsOnReplay({ _tag: "refused", rule: "no-row" }), false);
});

test("the same envelope twice lands once; the same id over other bytes is refused", () => {
  const lines = new Map([["env-1", { seq: 12, signed: "abc" }]]);
  const lineOf = (id: string) => lines.get(id) ?? null;
  assert.deepEqual(duplicateOf(lineOf, "env-1", "abc"), { _tag: "Same", seq: 12 });
  assert.deepEqual(duplicateOf(lineOf, "env-1", "xyz"), { _tag: "IdReused" });
  assert.deepEqual(duplicateOf(lineOf, "env-2", "abc"), { _tag: "New" });
});

test("record time never goes backwards", () => {
  assert.equal(recordTime("2026-12-22T09:00:00Z", "2026-12-22T09:00:05Z"), "2026-12-22T09:00:05Z");
  assert.equal(recordTime("2026-12-22T09:00:10Z", "2026-12-22T09:00:05Z"), "2026-12-22T09:00:10Z");
});

test("an overridden guard replays: the line records it, and replay reads its answer from the line", () => {
  const a = answersFrom({ guardsHeld: ["signed"], overridden: [{ guard: "money", reason: "paid in cash" }] });
  assert.equal(a("signed"), true);
  assert.equal(a("money"), true);
  assert.equal(a("other"), false);
});

test("events in one line are judged in order, all or nothing", () => {
  const step = (total: number, add: number) => (total + add > 10 ? { refused: "over-limit" } : total + add);
  assert.deepEqual(judgeAll(0, [3, 4], step), { _tag: "Moved", end: 7 });
  assert.deepEqual(judgeAll(0, [3, 9], step), { _tag: "Refused", at: 1, rule: "over-limit" });
});

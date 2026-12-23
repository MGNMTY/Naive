import { test } from "node:test";
import assert from "node:assert/strict";
import { admitRelease, answersFrom, compareReplays, judgeAll, pinMove, stepsOnReplay } from "./compare-append.ts";

test("held and refused lines are never stepped by replay", () => {
  assert.equal(stepsOnReplay({ _tag: "moved", events: [{ guardsHeld: ["funded"], overridden: [], timers: [] }] }), true);
  assert.equal(stepsOnReplay({ _tag: "held" }), false);
  assert.equal(stepsOnReplay({ _tag: "refused", rule: "no-row" }), false);
});

test("an overridden guard replays: the line records it, and replay reads its answer from the line", () => {
  const a = answersFrom({ guardsHeld: ["signed"], overridden: [{ guard: "money", reason: "paid in cash" }], timers: [] });
  assert.equal(a("signed"), true);
  assert.equal(a("money"), true);
  assert.equal(a("other"), false);
});

test("events in one line are judged in order, all or nothing", () => {
  const step = (total: number, add: number) => (total + add > 10 ? { refused: "over-limit" } : total + add);
  assert.deepEqual(judgeAll(0, [3, 4], step), { _tag: "Moved", end: 7 });
  assert.deepEqual(judgeAll(0, [3, 9], step), { _tag: "Refused", at: 1, rule: "over-limit" });
});

test("a release whose replay differs needs a new version; the same version is refused (models/replay-fix, nogate and onehistory)", () => {
  const histories = new Map([["a", 3]]);
  const oldReduce = (_h: string, seq: number) => seq * 1;
  const newReduce = (_h: string, seq: number) => seq * 2;
  const differs = compareReplays(histories, oldReduce, newReduce, (x, y) => x === y);
  assert.deepEqual(differs, { _tag: "Differs", history: "a", seq: 1 });
  assert.deepEqual(admitRelease(differs, false), { _tag: "Refused", rule: "replay-differs-same-version" });
  assert.deepEqual(admitRelease(differs, true), { _tag: "Release" });
  const same = compareReplays(histories, oldReduce, oldReduce, (x, y) => x === y);
  assert.deepEqual(admitRelease(same, false), { _tag: "Release" });
});

test("the door moves a pin itself only when the whole history replays the same and no new version is declared", () => {
  assert.deepEqual(pinMove({ _tag: "Same" }, 7, 7, false), { _tag: "DoorMoves" });
  assert.deepEqual(pinMove({ _tag: "Same" }, 7, 9, false), { _tag: "CheckAgain", from: 8 });
  assert.deepEqual(pinMove({ _tag: "Same" }, 7, 7, true), { _tag: "PersonDecides", why: "new-table-version" });
  assert.deepEqual(pinMove({ _tag: "Differs", history: "run/42", seq: 3 }, 7, 7, false), { _tag: "PersonDecides", why: "replay-differs" });
});

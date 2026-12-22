import { test } from "node:test";
import assert from "node:assert/strict";
import { admitRelease, answersFrom, appendAt, compareReplays, dueOnReplay, duplicateOf, judgeAll, recordTime, signedFields, startTimer, stepsOnReplay, subjectMoved, mayLeave, pinMove, restoreFrom } from "./compare-append.ts";

test("an append lands only at the model's last sequence the writer read (models/judge-at-head)", () => {
  assert.deepEqual(appendAt(7, 7), { _tag: "Appended", seq: 8 });
  assert.deepEqual(appendAt(8, 7), { _tag: "HeadMoved", last: 8 });
});

test("an act whose subject moved since the signer read it is refused SubjectMoved, on every append (models/seen-by-signer)", () => {
  const seqs = new Map([["draft/1", 2]]);
  const seqOf = (n: string) => seqs.get(n) ?? 0;
  assert.equal(subjectMoved([{ node: "draft/1", seen: 2 }], seqOf), null);
  assert.deepEqual(subjectMoved([{ node: "draft/1", seen: 1 }], seqOf), { node: "draft/1", seen: 1, now: 2 });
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

test("a deadline is read from the line that started it, so a changed rule never moves a past deadline (models/replay-fix, norecord)", () => {
  const line = { timers: [startTimer("review", (at) => at + 2, 10)] };
  const newRule = (at: number) => at + 5;
  assert.equal(dueOnReplay(line, "review"), 12);
  assert.notEqual(dueOnReplay(line, "review"), newRule(10));
  assert.equal(dueOnReplay({}, "review"), undefined);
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

test("a line's receipt, message and reads wait until the line is shipped outside the host", () => {
  assert.equal(mayLeave(4, 3), false);
  assert.equal(mayLeave(3, 3), true);
});

test("a restore starts from every shipped line, and refuses a gap", () => {
  assert.deepEqual(restoreFrom([{ seq: 2 }, { seq: 1 }]), { _tag: "Restored", lines: [{ seq: 1 }, { seq: 2 }] });
  assert.deepEqual(restoreFrom([{ seq: 1 }, { seq: 3 }]), { _tag: "Gap", missing: 2 });
});

test("the door moves a pin itself only when the whole history replays the same and no new version is declared", () => {
  assert.deepEqual(pinMove({ _tag: "Same" }, 7, 7, false), { _tag: "DoorMoves" });
  assert.deepEqual(pinMove({ _tag: "Same" }, 7, 9, false), { _tag: "CheckAgain", from: 8 });
  assert.deepEqual(pinMove({ _tag: "Same" }, 7, 7, true), { _tag: "PersonDecides", why: "new-table-version" });
  assert.deepEqual(pinMove({ _tag: "Differs", history: "run/42", seq: 3 }, 7, 7, false), { _tag: "PersonDecides", why: "replay-differs" });
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { accept, heldLine, withdraw } from "./held-draft.ts";

test("a held draft moves no state", () => {
  assert.equal(heldLine({ event: "close", heldAt: 4 }).moves, false);
});

test("an accept after the node moved is judged again and refused (models/held-draft, blind)", () => {
  let node = "open";
  const judge = (e: string) => (e === "close" && node === "open" ? { _tag: "Legal" as const } : { _tag: "Refused" as const, rule: "no-row" });
  const d = { event: "close", heldAt: 4 };
  node = "closed";
  assert.deepEqual(accept(d, judge, () => false), { kind: "refused", rule: "no-row" });
  node = "open";
  assert.deepEqual(accept(d, judge, () => false), { kind: "moved", event: "close" });
});

test("a draft is answered once: a second accept is refused (draft-answered)", () => {
  const answered = new Set<number>();
  const d = { event: "pay 5", heldAt: 9 };
  const legal = () => ({ _tag: "Legal" as const });
  assert.deepEqual(accept(d, legal, (n) => answered.has(n)), { kind: "moved", event: "pay 5" });
  answered.add(9);
  assert.deepEqual(accept(d, legal, (n) => answered.has(n)), { kind: "refused", rule: "draft-answered" });
});

test("a held draft never expires: an accept long after it was held is judged like any other", () => {
  const d = { event: "close", heldAt: 1 };
  assert.deepEqual(accept(d, () => ({ _tag: "Legal" as const }), () => false), { kind: "moved", event: "close" });
});

test("the agent may withdraw an unanswered draft, and a withdrawn draft cannot then be accepted", () => {
  const answered = new Set<number>();
  const d = { event: "pay 5", heldAt: 3 };
  assert.deepEqual(withdraw(d, (n) => answered.has(n)), { kind: "withdrawn", event: "pay 5" });
  answered.add(3);
  assert.deepEqual(accept(d, () => ({ _tag: "Legal" as const }), (n) => answered.has(n)), { kind: "refused", rule: "draft-answered" });
  assert.deepEqual(withdraw(d, (n) => answered.has(n)), { kind: "refused", rule: "draft-answered" });
});

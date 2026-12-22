import { test } from "node:test";
import assert from "node:assert/strict";
import { accept, heldLine } from "./held-draft.ts";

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

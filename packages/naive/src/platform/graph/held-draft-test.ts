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
  assert.deepEqual(accept(d, judge), { kind: "refused", rule: "no-row" });
  node = "open";
  assert.deepEqual(accept(d, judge), { kind: "moved", event: "close" });
});

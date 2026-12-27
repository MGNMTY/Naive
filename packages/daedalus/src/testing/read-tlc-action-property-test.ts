// TLC names a broken action property, one of the form `[][A]_vars`, with a small p. The dated master record's
// model breaks one (PastKept), and the canary must read it as that rule rather than as a run that could not start.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readTlc } from "./case.ts";

test("a broken action property reads as the rule TLC names", () => {
  assert.deepEqual(readTlc(13, "Error: Action property PastKept is violated.\nError: The behavior up to this point is:"), { verdict: "fail", text: "breaks PastKept" });
});

test("a broken property with a capital P still reads as its rule", () => {
  assert.deepEqual(readTlc(13, "Error: Temporal properties were violated.\nError: Property Live is violated."), { verdict: "fail", text: "breaks Live" });
});

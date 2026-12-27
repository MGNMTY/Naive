// TLC names a broken action property, one of the form `[][A]_vars`, with a small p. The canary must read such a run as
// the rule it broke, not as a run that could not start. The first line below is TLC 1.7.4's own, with its exit code 13.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readTlc } from "./case.ts";

test("a broken action property reads as the rule TLC names", () => {
  assert.deepEqual(readTlc(13, "Error: Action property PastKept is violated.\nError: The behavior up to this point is:"), { verdict: "fail", text: "breaks PastKept" });
});

test("a broken property with a capital P still reads as its rule", () => {
  assert.deepEqual(readTlc(13, "Error: Temporal properties were violated.\nError: Property Live is violated."), { verdict: "fail", text: "breaks Live" });
});

// TLC names a broken action property, one of the form `[][A]_vars`, with a small p. A reader that misses it reports the
// failure without its name, so a bug config that breaks one could never reach the verdict its case expects (EE-359).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readTlc } from "./case.ts";

test("a broken action property is a fail that names the property", () => {
  assert.deepEqual(readTlc(13, "Error: Action property PastKept is violated.\nError: The behavior up to this point is:"), { verdict: "fail", text: "breaks PastKept" });
});

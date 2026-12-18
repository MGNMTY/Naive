// A skeleton is open to claim (D11, claims): its acceptance tests fail until a builder fills the bodies, so the
// preflight reads it as `encoded`. Take must accept that, and nothing short of it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { claimable } from "./claims.ts";

test("a ready build is claimable", () => {
  assert.equal(claimable({ state: "ready", failing: [] }), "ready");
});
test("a skeleton whose only failing nodes are its acceptance tests is claimable", () => {
  assert.equal(claimable({ state: "encoded", failing: ["test/packages/naive/src/engine/kinds/box-test.ts"] }), "ready");
});
test("an encoded build with a frozen file changed is not claimable", () => {
  assert.equal(claimable({ state: "encoded", failing: ["test/a-test.ts", "frozen/box"] }), "encoded");
});
test("a build stopped at an earlier gate keeps its state", () => {
  assert.equal(claimable({ state: "modeled", failing: ["agreed/box"] }), "modeled");
  assert.equal(claimable({ state: "decided", failing: ["model/docs/master/daedalus/models/x/design.cfg"] }), "decided");
  assert.equal(claimable({ state: "designed", failing: ["path/scripts/x.ts"] }), "designed");
});
test("encoded with nothing failing is not a pass", () => {
  assert.equal(claimable({ state: "encoded", failing: [] }), "encoded");
});

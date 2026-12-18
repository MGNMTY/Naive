// A token line on every builder pull request (EE-417, Torian 2026-12-17 23:06Z): what a build cost to read and to write,
// advisory for a week, then required.
import { test } from "node:test";
import assert from "node:assert/strict";
import { REQUIRED_FROM, isBuilder, parseTokens, tokenVerdict } from "./token-line.ts";

test("the line reads tokens in and out, the model and the agent", () => {
  assert.deepEqual(parseTokens("Body\nTokens: in=120000 out=8000 model=glm-5.3 agent=hermes-glm:2026-12-18-1\nmore"),
    { in: 120_000, out: 8_000, model: "glm-5.3", agent: "hermes-glm:2026-12-18-1" });
  assert.deepEqual(parseTokens("  Tokens: in=1,200 out=30 model=claude-opus-5-5 agent=claude:session_01"), { in: 1200, out: 30, model: "claude-opus-5-5", agent: "claude:session_01" });
  assert.equal(parseTokens("no line here"), null);
  assert.equal(parseTokens("Tokens: in=lots out=3 model=x agent=y"), null);
});
test("a builder pull request carries the open-build label or a Claim: trailer", () => {
  assert.equal(isBuilder(["open-build"], []), true);
  assert.equal(isBuilder([], ["feat: x\n\nClaim: context-pack hermes-glm:2026-12-18-1"]), true);
  assert.equal(isBuilder(["docs"], ["docs: y"]), false);
});
test("a pull request that is not a builder's passes with or without a line", () => {
  assert.equal(tokenVerdict({ body: "", builder: false, today: "2027-01-10" }).level, "ok");
});
test("a builder's line passes and reports its ratio of tokens read to tokens written", () => {
  const v = tokenVerdict({ body: "Tokens: in=100000 out=4000 model=m agent=a:b", builder: true, today: "2026-12-18" });
  assert.equal(v.level, "ok");
  assert.match(v.message, /25/);
});
test("a builder's missing line warns before the required date and fails from it", () => {
  assert.equal(REQUIRED_FROM, "2026-12-24");
  assert.equal(tokenVerdict({ body: "", builder: true, today: "2026-12-23" }).level, "warn");
  assert.equal(tokenVerdict({ body: "", builder: true, today: "2026-12-24" }).level, "fail");
});

// Holds what the report says about the repository's own checks (cli.ts): a check that judges a change has nothing to say
// about a checkout with no change, and a failure is quoted by the line that failed.
//   node packages/daedalus/src/done/report-test.ts
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { hasNothingToJudge, whyOf } from "./cli.ts";

const OF_A_CHANGE = ["node", "a.ts", "--base", "{base}", "--head", "{head}"], OF_THE_REPOSITORY = ["node", "b.ts"];

test("a check of a change has nothing to judge where there is no change, and only there", () => {
  assert.equal(hasNothingToJudge(OF_A_CHANGE, { base: "abc", head: "abc" }), true);
  assert.equal(hasNothingToJudge(OF_A_CHANGE, { base: "abc", head: "def" }), false);
});

test("a check of the whole repository is always run", () => {
  assert.equal(hasNothingToJudge(OF_THE_REPOSITORY, { base: "abc", head: "abc" }), false);
  assert.equal(hasNothingToJudge(OF_THE_REPOSITORY, { base: "abc", head: "def" }), false);
});

test("a failure is quoted by the first line that failed, and by the last line when none says so", () => {
  assert.equal(whyOf("pass  one\nFAIL  two is broken\n  more\nFAIL  three\npass  four\n"), "FAIL  two is broken");
  assert.equal(whyOf("reading\nit stopped here\n"), "it stopped here");
  assert.equal(whyOf(""), "it said nothing");
});

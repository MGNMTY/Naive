// The reviewer stops a change only for a fault it can name that no other check covers (EE-777). What it is told is a text,
// so this holds the sentences the rule stands on, and that no older sentence says the opposite. The word its answer
// becomes is the workflow's, and `verifier-verdict-test.ts` runs that rule.
//   node packages/daedalus/scripts/ship/verifier-named-fault-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const told = readFileSync(new URL("verifier.md", import.meta.url), "utf8");

test("a statement nothing shows is no defect, and one that no required check settles is left out", () => {
  assert.match(told, /That nothing shows a statement is true is no defect\./);
  assert.match(told, /A statement you could not check, and that no required check settles, is no reason to stop a change: leave it out of your answer\./);
  assert.match(told, /Never write `nothing`/);
  assert.doesNotMatch(told, /stays unsettled|belong in `unsettled`|A doubt is/);
});
test("what a required check already reports is not the reviewer's to stop", () => {
  assert.match(told, /`defects`: each fault that no other check covers/);
  assert.match(told, /A `FAIL` line, a step that was stopped \(`exit 124`\) or not reached, and a source that was not opened \(`NOT OPENED HERE`\) are no defect/);
  assert.doesNotMatch(told, /is still a defect/);
});
test("it is told what is no fault: what the change left as it was, a wording that could be better, a case that could also have a test, and what it is not sure of", () => {
  assert.match(told, /Neither is something the change left as it was, a wording that could be better, or a case that could also have a test\./);
  assert.match(told, /When you are not sure that it is a fault, it is not one you can name\./);
});
test("a fault it can name still stops: something unrelated, code without a test, a loosened test, a false document, a secret", () => {
  for (const rule of [/New or changed code has a test that exercises it/, /no test that was there is loosened without the change saying so and why/, /It does what its title and body say, and nothing unrelated/, /Docs that the change makes false/, /No secrets, credentials/, /Saying a thing is built when it is not is a defect/]) assert.match(told, rule);
});

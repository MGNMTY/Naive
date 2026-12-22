// The proved answers rule of the open designs gate: a gap row a pull request writes or rewords starts with the fixed
// question's own words, and an answered one links a test, model or proof that exists at the head; a test is one test.ts runs. The rule is pure and tested on text in memory.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { questionsIn, unproved, type HeadPage, type Repo } from "./check-open-designs.ts";

const file = "docs/master/kernel/timeline/README.md";
const Q = (n: number) => `question ${n}`;
const page = (answers: Readonly<Record<number, string>>): HeadPage => ({ view: "kernel/timeline", file, text: ["## Gap table", "", "| # | State | Answer |", "|---|---|---|",
  ...Array.from({ length: 12 }, (_, i) => i + 1).map((n) => `| ${n} | ${answers[n] ?? `not applicable | ${Q(n)}: no actor`} |`)].join("\n") });
const repo: Repo = {
  files: new Set(["packages/x/line-test.ts", "packages/x/idle-test.ts", "packages/x/line.ts", "docs/master/kernel/models/admit/Admit.tla", "packages/x/lean/Line.lean"]),
  suite: '["the line", "node", ["packages/x/line-test.ts"]]',
  questions: new Map(Array.from({ length: 12 }, (_, i) => [i + 1, Q(i + 1)])),
};
const check = (answer: string, before: readonly HeadPage[] = []) => unproved(before, [page({ 3: `answered | ${Q(3)}: ${answer}` })], repo);

test("an answer that links only a section of its view fails, and names the file, the line and the question", () => {
  const found = check("one line per event ([Behavior](#behavior))");
  assert.equal(found.length, 1);
  assert.match(found[0]!, /kernel\/timeline\/README\.md:7 "Gap table" row 3/);
});
test("an answer that links code and no test fails", () => assert.equal(check("[line.ts](../../../../packages/x/line.ts)").length, 1));
test("an answer that links a test the suite runs passes, beside any other link", () =>
  assert.deepEqual(check("[Behavior](#behavior), [the test](../../../../packages/x/line-test.ts)"), []));
test("a test test.ts does not run proves nothing", () =>
  assert.match(check("[the test](../../../../packages/x/idle-test.ts)").join(), /idle-test\.ts is not run by test\.ts/));
test("a model and a proof are proof, by file and with an anchor", () => {
  assert.deepEqual(check("[the model](../models/admit/Admit.tla)"), []);
  assert.deepEqual(check("[the theorem](../../../../packages/x/lean/Line.lean#L4)"), []);
});
test("a file that is not there proves nothing", () => assert.match(check("[the model](../models/admit/Gone.tla)").join(), /Gone\.tla does not exist/));
test("an answer the base already holds word for word is not this change's, and a reworded one is", () => {
  const was = [page({ 3: `answered | ${Q(3)}: [Behavior](#behavior)` })];
  assert.deepEqual(check("[Behavior](#behavior)", was), []);
  assert.equal(check("see [Behavior](#behavior)", was).length, 1);
});
test("a row that is not applicable owes no proof", () => assert.deepEqual(unproved([], [page({})], repo), []));
test("a row that answers a question of its own fails, answered or not applicable", () => {
  const own = "[the test](../../../../packages/x/line-test.ts)";
  assert.match(unproved([], [page({ 8: `answered | The envelope after CloudEvents: ${own}` })], repo).join(), /row 8 does not start with its question, "question 8:"/);
  assert.equal(unproved([], [page({ 8: `answered | ${Q(6)}: ${own}` })], repo).length, 1);
  assert.equal(unproved([], [page({ 12: "not applicable | merging back is never done" })], repo).length, 1);
});
test("the fixed questions are read from the table of docs/master/README.md, all 12", () => {
  const asked = questionsIn(readFileSync(new URL("../../../../docs/master/README.md", import.meta.url), "utf8"));
  assert.deepEqual([...asked.keys()], Array.from({ length: 12 }, (_, i) => i + 1));
  assert.equal(asked.get(8), "What bounds its cost and time");
});

// The one sentence that says what a run used. Practice entries only.
//   node packages/naive/src/engine/program/run-total-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import type { CostEntry } from "./keeper.ts";
import { usedText } from "./run-total.ts";

const by = { run: "r", process: "1.1.1", step: "s", engine: "model", model: "test-model", attempt: 1, at: "2026-12-26T00:00:00Z" } as const;
const counted = (tokens_in: number, tokens_out: number, own?: true): CostEntry => ({ ...by, tokens_in, tokens_out, ...(own ? { estimate: own } : {}) });
const lost: CostEntry = { ...by, unanswered: true };

test("a run that asked no model says nothing", () => { assert.equal(usedText([]), null); assert.equal(usedText([counted(0, 0)]), null, "saved answers use nothing"); });
test("every answer counts, a refused one too", () => assert.equal(usedText([counted(3332, 875), counted(100, 5)]), "It used 3,432 tokens in and 880 out, over 2 answers of the model."));
test("one answer is one answer", () => assert.equal(usedText([counted(10, 2)]), "It used 10 tokens in and 2 out, over 1 answer of the model."));
test("Naive's own count is told apart from the provider's", () => {
  assert.equal(usedText([counted(10, 1), counted(20, 2, true)]), "It used 30 tokens in and 3 out, over 2 answers of the model. Naive counted 1 of those answers itself, because the provider gave no count.");
  assert.match(usedText([counted(20, 2, true)])!, /Naive counted them itself/);
});
test("an answer that never came is unknown, and never nothing", () => {
  assert.equal(usedText([counted(10, 1), lost, lost]), "It used 10 tokens in and 1 out, over 1 answer of the model. 2 requests got no answer, and what they used is unknown.");
  assert.equal(usedText([lost]), "1 request got no answer, and what it used is unknown.");
});

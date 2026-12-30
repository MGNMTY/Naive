// Acceptance tests of what a new build's record is asked beside its design (EE-736): what was looked at before writing
// our own and who decided, and every system outside Naive it talks to with the test that proves it.
//   node packages/daedalus/scripts/preflight-asks-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { Schema } from "effect";
import { BuildRecord, askNodes } from "./preflight.ts";

const spec = { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: ["t-test.ts"], skeleton: "abc", frozen: [], agreed_by: "EE-1" };
const base = { id: "b", realizes: ["D11"], five_step: "e", decisions: [], no_design: "It repairs a script.", spec };
const LOOKED = { explored: [{ name: "a library", where: "npm", outcome: "adopted" }], decided: "adopt", decided_by: "cmsg_1" };
const PROOF = "packages/a/github-test.ts";
const record = (over: object = {}): BuildRecord => Schema.decodeUnknownSync(BuildRecord)({ ...base, ...over });
const failing = (r: BuildRecord, isNew = true) => askNodes([r], new Set(isNew ? [r.id] : []), new Set([PROOF])).filter((n) => n.stage !== "done").map((n) => n.id);

test("a new build that says what was looked at, who decided, and that it talks to no outside system passes", () => {
  assert.deepEqual(failing(record({ buy_or_build: LOOKED, outside: [] })), []);
});

test("a new build that says nothing of either is refused, each by its own name", () => {
  assert.deepEqual(failing(record()), ["spec/b/buy-or-build", "spec/b/outside"]);
  assert.deepEqual(failing(record({ outside: [] })), ["spec/b/buy-or-build"]);
  assert.deepEqual(failing(record({ buy_or_build: LOOKED })), ["spec/b/outside"]);
});

test("looking at nothing is not an answer, and neither is a decision nobody made", () => {
  assert.throws(() => record({ buy_or_build: { ...LOOKED, explored: [] }, outside: [] }));
  assert.throws(() => record({ buy_or_build: { ...LOOKED, decided_by: " " }, outside: [] }));
  assert.throws(() => record({ buy_or_build: { ...LOOKED, decided: "later" }, outside: [] }));
});

test("an outside system passes with a test that is there, and is refused with one that is not or with none", () => {
  assert.deepEqual(failing(record({ buy_or_build: LOOKED, outside: [{ system: "GitHub", proved_by: PROOF }] })), []);
  assert.deepEqual(failing(record({ buy_or_build: LOOKED, outside: [{ system: "GitHub", proved_by: "packages/a/gone-test.ts" }] })), ["spec/b/outside"]);
  assert.deepEqual(failing(record({ buy_or_build: LOOKED, outside: [{ system: "GitHub" }] })), ["spec/b/outside"]);
});

test("a plan, and a build main already holds, are not asked", () => {
  assert.deepEqual(failing(record({ plan: true, spec: { ...spec, acceptance: [] } })), []);
  assert.deepEqual(failing(record(), false), []);
});

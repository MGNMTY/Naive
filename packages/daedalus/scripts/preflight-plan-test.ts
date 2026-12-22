// Acceptance tests for the plan field (the Roadmap state view, gate 7, and Build readiness gate 4). A build that is not a
// plan lists at least one acceptance test, and a plan lists none, so a merged build with no test can only be a plan, and a
// plan never makes a roadmap item built.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Schema } from "effect";
import { BuildRecord, specNodes } from "./preflight.ts";

const spec = (acceptance: readonly string[]) => ({
  version: 1, kinds: [], effect: [], edge_cases: [], acceptance, skeleton: "abc", frozen: [], agreed_by: "EE-1",
});
const record = (acceptance: readonly string[], plan?: true): BuildRecord =>
  Schema.decodeUnknownSync(BuildRecord)({ id: "b", realizes: ["D12"], five_step: "x", decisions: [], ...(plan ? { plan } : {}), spec: spec(acceptance) });
const failing = (r: BuildRecord) => specNodes([r], new Map(), new Set()).filter((n) => n.id.startsWith("spec/") && n.stage !== "done").map((n) => n.id);

test("a build that is not a plan and lists no acceptance test fails spec/<id>/acceptance", () => {
  assert.deepEqual(failing(record([])), ["spec/b/acceptance"]);
});

test("a build with an acceptance test passes the spec nodes", () => {
  assert.deepEqual(failing(record(["t-test.ts"])), []);
});

test("a plan with no acceptance test passes, and a plan that lists one fails spec/<id>/plan", () => {
  assert.deepEqual(failing(record([], true)), []);
  assert.deepEqual(failing(record(["t-test.ts"], true)), ["spec/b/plan"]);
});

test("plan is true or absent: any other value does not decode", () => {
  assert.throws(() => Schema.decodeUnknownSync(BuildRecord)({ id: "b", realizes: [], five_step: "x", decisions: [], plan: false }));
});

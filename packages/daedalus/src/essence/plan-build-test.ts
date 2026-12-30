/**
 * A build that is only a plan has nothing to test, so its Task needs no acceptance test and is done when it is merged
 * (EE-742, point 6). A build that is no plan still names one.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { JUDGED, thingsOf, type JudgedItem } from "./build-things.ts";
import { factsOf, type Seen } from "./facts.ts";

const seen = (plan: boolean, merged: boolean): Seen => ({
  record: { id: "a-plan", realizes: ["kernel/the-machine"], five_step: "2026-12-28-a-plan", decisions: ["EE-727"], ...(plan ? { plan: true } : {}) },
  planLine: true, readiness: "designed", planned: "2026-12-28", rank: 2,
  github: { claimed: false, preflight: false, testsPass: false, verifier: null, merged },
  alsoGitHub: null, tokensSpent: 5, about: "a plan",
  evidence: { shown: { changes: [], unnamed: [], undescribed: [], neededBy: [], reaches: [], untested: [], stubs: [], records: 1 }, builders: [], digests: Object.fromEntries(JUDGED.map((item) => [item, "d1"])) as Record<JudgedItem, string> },
});
const task = (plan: boolean, merged: boolean) => thingsOf(factsOf(seen(plan, merged))).task;

test("a plan build's Task is Identified without an acceptance test, and Done when it is merged", () => {
  assert.equal(task(true, false), "Identified");
  assert.equal(task(true, true), "Done");
});

test("a build that is no plan and names no acceptance test is in no state of the Task, merged or not", () => {
  assert.deepEqual([task(false, false), task(false, true)], [null, null]);
});

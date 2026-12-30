// What makes four processes of this function due, asked of the shipped programs as the loop asks it.
//   node packages/naive/src/functions/risk-and-compliance/what-starts-the-activities-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { due, type Written } from "../../engine/due.ts";
import { programFacts } from "../../engine/agents/function-spec.ts";

const FACTS = programFacts().programs;
const RAN = "2027-01-04T09:00:00.000Z", WEEK_LATER = "2027-01-11T09:00:00.000Z", QUARTER_LATER = "2027-04-05T09:00:00.000Z";
/** Whether a process that last finished on RAN is due at a moment, with these writes since. */
const isDue = (process: string, written: readonly Written[], now = WEEK_LATER): boolean => {
  const mine = FACTS.filter((p) => p.key === `risk-and-compliance/${process}`);
  assert.equal(mine.length, 1);
  return due(mine, [{ workflow: mine[0]!.key, at: RAN, outcome: "done", by: "test" }], written, now).some((e) => e.status === "due");
};
const wrote = (route: string, over: Partial<Written>): Written => ({ route, at: "2027-01-06T09:00:00.000Z", reached: [], ...over });

test("11.1.1 has to come again after a quarter, and not before", () => {
  assert.equal(isDue("11.1.1", []), false);
  assert.equal(isDue("11.1.1", [], QUARTER_LATER), true);
});
test("11.1.1 has to start on an approved risk policy, and on no other policy", () => {
  const policy = (topic: string, state: string): Written => wrote("legal/policies/test", { reached: [state], holds: { topic } });
  assert.equal(isDue("11.1.1", [policy("risk", "approved")]), true);
  assert.equal(isDue("11.1.1", [policy("risk", "draft")]), false);
  assert.equal(isDue("11.1.1", [policy("budget", "approved")]), false);
});
test("11.1.3 has to start on a new metric reading, because a risk may be watched by it", () => {
  assert.equal(isDue("11.1.3", []), false);
  assert.equal(isDue("11.1.3", [wrote("capabilities/metric-readings/test", { reached: ["created"] })]), true);
});
test("11.3.3 has to start on a new repair, a resumed one, a changed plan and an answer to its own question", () => {
  const repair = (over: Partial<Written>): Written => wrote("legal/corrective-actions/test", over);
  assert.equal(isDue("11.3.3", [repair({ reached: ["created", "proposed"] })]), true);
  assert.equal(isDue("11.3.3", [repair({ reached: ["active"] })]), true);
  assert.equal(isDue("11.3.3", [repair({ changed: ["steps"] })]), true);
  assert.equal(isDue("11.3.3", [repair({ changed: ["owner"] })]), false);
  assert.equal(isDue("11.3.3", [wrote("decisions/set-aside-for-test", { changed: ["answer"] })]), true);
  assert.equal(isDue("11.3.3", [wrote("decisions/another", { changed: ["answer"] })]), false);
});
test("11.4.5 has to start on a finished repair, and not on a new one", () => {
  assert.equal(isDue("11.4.5", [wrote("legal/corrective-actions/test", { reached: ["completed"] })]), true);
  assert.equal(isDue("11.4.5", [wrote("legal/corrective-actions/test", { reached: ["created", "proposed"] })]), false);
});

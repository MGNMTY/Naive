// Every rule of loops, recipes and workflow runs that had no test has one: a test its contract lists as a fixture names it.
// The rules are read as the state of the requirements reads them (requirement-state.ts), never by searching text here.
// It says that a rule has a test, and not that the test is a good one or that it passes: that is the test's own run.
//
//   node packages/daedalus/scripts/rule-tests-programs-cover-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { runPromise } from "../../effect-base/src/run.ts";
import { readClaimed } from "./requirement-state.ts";

/** Each rule by its model name, with the kinds whose contracts state it, as `<view>/<kind>`. */
const RULES: Readonly<Record<string, readonly string[]>> = {
  BoundedTries: [
    "B15/loop-occurrence",
  ],
  HeldTipNeverRenders: [
    "B15/recipe",
  ],
  HonestRunVerifies: [
    "B15/workflow-run",
  ],
  NoRerunOfStored: [
    "B15/workflow-run",
  ],
  PersonSettlesTheirStep: [
    "B15/workflow-run",
  ],
  NothingFailed: [
    "B15/workflow-run",
  ],
};

test("each of these rules has a test its contract lists", async () => {
  const claimed = new Map((await runPromise(readClaimed(new URL("../../../", import.meta.url).pathname))).map((c) => [c.id, c]));
  const without = Object.entries(RULES).flatMap(([rule, kinds]) => kinds.map((kind) => `${kind}/${rule}`)).flatMap((id) => {
    const rule = claimed.get(id);
    return rule === undefined ? [`${id}: no contract states it`] : "run" in rule.proof ? [] : [`${id}: no test`];
  });
  assert.deepEqual(without, []);
});

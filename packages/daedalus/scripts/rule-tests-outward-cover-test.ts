// Every rule of connections, disclosures and meetings that had no test has one: a test its contract lists as a fixture names it.
// The rules are read as the state of the requirements reads them (requirement-state.ts), never by searching text here.
// It says that a rule has a test, and not that the test is a good one or that it passes: that is the test's own run.
//
//   node packages/daedalus/scripts/rule-tests-outward-cover-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { runPromise } from "../../effect-base/src/run.ts";
import { readClaimed } from "./requirement-state.ts";

/** Each rule by its model name, with the kinds whose contracts state it, as `<view>/<kind>`. */
const RULES: Readonly<Record<string, readonly string[]>> = {
  OnlyPersonApproves: [
    "C2.11/disclosure",
  ],
  NeverUnlogged: [
    "C2.11/disclosure",
  ],
  SentIsApproved: [
    "C2.11/disclosure",
  ],
  ClosedLeavesNoPendingItem: [
    "C4/meeting-agenda-item", "C4/meeting",
  ],
  ConnectOnlyByPerson: [
    "C5/connection",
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

// Acceptance tests of who is asked the two new facts (EE-742): a build main does not hold whose plan line is dated on
// or after the day the rule starts. A build planned earlier is never asked, however late it lands.
//   node packages/daedalus/scripts/preflight-asks-date-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { ASKS_FROM, askedByDate } from "./preflight.ts";

const build = (id: string, five_step: string) => ({ id, five_step });
const lines = new Map([["old", { date: "2026-12-28" }], ["day", { date: "2026-12-29" }], ["new", { date: "2027-01-03" }]]);
const BUILDS = [build("a", "old"), build("b", "day"), build("c", "new"), build("d", "gone")];

test("the rule starts the day after it was agreed", () => {
  assert.equal(ASKS_FROM, "2026-12-29");
});

test("a new build planned on or after that day is asked, one planned before it is not", () => {
  assert.deepEqual([...askedByDate(BUILDS, new Set(["a", "b", "c"]), lines)], ["b", "c"]);
});

test("a build main already holds is not asked, whatever its plan line's date", () => {
  assert.deepEqual([...askedByDate(BUILDS, new Set(["a"]), lines)], []);
});

test("a build whose plan line is not on main is not asked here: the first gate already refuses it", () => {
  assert.deepEqual([...askedByDate(BUILDS, new Set(["d"]), lines)], []);
});

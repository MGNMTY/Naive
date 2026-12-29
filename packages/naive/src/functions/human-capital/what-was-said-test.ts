// What was said in a talk never reaches the worker of an activity that writes where others read, and neither does a
// person's name where the record could tell who is on leave (EE-612). Any talk may be about one person, and nothing on it
// says so until a review names it.
//   node --test packages/naive/src/functions/human-capital/what-was-said-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { OrgUnit } from "../../records/types/org-unit.record.ts";
import { Meeting } from "../../records/types/meeting.record.ts";
import { People } from "../../records/types/people.record.ts";
import { programs } from "./programs.ts";
import { FIRST, runActivity, seedOf } from "./run-one-activity-for-tests.ts";
import { SILENT } from "./silent-activities.ts";

const WORD = "zebrafish", NAME = "Test Person";
/** Where a unit names people: who heads it, and who holds or stands in for a seat. */
const manned = { head: { person: "test-person", role: "coach" }, posts: [{ id: "test-seat", role: "coach", person: "test-person", backup: { person: "test-person", role: "coach" } }] };
/** The activities whose record tells nobody by name who works here. */
const NAMES_NOBODY = ["7.3.2.4", "7.5.4"];
const said = { outcome: { reached: "yes", summary: WORD }, title: WORD, minutes: [{ at: FIRST, by: "test-person", text: WORD }] };

for (const s of SILENT.filter((x) => x.from.some((i) => i.reads.id === Meeting.id) || NAMES_NOBODY.includes(x.activity))) test(`${s.activity} shows its worker nothing that was said${NAMES_NOBODY.includes(s.activity) ? ", and no name" : ""}`, async () => {
  const program = programs.find((p) => s.activity === p.id || s.activity.startsWith(`${p.id}.`));
  assert.ok(program);
  const put = s.from.map((i) => ({ type: i.reads, value: { ...seedOf(i.reads).good, ...(i.reads.id === Meeting.id ? said : i.reads.id === OrgUnit.id ? manned : {}) } }));
  assert.ok(put.some((x) => x.type.id === Meeting.id || x.type.id === People.id));
  const { shown } = await runActivity(program, s.activity, [{ now: FIRST, put, offers: {} }]);
  assert.notEqual(shown, "", "the worker was asked nothing, so nothing was tried");
  assert.doesNotMatch(shown, new RegExp(WORD));
  if (NAMES_NOBODY.includes(s.activity)) assert.doesNotMatch(shown, new RegExp(`${NAME}|test-person`));
});

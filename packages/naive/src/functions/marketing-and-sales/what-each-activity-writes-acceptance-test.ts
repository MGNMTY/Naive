// The acceptance tests of the activities of category 3.0 that write no record today. RED ON PURPOSE: each fails until its
// activity is built to its specification (`what-it-writes.ts` in the folder of its element). Torian agreed the
// specifications on 2026-12-26 (message cmsg_01TRojivaFzywKqAKrsycdv8UTuWxUcDJ6F7fvcx6xFwAA), and they are now being
// built. Nobody weakens one to make it pass.
//
// For each activity, on a test business: its element names every record it writes; a run leaves exactly the fields the
// specification says; and each input that is missing, not good enough, changed or taken back gets the answer the
// specification gives it. An answer that holds means nothing is written and the run says which input it waits for.
//
//   node packages/naive/src/functions/marketing-and-sales/what-each-activity-writes-acceptance-test.ts
//   node packages/naive/src/functions/marketing-and-sales/what-each-activity-writes-acceptance-test.ts 3.2.6.1   only that one
import { test } from "node:test";
import assert from "node:assert/strict";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import { problemsOf } from "./run-one-activity-for-tests.ts";
import { SPECIFIED } from "./silent-activities.ts";

const only = process.argv.slice(2);
for (const s of SPECIFIED) {
  if (only.length && !only.includes(s.activity)) continue;
  void test(`${s.activity}: ${s.says}`, async () => {
    const element = elements.find((e) => e.id === s.activity), program = programs.find((p) => s.activity === p.id || s.activity.startsWith(`${p.id}.`));
    assert.ok(element && program, `${s.activity} is no activity of this function`);
    assert.deepEqual(await problemsOf(s, element, program), []);
  });
}

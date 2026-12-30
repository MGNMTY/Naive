// The suite runs the activities of this folder in parts, each a step of test.ts with the activities it takes. One that
// no part names would never run and nothing would say so, so the parts of each test have to hold every activity once.
//   node packages/naive/src/functions/finance/silent-activities/every-activity-is-run-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { steps } from "../../../../../../test.ts";
import { SILENT_ACTIVITIES } from "./index.ts";

const every = SILENT_ACTIVITIES.map((a) => String(a.activity)).sort();
for (const file of ["silent-activities-acceptance-test.ts", "silent-activities-on-postgres-test.ts"]) test(`${file} runs every activity once`, () => {
  const parts = steps.filter(([, , argv]) => argv[0]?.endsWith(`finance/silent-activities/${file}`)).map(([, , argv]) => argv.slice(1));
  assert.ok(parts.every((ids) => ids.length > 0), "a part that names no activity runs them all");
  assert.deepEqual(parts.flat().sort(), every);
});

// What each activity should write, played against its own program case by case, and then run for real: the runner, the
// router and the files of a test business, held to the same records. An activity nobody has written fails here.
//   node packages/naive/src/functions/customer-service/silent-activities/acceptance-test.ts [activity]

import assert from "node:assert/strict";
import { test } from "node:test";
import { programs } from "../programs.ts";
import { realRun } from "./real-run-for-tests.ts";
import { casesOf } from "./shape.ts";
import { specified } from "./specified.ts";

const one = process.argv[2];
for (const s of specified.filter((x) => one === undefined || x.activity.startsWith(one))) {
  const program = programs.find((p) => p.id === s.activity.split(".").slice(0, 3).join("."));
  for (const c of casesOf(s)) test(`${s.activity} ${c.says}`, () => { assert.ok(program); assert.equal(c.holds(program), null); });
  test(`${s.activity} leaves the same records when it runs for real, first and after each input changed`, async () => {
    assert.ok(program);
    assert.equal(casesOf(s)[0]?.holds(program), null);
    assert.deepEqual(await realRun(s, program), []);
  });
}

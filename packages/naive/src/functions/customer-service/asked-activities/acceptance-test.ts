// Plays what each activity asks a person against the activity's own program, on the real runner (./play-for-tests.ts).
//   node packages/naive/src/functions/customer-service/asked-activities/acceptance-test.ts [activity ...]

import assert from "node:assert/strict";
import { test } from "node:test";
import { programs } from "../programs.ts";
import { asked, settled } from "./asked.ts";
import { casesOf, settledCase } from "./play-for-tests.ts";

const only = process.argv.slice(2), wanted = (s: { readonly activity: string }): boolean => !only.length || only.includes(s.activity);
const programOf = (activity: string) => programs.find((p) => activity === p.id || activity.startsWith(`${p.id}.`));

for (const [activity, cases] of [...asked.filter(wanted).map((s) => [s.activity, casesOf(s)] as const), ...settled.filter(wanted).map((s) => [s.activity, [settledCase(s)]] as const)])
  for (const c of cases) test(c.says, async () => {
    const program = programOf(activity);
    assert.ok(program, `${activity} has a program`);
    assert.equal(await c.holds(program), null);
  });

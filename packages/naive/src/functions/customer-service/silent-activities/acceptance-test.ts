// What each activity should write, played against its own program. It fails today, because no program holds a task for
// any of these activities, and it is not a step of the suite until a person agrees the specification (./specified.ts).
//   node packages/naive/src/functions/customer-service/silent-activities/acceptance-test.ts

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { programs } from "../programs.ts";
import { casesOf } from "./shape.ts";
import { specified } from "./specified.ts";

for (const s of specified) {
  const program = programs.find((p) => p.id === s.activity.split(".").slice(0, 3).join("."));
  describe(s.activity, () => {
    for (const c of casesOf(s)) test(c.says, () => { assert.ok(program); assert.equal(c.holds(program), null); });
  });
}

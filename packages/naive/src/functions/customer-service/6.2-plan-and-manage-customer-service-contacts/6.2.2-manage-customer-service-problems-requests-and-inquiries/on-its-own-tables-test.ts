// Process 6.2.2 "Manage customer service problems, requests, and inquiries" on a real Postgres, onto the record tables its own schemas make.
// Only 6.2.2.2 is written. No judge is asked: on Postgres a run reads no setting that allows one, so the case goes to a
// person, and nothing here is a stand-in but the person. The person can say yes and cannot give the reason or the
// severity, because the question takes neither, so the activity is not met. When it takes them, this test changes.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.2-manage-customer-service-problems-requests-and-inquiries/on-its-own-tables-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { onTables } from "../../../../interfaces/tests/on-tables-for-tests.ts";
import { program } from "./program.ts";

const left = await onTables(program, {
  says: {
    "support/cases": { fill: { opened: "2026-12-26T09:00:00Z", channel: "email", kind: "problem", summary: "TEST ONLY the booking page shows no free day", status: "new" } },
    "support-case-1": { fill: {} },
  },
});
after(left.stop);

test("every record it kept says the same in its own table, and nothing else is there", () => {
  assert.deepEqual(left.differ, []);
  const { request: _asked, ...kept } = left.tables;
  assert.deepEqual(kept, { support_case: 1 });
});

test("the person takes the case on, and it still has no reason and no severity", () => {
  assert.equal(left.asked.at(-1), "6.2.2.2: support-case-1 has no reason and no severity");
  assert.deepEqual(left.met, []);
});

test("SQL finds the open case that nobody has sorted", async () => {
  assert.deepEqual(await left.ask("select id, channel from support_case where status = 'open' and severity is null and opened < '2026-12-27'"), [{ id: "support-case-1", channel: "email" }]);
});

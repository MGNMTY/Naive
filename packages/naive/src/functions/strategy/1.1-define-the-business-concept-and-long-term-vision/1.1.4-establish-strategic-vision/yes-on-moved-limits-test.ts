// A founder's yes to a vision that was drafted from limits which have changed since. It has to be asked again, showing
// which fields of the limits moved, and until then the vision is not live. Today the yes is taken: `decide`
// (packages/naive/src/store/postgres/tables.sql) compares the draft's own record with its base, and never the versions
// of what the draft was written from. The model's answer is a stand-in.
//
// The first test shows the setting is the one meant. The second is the hole. It fails, and is marked `todo` with the reason, so it is
// reported on every run and holds up nothing else. Whoever mends `decide` takes the mark away.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.4-establish-strategic-vision/yes-on-moved-limits-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { onTables } from "../../../../interfaces/tests/on-tables-for-tests.ts";
import { program } from "./program.ts";

const vision = { statement: "TEST ONLY ten studios, opened on borrowed money", end_state: "TEST ONLY anyone in Austin can book a massage they trust within a day", horizon: 2030 };
const left = await onTables(program, {
  says: {
    "strategy/problem": { fill: { statement: "TEST ONLY people cannot find a massage they trust", segment: "TEST ONLY adults with back pain" } },
    "strategy/constraints": { fill: { must_not: [{ id: "nights", statement: "TEST ONLY no work at night", why: "TEST ONLY nobody can keep it up" }] } },
  },
  answers: { vision: [JSON.stringify([vision])] },
});
after(left.stop);

const [draft] = await left.ask("select draft::text as id from draft where type = 'vision' and verdict is null");
const limits = JSON.stringify({ id: "constraints", must_not: [{ id: "borrow", statement: "TEST ONLY never borrow", why: "TEST ONLY one bad winter would close us" }] });
await left.ask(`select change('constraints', 'constraints', (select max(n)::int from version where type = 'constraints'), $words$${limits}$words$::json, '[]'::jsonb, 'by hand')`);

test("the vision waits for the founder, and the limits it was drafted from have changed", async () => {
  assert.ok(draft);
  assert.deepEqual(await left.ask("select max(n)::int as n from version where type = 'constraints'"), [{ n: 2 }]);
  assert.deepEqual(await left.ask("select id from version where type = 'vision'"), []);
});

test("a yes on limits that have changed does not make the vision live", { todo: "decide in tables.sql never looks at the versions a draft was written from; the storage work owes the fix" }, async () => {
  // The door may answer by refusing or by asking again. Either way nothing is live.
  await left.ask(`select decide('${String(draft?.["id"])}', true, null)`).catch(() => undefined);
  assert.deepEqual(await left.ask("select id from version where type = 'vision'"), [], "the vision went live on limits the founder was never shown");
});

// The specification of the silent activities holds together: every Finance activity that wrote nothing is specified or
// left with its reason, and a specification names only fields that exist and never reads a record it does not list.
//   node packages/naive/src/functions/finance/silent-activities/silent-activities-test.ts
// Whether the elements do what it says is the other test's question (silent-activities-acceptance-test.ts).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Register } from "../../../checks/check-document-contents.ts";
import { problemsIn } from "./silent-activities-for-tests.ts";
import { SILENT_ACTIVITIES } from "./index.ts";
import type { Example, Specified, Writes } from "./what-an-activity-writes.ts";
import { exampleFaults } from "./silent-activity-examples-for-tests.ts";
import { EXAMPLES } from "./examples/index.ts";
import { example as credit } from "./examples/9.2.1.2.ts";
import { isOwed } from "../../../records/record-type.ts";
import { valueOf } from "../../metamodel/element.ts";
import { elements } from "../elements.ts";

const register = JSON.parse(readFileSync(new URL("../document-contents.json", import.meta.url), "utf8")) as Register;
const [first, ...rest] = SILENT_ACTIVITIES as readonly [Specified, ...Specified[]];
const reading = first.reads[0];
assert.ok(reading, "the first activity reads something, so the faults below have something to break");
const credited = SILENT_ACTIVITIES.find((a) => a.activity === "9.2.1.2")?.writes[0];
assert.ok(credited, "the credit question writes something");
const saidOf = (broken: Specified): string => problemsIn([broken, ...rest], register).join("\n");

test("every activity that writes nothing is specified, and nothing in its specification is wrong", () => {
  assert.deepEqual(problemsIn(SILENT_ACTIVITIES, register), []);
});
test("an activity left out is named", () => {
  const quiet = SILENT_ACTIVITIES.find((a) => register.rows.some((r) => r.activity === a.activity && !r.writes.length));
  assert.ok(quiet, "one of them only works out figures");
  assert.match(problemsIn(SILENT_ACTIVITIES.filter((a) => a !== quiet), register).join("\n"), new RegExp(`${quiet.activity}: it writes nothing and is neither specified nor left`));
});
test("an activity that is left and specified, or left though it writes, is named", () => {
  assert.match(problemsIn(SILENT_ACTIVITIES, register, [String(first.activity)]).join("\n"), new RegExp(`${first.activity}: it is left and specified`));
  assert.match(problemsIn(SILENT_ACTIVITIES, register, ["9.2.2.2"]).join("\n"), /9.2.2.2: it is left, and the register does not list it as writing nothing/);
});
test("a record the register does not know the activity writes is named", () => {
  assert.match(saidOf({ ...first, writes: [{ ...credited, record: reading.record }] }), new RegExp(`${first.activity}: the register does not say it writes ${reading.record.id}`));
});
test("an activity specified twice is named", () => {
  assert.match(problemsIn([first, ...SILENT_ACTIVITIES], register).join("\n"), /it is specified twice/);
});
test("a field that no schema defines is refused", () => {
  assert.match(saidOf({ ...first, reads: [{ ...reading, fields: ["no_such_field"] }] }), /no_such_field, which the schema does not define/);
});
test("a value from a record the activity does not read is refused", () => {
  assert.match(saidOf({ ...first, worksOut: [{ what: "a sum", from: ["lease.id"] }] }), /comes from lease, which the activity does not read/);
});
test("a wait with no time limit is refused", () => {
  const forever = { ...reading, changed: { do: "wait", days: 0, then: "stop", how: "Wait for ever." } } as const;
  assert.match(saidOf({ ...first, reads: [forever, ...first.reads.slice(1)] }), /waits with no limit/);
});

/** Named by Finance's design page (docs/master/C2-9-finance-apqc-9-0) or a decision, where the element names it another way or not at all. */
const NAMED_ELSEWHERE: Readonly<Record<string, string>> = {
  "9.3.4.5 request": "the page asks the venture for board review",
  "9.7.2.8 decision-record": "the page has decisions on bank fees",
  "9.8.3.3 request": "the page asks for every controls report to be delivered",
};
test("a record that neither the element nor the design page names says why the activity should write it", () => {
  const unexplained = SILENT_ACTIVITIES.flatMap((a) => {
    const writes: readonly Writes[] = a.writes;
    const e = elements.find((x) => x.id === a.activity);
    const named = new Set((e && valueOf(e.outputs) || []).map((o) =>
      isOwed(o.record) && o.record.owed === "decision" ? "decision-record" : isOwed(o.record) && o.record.owed === "request" ? "request" : o.record.id));
    return writes
      .filter((w) => !named.has(w.record.id) && !(`${a.activity} ${w.record.id}` in NAMED_ELSEWHERE) && !w.beyondTheDesign)
      .map((w) => `${a.activity} ${w.record.id}`);
  });
  assert.deepEqual(unexplained, []);
});

test("every activity has a worked example, and each tries every state of every input on valid records", () => {
  assert.deepEqual(Object.keys(EXAMPLES).toSorted(), SILENT_ACTIVITIES.map((a) => String(a.activity)).toSorted());
  assert.deepEqual(SILENT_ACTIVITIES.flatMap((a) => { const e = EXAMPLES[a.activity]; return e ? exampleFaults(a, e).map((f) => `${a.activity}: ${f}`) : []; }), []);
});
const creditActivity = SILENT_ACTIVITIES.find((a) => a.activity === "9.2.1.2");
for (const [says, broken, found] of [
  ["leaves out a state", { missing: credit.missing.slice(1) }, /never tries opportunity missing/],
  ["tries a state no record can be in", { notGoodEnough: [{ ...credit.notGoodEnough[0], set: { value: { amount: "a lot" } } }, ...credit.notGoodEnough.slice(1)] }, /set for a state is not valid/],
  ["never says a figure's value", { then: { ...credit.then, says: {} } }, /does not say what "How far the sale/],
  ["never shows an answered question left alone", { answered: [] }, /never shows what a change does once a person has answered it/],
  ["leaves a record the activity does not write", { then: { ...credit.then, leaves: [...credit.then.leaves, ...credit.business.slice(0, 1).map((r) => ({ ...r, value: { ...r.value, note: "test" } }))] } }, /leaves a opportunity, which it does not write/],
  ["shows no field filled that the activity writes", { then: { ...credit.then, leaves: [] } }, /its first run leaves none/],
] as const) test(`an example that ${says} is refused`, () => {
  assert.ok(creditActivity);
  assert.match(exampleFaults(creditActivity, { ...credit, ...broken } as Example).join("\n"), found);
});

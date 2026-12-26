// The specification of the silent activities holds together, today, before anybody builds from it: it covers every
// Finance activity that writes nothing, names only fields that exist, and never reads a record it does not list.
//   node packages/naive/src/checks/silent-activities-test.ts
// Whether the elements do what it says is the other test's question (silent-activities-acceptance-test.ts), which fails.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Register } from "./check-document-contents.ts";
import { problemsIn } from "./silent-activities.ts";
import { SILENT_ACTIVITIES } from "../functions/finance/silent-activities/index.ts";
import type { SilentActivity, Writes } from "../functions/finance/silent-activities/shape.ts";
import { isOwed } from "../records/record-type.ts";
import { valueOf } from "../functions/metamodel/element.ts";
import { elements } from "../functions/finance/elements.ts";

const register = JSON.parse(readFileSync(new URL("../functions/finance/document-contents.json", import.meta.url), "utf8")) as Register;
const [first, ...rest] = SILENT_ACTIVITIES as readonly [SilentActivity, ...SilentActivity[]];
const reading = first.reads[0];
assert.ok(reading, "the first activity reads something, so the faults below have something to break");
const saidOf = (broken: SilentActivity): string => problemsIn([broken, ...rest], register).join("\n");

test("every activity that writes nothing is specified, and nothing in its specification is wrong", () => {
  assert.deepEqual(problemsIn(SILENT_ACTIVITIES, register), []);
});
test("an activity left out is named", () => {
  assert.match(problemsIn(rest, register).join("\n"), new RegExp(`${first.activity}: it writes nothing on main and is not specified`));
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
  "9.5.1.2 timesheet": "the page has time entries, and the timesheet is the record type on main that holds them",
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

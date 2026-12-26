// The specifications of what the silent activities of category 3.0 are to write are sound, whether or not anybody has
// built them. Green now. Whether an activity is built to its specification is asked by
// what-each-activity-writes-acceptance-test.ts, which is red until it is.
//
//   node packages/naive/src/functions/marketing-and-sales/what-each-activity-writes-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readDataModel } from "../../records/index.ts";
import { faultsOf } from "./run-one-activity-for-tests.ts";
import { LEFT, SPECIFIED } from "./silent-activities.ts";

const register: Register = JSON.parse(readFileSync(new URL("document-contents.json", import.meta.url), "utf8"));

void test("each specification can be trusted: its fields, inputs, contents and test records are real", () => {
  assert.deepEqual(SPECIFIED.flatMap((s) => faultsOf(s, register.rows.find((r) => r.activity === s.activity))), []);
});

void test("every activity that writes no record is specified or left with a reason, and never both", () => {
  const settled: readonly string[] = [...SPECIFIED.map((s) => s.activity), ...LEFT.map((l) => l.activity)];
  assert.equal(new Set(settled).size, settled.length, "one activity is listed twice");
  const silent = register.rows.filter((r) => !r.writes.length).map((r) => r.activity);
  assert.deepEqual(silent.filter((a) => !settled.includes(a)), [], "nobody says what these are to write");
  assert.deepEqual(settled.filter((a) => !register.rows.some((r) => r.activity === a)), [], "these are no activity of this function");
});

void test("what an activity waits for, a type or a field, is not there yet", () => {
  const waits = [...LEFT.flatMap((l) => "needs" in l ? l.needs.map((need) => ({ activity: l.activity, need })) : []), ...SPECIFIED.flatMap((s) => (s.stillNeeds ?? []).map((n) => ({ activity: s.activity, need: n.type })))];
  for (const l of LEFT) if ("needs" in l) assert.ok(l.needs.length, `${l.activity} waits and names nothing`);
  for (const { activity, need } of waits) {
    const [type = "", ...field] = need.split("."), there = readDataModel().records.some((r) => r.id === type);
    assert.equal(there, field.length > 0, `${activity} waits for ${need}: ${type} is ${there ? "in the data model now" : "no record type"}`);
    if (field.length) assert.ok(!definesPath(type, field.join(".")), `${activity} waits for ${need}, which is there now`);
  }
});

// Two activities that fill one field of one record overwrite each other. A pair that shares a field says how in both places:
// by the kind of record it leaves to the other, or by handing one question on. 3.4.2.10 fills the days of a trade program,
// and 3.2.6.1 those of every other campaign. In the other pairs the first activity starts a question as `deferred`, and the
// second finishes it and sets it to `open`, so a person is asked once and never before the question is whole.
const SHARED: readonly string[] = [
  "3.2.3.2 and 3.2.3.4: decision-record.status",
  "3.2.6.1 and 3.4.2.10: campaign.schedule",
  "3.3.7.1 and 3.3.7.2: decision-record.status",
  "3.5.3.3 and 3.5.3.5: decision-record.status",
  "3.5.3.10 and 3.5.3.12: decision-record.status",
];
void test("no two specifications fill the same field of the same record", () => {
  const all = SPECIFIED.flatMap((s) => s.writes.map((w) => ({ activity: s.activity, act: w.act.act, type: w.act.record.id, ids: "ids" in w.act ? w.act.ids ?? [] : [], fields: Object.keys(w.fields) })));
  const mayMeet = (a: readonly string[], b: readonly string[]): boolean => !a.length || !b.length || a.some((x) => b.some((y) => x.startsWith(y) || y.startsWith(x)));
  const clashes = all.flatMap((a, n) => all.slice(n + 1).filter((b) => b.activity !== a.activity && b.type === a.type && mayMeet(a.ids, b.ids)).flatMap((b) => a.fields.filter((f) => b.fields.includes(f)).map((f) => `${a.activity} and ${b.activity}: ${a.type}.${f}`)));
  assert.deepEqual(clashes, SHARED);
});

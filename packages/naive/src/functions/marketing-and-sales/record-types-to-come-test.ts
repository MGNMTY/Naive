// The specified record types of Marketing and Sales are sound before they exist: every field has an activity that fills
// it, every content they close is in the document register, and their test records are valid. Green now. Whether a type is
// built is asked by record-types-to-come-acceptance-test.ts, which is red until a person agrees it and it is.
//
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readDataModel } from "../../records/index.ts";
import type { Shapes } from "../../records/record-catalog.ts";
import { faultsOf } from "./record-types-to-come/faults-for-tests.ts";
import { ASKED_OF_US, NO_TYPE, TYPES_TO_COME } from "./record-types-to-come/index.ts";
import { LEFT, SPECIFIED } from "./silent-activities.ts";

const register: Register = JSON.parse(readFileSync(new URL("document-contents.json", import.meta.url), "utf8"));
const shapes: Shapes = JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")).shapes;

for (const t of TYPES_TO_COME) void test(`${t.entry.id}: the specification can be trusted`, () => { assert.deepEqual(faultsOf(t, TYPES_TO_COME, register, shapes), []); });

void test("no content is closed by two types", () => {
  const closed = TYPES_TO_COME.flatMap((t) => t.closes.map((c) => `${c.activity}: ${c.item}`));
  assert.deepEqual(closed.filter((c, n) => closed.indexOf(c) < n), []);
});

void test("a draft that is no type is not specified as one, and the fields it asks for instead are not there yet", () => {
  const known = readDataModel().records.map((r) => r.id);
  for (const n of NO_TYPE) {
    assert.ok(!TYPES_TO_COME.some((t) => t.entry.id === n.id) && !known.includes(n.id), `${n.id} is a type after all`);
    for (const f of n.insteadOn) { assert.ok(known.includes(f.type), `${f.type} is no record type`); assert.ok(!definesPath(f.type, f.field), `${f.type}.${f.field} is there now`); }
  }
});

void test("a field another function asks for is on a record of ours, and is not there yet", () => {
  for (const f of ASKED_OF_US) { assert.equal(readDataModel().records.find((r) => r.id === f.type)?.function, "marketing-and-sales", `${f.type} is not ours`); assert.ok(!definesPath(f.type, f.field), `${f.type}.${f.field} is there now`); }
});

// The types another function specifies. An activity of ours that needs one waits for that function's draft.
const OTHERS: readonly string[] = ["relationship", "interest-declaration", "employee-communication", "customer-requirement", "service-solution"];
void test("every type an activity waits for is specified here or belongs to another function", () => {
  const needed = [...LEFT.flatMap((l) => l.why === "type-to-come" ? l.needs : []), ...SPECIFIED.flatMap((s) => (s.stillNeeds ?? []).map((n) => n.type))].filter((n) => !n.includes("."));
  assert.deepEqual([...new Set(needed)].filter((n) => !TYPES_TO_COME.some((t) => t.entry.id === n) && !OTHERS.includes(n)).toSorted(), []);
});

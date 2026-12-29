// The acceptance tests of the record types Marketing and Sales asked for, which a person agreed on 2026-12-26. Built means:
// the type is in the data model with its class and its owner, its schema defines every field as written here, every activity
// named as a writer writes it, and the contents it closes are held or read from it. A draft that did not become a type is held
// the same way to the fields of the record type its contents are on.
//
// WAITS_FOR_OTHERS names what another function brings: a reference to the relationship type and the fields asked of others.
// Nothing here can add those. The test fails as soon as one of them exists, until its line is taken off the list, and from
// then on it is held like everything else. The list may only shrink.
//
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts customer-account   only that one
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readDataModel } from "../../records/index.ts";
import type { Shapes } from "../../records/record-catalog.ts";
import { missingOf, refersTo, unheldOf } from "./record-types-to-come/faults-for-tests.ts";
import { ASKED_OF_US, NO_TYPE, TYPES_TO_COME } from "./record-types-to-come/index.ts";

/** What another function has to add first, as `type.field`. It may only shrink. */
const WAITS_FOR_OTHERS: readonly string[] = ["customer-account.relationship", "partner-course.relationships[]", "service-solution.meets", "forecast.opportunity", "inventory-item.pack"];

const register: Register = JSON.parse(readFileSync(new URL("document-contents.json", import.meta.url), "utf8"));
const shapes: Shapes = JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")).shapes, only = process.argv.slice(2);
for (const t of TYPES_TO_COME) {
  if (only.length && !only.includes(t.entry.id)) continue;
  void test(`${t.entry.id}: ${t.aFactBecause}`, () => { assert.deepEqual(missingOf(t, register, shapes), []); });
}
// A reference left out until its type exists is owed for as long as the type is without it.
for (const t of TYPES_TO_COME) for (const r of t.waitingRefs) {
  if (only.length && !only.includes(t.entry.id)) continue;
  const at = `${t.entry.id}.${r.field}`;
  if (WAITS_FOR_OTHERS.includes(at)) void test(`${at} still waits for the type ${r.to}`, () => { assert.ok(!readDataModel().records.some((m) => m.id === r.to), `${r.to} is there: add the reference and take ${at} off the list`); });
  else void test(`${at} names a record of the type ${r.to}`, () => { assert.ok(refersTo(t.entry.id, r.field, r.to), `${at} is no reference to ${r.to}`); });
}
// The contents of a draft that is no type, and what was asked of us, each on a field of a record that exists.
for (const f of [...NO_TYPE.flatMap((n) => n.insteadOn), ...ASKED_OF_US]) {
  if (only.length && !only.includes(f.type)) continue;
  const at = `${f.type}.${f.field}`;
  if (WAITS_FOR_OTHERS.includes(at)) { void test(`${at} still waits for its owner`, () => { assert.ok(!definesPath(f.type, f.field), `${at} is there: take it off the list`); }); continue; }
  void test(`${at}: ${f.holds}`, () => {
    assert.ok(definesPath(f.type, f.field), `${f.type} does not define ${f.field}`);
    if ("to" in f) assert.ok(refersTo(f.type, f.field, f.to) || refersTo(f.type, `${f.field}[]`, f.to), `${f.type}.${f.field} is no reference to ${f.to}`);
  });
}
for (const n of NO_TYPE) {
  if (!n.heldOn || (only.length && !only.includes(n.heldOn.type))) continue;
  const on = n.heldOn;
  void test(`${n.id} is on ${on.type}: ${n.because}`, () => { assert.deepEqual(unheldOf(on, register), []); });
}
void test("every line that waits for others is one of the specification's", () => {
  const asked = [...TYPES_TO_COME.flatMap((t) => t.waitingRefs.map((r) => `${t.entry.id}.${r.field}`)), ...NO_TYPE.flatMap((n) => n.insteadOn.map((f) => `${f.type}.${f.field}`))];
  assert.deepEqual(WAITS_FOR_OTHERS.filter((w) => !asked.includes(w)), []);
});

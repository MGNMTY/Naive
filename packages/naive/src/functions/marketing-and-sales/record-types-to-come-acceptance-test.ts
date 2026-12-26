// The acceptance tests of the record types Marketing and Sales asked for, which a person agreed on 2026-12-26. Built means:
// the type is in the data model with its class and its owner, its schema defines every field as written here, every activity
// named as a writer writes it, and the contents it closes are held or read from it. A draft that did not become a type is held
// the same way to the fields of the record type its contents are on.
//
// RED ON PURPOSE: each reference to the relationship type, which another thread brings, and the three fields asked of other
// functions, service-solution.meets, forecast.opportunity and inventory-item.pack. Each turns green when its owner adds it.
//
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts customer-account   only that one
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import type { Shapes } from "../../records/record-catalog.ts";
import { missingOf, refersTo, unheldOf } from "./record-types-to-come/faults-for-tests.ts";
import { ASKED_OF_US, NO_TYPE, TYPES_TO_COME } from "./record-types-to-come/index.ts";

const register: Register = JSON.parse(readFileSync(new URL("document-contents.json", import.meta.url), "utf8"));
const shapes: Shapes = JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")).shapes, only = process.argv.slice(2);
for (const t of TYPES_TO_COME) {
  if (only.length && !only.includes(t.entry.id)) continue;
  void test(`${t.entry.id}: ${t.aFactBecause}`, () => { assert.deepEqual(missingOf(t, register, shapes), []); });
}
// A reference left out until its type exists is owed for as long as the type is without it.
for (const t of TYPES_TO_COME) for (const r of t.waitingRefs) {
  if (only.length && !only.includes(t.entry.id)) continue;
  void test(`${t.entry.id}.${r.field} names a record of the type ${r.to}`, () => { assert.ok(refersTo(t.entry.id, r.field, r.to), `${t.entry.id}.${r.field} is no reference to ${r.to}`); });
}
// The contents of a draft that is no type, and what was asked of us, each on a field of a record that exists.
for (const f of [...NO_TYPE.flatMap((n) => n.insteadOn), ...ASKED_OF_US]) {
  if (only.length && !only.includes(f.type)) continue;
  void test(`${f.type}.${f.field}: ${f.holds}`, () => {
    assert.ok(definesPath(f.type, f.field), `${f.type} does not define ${f.field}`);
    if ("to" in f) assert.ok(refersTo(f.type, f.field, f.to) || refersTo(f.type, `${f.field}[]`, f.to), `${f.type}.${f.field} is no reference to ${f.to}`);
  });
}
for (const n of NO_TYPE) {
  if (!n.heldOn || (only.length && !only.includes(n.heldOn.type))) continue;
  const on = n.heldOn;
  void test(`${n.id} is on ${on.type}: ${n.because}`, () => { assert.deepEqual(unheldOf(on, register), []); });
}

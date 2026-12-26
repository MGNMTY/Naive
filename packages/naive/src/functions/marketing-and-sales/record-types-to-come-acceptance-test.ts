// The acceptance tests of the record types Marketing and Sales needs and does not have. RED ON PURPOSE: each fails until a
// person agrees the type and it is built. Built means: the type is in the data model with its class, its schema defines
// every field as written here, every activity named as a writer writes it, and the contents it closes are held or read from it.
//
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts customer-account   only that one
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readDataModel } from "../../records/index.ts";
import type { Shapes } from "../../records/record-catalog.ts";
import { missingOf } from "./record-types-to-come/faults-for-tests.ts";
import { ASKED_OF_OTHERS, ASKED_OF_US, NO_TYPE, TYPES_TO_COME } from "./record-types-to-come/index.ts";

const register: Register = JSON.parse(readFileSync(new URL("document-contents.json", import.meta.url), "utf8"));
const shapes: Shapes = JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")).shapes, only = process.argv.slice(2);
for (const t of TYPES_TO_COME) {
  if (only.length && !only.includes(t.entry.id)) continue;
  void test(`${t.entry.id}: ${t.aFactBecause}`, () => { assert.deepEqual(missingOf(t, register, shapes), []); });
}
// The contents of a draft that is no type, and what another function asks of us, each on a field that is still to come.
for (const f of [...NO_TYPE.flatMap((n) => n.insteadOn), ...ASKED_OF_US]) {
  if (only.length && !only.includes(f.type)) continue;
  void test(`${f.type}.${f.field}: ${f.holds}`, () => { assert.ok(definesPath(f.type, f.field), `${f.type} does not define ${f.field}`); });
}
// What we ask of another function: a field of its record that is to point at a type of ours.
for (const f of ASKED_OF_OTHERS) {
  if (only.length && !only.includes(f.type)) continue;
  void test(`${f.type}.${f.field} to ${f.to}: ${f.holds}`, () => { assert.ok(readDataModel().records.find((r) => r.id === f.type)?.refs?.some((r) => r.field === f.field && r.to === f.to), `${f.type}.${f.field} is no reference to ${f.to}`); });
}

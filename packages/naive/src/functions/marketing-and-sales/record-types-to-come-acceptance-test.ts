// The acceptance tests of the record types Marketing and Sales needs and does not have. RED ON PURPOSE: each fails until a
// person agrees the type and it is built. Built means: the type is in the data model with its class, its schema defines
// every field, every activity named as a writer writes it, and the contents it closes are held or read from it.
//
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts
//   node packages/naive/src/functions/marketing-and-sales/record-types-to-come-acceptance-test.ts customer-account   only that one
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Register } from "../../checks/check-document-contents.ts";
import { missingOf } from "./record-types-to-come/faults-for-tests.ts";
import { TYPES_TO_COME } from "./record-types-to-come/index.ts";

const register: Register = JSON.parse(readFileSync(new URL("document-contents.json", import.meta.url), "utf8")), only = process.argv.slice(2);
for (const t of TYPES_TO_COME) {
  if (only.length && !only.includes(t.entry.id)) continue;
  void test(`${t.entry.id}: ${t.aFactBecause}`, () => { assert.deepEqual(missingOf(t, register), []); });
}

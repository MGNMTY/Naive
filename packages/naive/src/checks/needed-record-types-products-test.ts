// Acceptance tests for the record type Products' register still needs (open build products-record-types).
//   node packages/naive/src/checks/needed-record-types-products-test.ts
//
// Frozen: this file is the specification in the form a check can read. A builder adds the type to a record-types.json
// for Products, has its activity write it and marks the register's content held, until these pass, and never edits
// this file. They fail today because the type does not exist.
//
// Products' register (functions/products/document-contents.json) has one content no existing type can hold: the
// warranty claim codes with the repair time allowed for each, of 2.3.4.2.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDataModel, ROOT } from "../records/index.ts";
import { definesPath, type Register } from "./check-document-contents.ts";
import { heldProblems, modelProblems, schemaProblems, specProblems, writerProblems, type Needed } from "./needed-record-types.ts";

const NEEDED: readonly Needed[] = [
  {
    // One code a warranty claim is sorted by: a list claims are read against, so a reference record, one per code.
    id: "warranty-claim-code", function: "products", data: "reference", writer: "2.3.4.2",
    fields: ["code", "kind", "means", "cover", "repair_minutes"],
    computed: [],
    holds: [
      {
        activity: "2.3.4.2",
        item: "The coverage list, and the fault, repair and trouble codes with the repair time allowed for each",
        fields: ["code", "kind", "means", "cover", "repair_minutes"],
      },
    ],
  },
];

const types = readDataModel().records;
const rows = (JSON.parse(readFileSync(join(ROOT, "packages/naive/src/functions/products/document-contents.json"), "utf8")) as Register).rows;

for (const n of NEEDED) {
  test(`${n.id}: every content it is specified to hold rests on one of its fields`, () => assert.deepEqual(specProblems(n), []));
  test(`${n.id}: the data model has it, owned by ${n.function}, as a ${n.data} record`, () => assert.deepEqual(modelProblems(n, types), []));
  test(`${n.id}: its schema defines the fields the register's note names, and stores no computed figure`, () => assert.deepEqual(schemaProblems(n, definesPath), []));
  test(`${n.id}: activity ${n.writer} writes it`, () => assert.deepEqual(writerProblems(n, rows, types), []));
  test(`${n.id}: the register's content it was specified for is held by its fields`, () => assert.deepEqual(heldProblems(n, rows), []));
}

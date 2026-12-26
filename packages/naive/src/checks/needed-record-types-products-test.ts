// Acceptance tests for the record type Products' register still needs (open build products-record-types).
//   node packages/naive/src/checks/needed-record-types-products-test.ts
//
// RED ON PURPOSE: they fail today because the type does not exist. Frozen: the specification is
// needed-record-types-products.ts. A builder adds the type to a record-types.json for Products, has its activity write
// it and marks the register's content held, until these pass, and never edits this file or that one.
//
// Built means more than a type of that name. Each field has the specified shape, a record must carry the specified
// fields and no others, each reference points at the specified record type, and the built schema takes every right
// record and refuses every wrong one. needed-record-types-spec-test.ts holds the specification to itself and is green.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDataModel, ROOT } from "../records/index.ts";
import { definesPath, type Register } from "./check-document-contents.ts";
import { exampleProblems, heldProblems, modelProblems, refProblems, refsOf, requiredProblems, schemaProblems, shapeProblems, writerProblems } from "./needed-record-types.ts";
import { builtRefs, builtRefusals, builtSchema } from "./needed-record-types-built.ts";
import { NEEDED } from "./needed-record-types-products.ts";

const types = readDataModel().records;
const rows = (JSON.parse(readFileSync(join(ROOT, "packages/naive/src/functions/products/document-contents.json"), "utf8")) as Register).rows;

for (const n of NEEDED) {
  test(`${n.id}: the data model has it, owned by ${n.function}, as a ${n.data} record`, () => assert.deepEqual(modelProblems(n, types), []));
  test(`${n.id}: its schema defines the fields the register's note names, and stores no computed figure`, () => assert.deepEqual(schemaProblems(n, definesPath), []));
  test(`${n.id}: activity ${n.writer} writes it`, () => assert.deepEqual(writerProblems(n, rows, types), []));
  test(`${n.id}: the register's content it was specified for is held by its fields`, () => assert.deepEqual(heldProblems(n, rows), []));
  test(`${n.id}: each field has the specified shape, and no group is open to a field nobody specified`, () => assert.deepEqual(shapeProblems(n, builtSchema), []));
  test(`${n.id}: a record must carry the specified fields and no others`, () => assert.deepEqual(requiredProblems(n, builtSchema), []));
  if (refsOf(n.fields).length) test(`${n.id}: each reference points at the specified record type`, () => assert.deepEqual(refProblems(n, builtRefs), []));
  test(`${n.id}: its schema takes every right record and refuses every wrong one`, () => assert.deepEqual(exampleProblems(n, builtRefusals), []));
}

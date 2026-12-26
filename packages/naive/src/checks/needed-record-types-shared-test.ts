// Acceptance tests for the record types several functions share (open build shared-record-types).
//   node packages/naive/src/checks/needed-record-types-shared-test.ts
//
// RED ON PURPOSE: they fail today because none of the six types exists, service-run and prioritization-model do not
// exist either, and eleven of the registers are still on their own branches. Frozen: the specification is
// needed-record-types-shared.ts. A builder adds each type to the catalog of its owner, has each activity named there
// write it and marks each register's contents held, until these pass, and never edits this file or that one.
//
// Built means more than a type of that name. Each field has the specified shape, a record must carry the specified
// fields and no others, each reference points at the specified record type, and the built schema takes every right
// record and refuses every wrong one. needed-record-types-shared-spec-test.ts holds the specification to itself and
// is green.
//
// Of service-run and prioritization-model only fields are asked, because another thread specifies each: the shape of
// each field asked here, that a record carries what the asked groups must carry, and where each asked reference
// points. Whether the type exists, who owns it, its class and the whole records it takes are that thread's to say.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readDataModel, ROOT } from "../records/index.ts";
import { definesPath, type Register, type Row } from "./check-document-contents.ts";
import {
  exampleProblems, heldProblems, modelProblems, refProblems, refsOf, requiredProblems, schemaProblems, shapeProblems, writerProblems, type TypeEntry,
} from "./needed-record-types.ts";
import { builtRefs, builtRefusals, builtSchema } from "./needed-record-types-built.ts";
import { ASKED, functionsOf, NEEDED, seenBy, VENTURE, whole, writersOf, type Shared } from "./needed-record-types-shared.ts";

// The venture's types have no function in the data model.
const types: readonly TypeEntry[] = readDataModel().records.map((t) => ({ id: t.id, function: t.function ?? VENTURE, data: t.data }));

/** A function's register. Until its branch lands the register is not here, and then it has no rows to hold anything. */
const registers = new Map<string, readonly Row[]>();
const rowsOf = (fn: string): readonly Row[] => {
  const known = registers.get(fn);
  if (known) return known;
  const path = join(ROOT, "packages/naive/src/functions", fn, "document-contents.json");
  const rows = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Register).rows : [];
  registers.set(fn, rows);
  return rows;
};

const fieldRules = (s: Shared): void => {
  test(`${s.id}: its schema defines the fields the registers' notes name, and stores nothing that is worked out on read`, () => assert.deepEqual(schemaProblems(whole(s), definesPath), []));
  test(`${s.id}: each field has the specified shape, and no group is open to a field nobody specified`, () => assert.deepEqual(shapeProblems(whole(s), builtSchema), []));
  test(`${s.id}: a record must carry the specified fields${s.elsewhere ? "" : " and no others"}`, () => assert.deepEqual(requiredProblems(whole(s), builtSchema), []));
  if (refsOf(s.fields).length) test(`${s.id}: each reference points at the specified record type`, () => assert.deepEqual(refProblems(whole(s), builtRefs), []));
  for (const fn of functionsOf(s)) {
    test(`${s.id}: the activities of ${fn} that state it write it`, () => assert.deepEqual(writersOf(s, fn).flatMap((w) => writerProblems(seenBy(s, fn, w), rowsOf(fn), types)), []));
    test(`${s.id}: the contents of the ${fn} register it was specified for are held by its fields`, () => assert.deepEqual(heldProblems(seenBy(s, fn, ""), rowsOf(fn)), []));
  }
};

for (const s of NEEDED) {
  test(`${s.id}: the data model has it, owned by ${s.owner === VENTURE ? "the venture" : s.owner}, as a ${s.data} record`, () => assert.deepEqual(modelProblems(whole(s), types), []));
  fieldRules(s);
  test(`${s.id}: its schema takes every right record and refuses every wrong one`, () => assert.deepEqual(exampleProblems(whole(s), builtRefusals), []));
}
for (const s of ASKED) fieldRules(s);

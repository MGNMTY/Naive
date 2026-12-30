// Acceptance tests for the first part of the record types several functions share (build
// shared-record-types-first-part, EE-781).
//   node packages/naive/src/checks/needed-record-types-shared-first-part-test.ts
//
// The specification is needed-record-types-shared.ts, and the rules are those of needed-record-types.ts. This part asks
// that each type is in the data model with its owner and class, that its schema has the specified fields, shapes,
// required fields and references, and that it takes every right record and refuses every wrong one. It asks the same
// of the fields a ranking reads on prioritization-model, and that two types several functions write are the
// business's own.
//
// What it leaves to the second part: a function's register naming one of these types as what an activity writes and
// what holds a content, and the two types of the specification the data model does not have, returned-item and
// service-run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readDataModel } from "../records/index.ts";
import { definesPath } from "./check-document-contents.ts";
import { exampleProblems, modelProblems, refProblems, refsOf, requiredProblems, schemaProblems, shapeProblems, type TypeEntry } from "./needed-record-types.ts";
import { builtRefs, builtRefusals, builtSchema } from "./needed-record-types-built.ts";
import { ASKED, NEEDED, VENTURE, whole, type Shared } from "./needed-record-types-shared.ts";

/** The types of the specification the second part builds. */
const SECOND_PART: readonly string[] = ["returned-item", "service-run"];
/** Types one function owned until several functions wrote them, with the catalog each now sits in. */
const MOVED: readonly string[] = ["metric-reading", "forecast"];
const SHARED_CATALOG = "packages/naive/src/functions/shared/record-types.json";

const model = readDataModel().records;
// The venture's types have no function in the data model.
const types: readonly TypeEntry[] = model.map((t) => ({ id: t.id, function: t.function ?? VENTURE, data: t.data }));
const first = (list: readonly Shared[]): readonly Shared[] => list.filter((s) => !SECOND_PART.includes(s.id));

const fieldRules = (s: Shared): void => {
  test(`${s.id}: its schema defines the fields the registers' notes name, and stores nothing that is worked out on read`, () => assert.deepEqual(schemaProblems(whole(s), definesPath), []));
  test(`${s.id}: each field has the specified shape, and no group is open to a field nobody specified`, () => assert.deepEqual(shapeProblems(whole(s), builtSchema), []));
  test(`${s.id}: a record must carry the specified fields${s.elsewhere ? "" : " and no others"}`, () => assert.deepEqual(requiredProblems(whole(s), builtSchema), []));
  if (refsOf(s.fields).length) test(`${s.id}: each reference points at the specified record type`, () => assert.deepEqual(refProblems(whole(s), builtRefs), []));
};

for (const s of first(NEEDED)) {
  test(`${s.id}: the data model has it, owned by ${s.owner === VENTURE ? "the venture" : s.owner}, as a ${s.data} record`, () => assert.deepEqual(modelProblems(whole(s), types), []));
  fieldRules(s);
  test(`${s.id}: its schema takes every right record and refuses every wrong one`, () => assert.deepEqual(exampleProblems(whole(s), builtRefusals), []));
}
for (const s of first(ASKED)) fieldRules(s);

test("the second part is the specified types this part leaves out, and nothing else", () => {
  assert.deepEqual([...NEEDED, ...ASKED].map((s) => s.id).filter((id) => SECOND_PART.includes(id)).sort(), [...SECOND_PART].sort());
});

for (const id of MOVED) {
  test(`${id}: several functions write it, so the data model gives it to the venture and the shared catalog holds it`, () => {
    const entry = model.find((t) => t.id === id);
    assert.deepEqual({ function: entry?.function, catalog: entry?.catalog }, { function: null, catalog: SHARED_CATALOG });
  });
}

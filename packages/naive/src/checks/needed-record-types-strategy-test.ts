// Acceptance tests for the record types Strategy's register still needs (open build strategy-record-types).
//   node packages/naive/src/checks/needed-record-types-strategy-test.ts
//
// Frozen: this file is the specification in the form a check can read. A builder adds each type to Strategy's
// record-types.json, has its activity write it and marks the register's contents held, until these pass, and never
// edits this file. They fail today because none of the three types exists.
//
// Strategy's register (functions/strategy/document-contents.json) has seven contents no existing type can hold.
// Six of them are held by the three types below. The seventh, the sensitivity test of 1.3.3.1, is a computation
// over the scoring model: it is worked out on read and stored nowhere, so no field may hold it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDataModel, ROOT } from "../records/index.ts";
import { definesPath, type Register } from "./check-document-contents.ts";
import { heldProblems, modelProblems, schemaProblems, specProblems, writerProblems, type Needed } from "./needed-record-types.ts";

const NEEDED: readonly Needed[] = [
  {
    // The criteria initiatives are scored against: a list other records are read against, so a reference record.
    id: "prioritization-model", function: "strategy", data: "reference", writer: "1.3.3.1",
    fields: ["criteria[].id", "criteria[].definition", "criteria[].weight", "criteria[].scale", "criteria[].anchors", "set_by"],
    computed: ["sensitivity"],
    holds: [
      { activity: "1.3.3.1", item: "The criteria and what each means", fields: ["criteria[].id", "criteria[].definition"] },
      { activity: "1.3.3.1", item: "Their weights and who set them", fields: ["criteria[].weight", "set_by"] },
      { activity: "1.3.3.1", item: "The scale and the anchor for each score", fields: ["criteria[].scale", "criteria[].anchors"] },
    ],
  },
  {
    // One environmental, social or governance topic the business judged material: a lasting fact, so a master record.
    id: "material-topic", function: "strategy", data: "master", writer: "1.2.2.8",
    fields: ["name", "pillar", "value_chain", "impact.score"],
    computed: [],
    holds: [
      { activity: "1.2.2.8", item: "The environmental, social and governance topics across the business and its value chain", fields: ["name", "pillar", "value_chain"] },
      { activity: "1.2.2.8", item: "Each topic scored for the impact the business has", fields: ["impact.score"] },
    ],
  },
  {
    // One reading of one initiative against its baseline, with the explanation a person gave: one event, so a
    // transactional record. The gap itself is the target less the reading, worked out on read.
    id: "initiative-performance", function: "strategy", data: "transactional", writer: "1.3.4.3",
    fields: ["initiative", "metric", "as_of", "explanation"],
    computed: ["gap"],
    holds: [
      { activity: "1.3.4.3", item: "The gap explained", fields: ["explanation"] },
    ],
  },
];

const types = readDataModel().records;
const rows = (JSON.parse(readFileSync(join(ROOT, "packages/naive/src/functions/strategy/document-contents.json"), "utf8")) as Register).rows;

for (const n of NEEDED) {
  test(`${n.id}: every content it is specified to hold rests on one of its fields`, () => assert.deepEqual(specProblems(n), []));
  test(`${n.id}: the data model has it, owned by ${n.function}, as a ${n.data} record`, () => assert.deepEqual(modelProblems(n, types), []));
  test(`${n.id}: its schema defines the fields the register's notes name, and stores no computed figure`, () => assert.deepEqual(schemaProblems(n, definesPath), []));
  test(`${n.id}: activity ${n.writer} writes it`, () => assert.deepEqual(writerProblems(n, rows, types), []));
  test(`${n.id}: the register's contents it was specified for are held by its fields`, () => assert.deepEqual(heldProblems(n, rows), []));
}

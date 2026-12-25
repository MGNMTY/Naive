// Tests of the shape a design is written in (./shape.ts, EE-556).
//   node packages/daedalus/src/standard/shape-test.ts
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { Schema } from "effect";
import { ASPECTS, cellName, cellsOwed, Design, LAYERS, layersOf, QUESTIONS, Question } from "./shape.ts";

const nothingYet = { missing: "nothing proves it yet" };
/** The smallest whole design: one layer, one requirement, and the rest of its cells left blank. */
const small = {
  id: "keep-a-contact",
  groundwork: { done: [["node", "keep-test.ts"]], touches: [{ place: "records" }], decidedBefore: [], usedAs: [] },
  aspectTests: Object.fromEntries(ASPECTS.map((a) => [a, nothingYet])),
  plumbing: { contact: { layer: "records", kind: "table", file: "tables.sql", name: "contact" } },
  requirements: [{ id: "R1", place: "records", aspect: "structure", question: "works", says: "A contact is kept under a code.", plumbing: ["contact"], proof: { run: ["node", "keep-test.ts"] } }],
  notApplicable: [{ place: "records", aspect: "effects", questions: ["works", "edges"], because: "Nothing leaves the database here." }],
};
const reads = (design: unknown): boolean => Schema.is(Design)(design);

test("a design in the shape is read", () => assert.equal(reads(small), true));

test("a layer, a question or an aspect nobody decided on is refused", () => {
  const [r] = small.requirements;
  assert.equal(reads({ ...small, requirements: [{ ...r, place: "blockchain" }] }), false);
  assert.equal(reads({ ...small, requirements: [{ ...r, question: "feels-right" }] }), false);
  assert.equal(reads({ ...small, requirements: [{ ...r, aspect: "beauty" }] }), false);
});

test("a requirement with no plumbing, and a reason with no words, are refused", () => {
  const [r] = small.requirements, [n] = small.notApplicable;
  assert.equal(reads({ ...small, requirements: [{ ...r, plumbing: [] }] }), false);
  assert.equal(reads({ ...small, notApplicable: [{ ...n, because: "" }] }), false);
  assert.equal(reads({ ...small, notApplicable: [{ ...n, questions: [] }] }), false);
});

test("a connection says what passes over it, and a layer does not", () => {
  const touching = (touches: unknown) => ({ ...small, groundwork: { ...small.groundwork, touches } });
  assert.equal(reads(touching([{ place: "records -> outside-tools", passes: ["one mail, as call_begin's answer"] }])), true);
  assert.equal(reads(touching([{ place: "records -> outside-tools" }])), false);
  assert.equal(reads(touching([{ place: "records -> nowhere", passes: ["a mail"] }])), false);
});

test("a design leaves out no aspect's own test", () => {
  const { purpose: _, ...seven } = small.aspectTests;
  assert.equal(reads({ ...small, aspectTests: seven }), false);
});

test("a design owes one answer for each place, aspect and question", () => {
  const owed = cellsOwed({ groundwork: { done: [["node", "x.ts"]], decidedBefore: [], usedAs: [], touches: [{ place: "records" }, { place: "outside-tools" }, { place: "records -> outside-tools", passes: ["one mail"] }] } });
  assert.equal(owed.length, 3 * 8 * 5);
  const names = new Set(owed.map(cellName));
  assert.equal(names.size, owed.length);
  assert.ok(names.has("records / purpose / works"));
  assert.ok(names.has("records -> outside-tools / observation / dies-halfway"));
});

test("a place touched twice is asked about once", () => {
  assert.equal(cellsOwed({ groundwork: { done: [["node", "x.ts"]], decidedBefore: [], usedAs: [], touches: [{ place: "records" }, { place: "records" }] } }).length, 40);
});

test("a connection stands on both its layers", () => {
  assert.deepEqual(layersOf("records -> outside-tools"), ["records", "outside-tools"]);
  assert.deepEqual(layersOf("web-search"), ["web-search"]);
});

test("every question has its words, and every list names each thing once", () => {
  assert.deepEqual([...Question.literals].sort(), Object.keys(QUESTIONS).sort());
  assert.equal(new Set(LAYERS).size, LAYERS.length);
});

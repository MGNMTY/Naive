// The folder checker's reference rule: a reference whose data model entry says how it names its target is looked up in
// the folder, and one that does not say is left alone.
//
//   node packages/naive/src/checks/check-folder-references-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { declaredRefs, folderProblems, referenceProblems, type FolderFile } from "./check-folder.ts";

const files = (records: Record<string, unknown>): FolderFile[] => Object.entries(records).map(([path, content]) => ({ path, content }));
const unit = "support/returned-items/unit.json", back = "support/returns/ret.json", people = "people/people.json";
const item = { id: "unit", item: "chair", return: "ret", checks: [{ on: "2026-12-26", by: "ann", condition: "used" }] };
const whys = (records: Record<string, unknown>) => referenceProblems(files(records)).filter((f) => f.file === unit).map((f) => f.why);

test("a record that points at nothing in the folder is found, field by field", () => {
  assert.deepEqual(whys({ [unit]: item }), [
    "item names inventory-item chair, and the folder holds none",
    "return names return-authorisation ret, and the folder holds none",
    "checks[].by names people ann, and the folder holds none",
  ]);
});
test("a target is found by its id, by its file name when it holds no id, and by an item inside a list record", () => {
  const left = ["item names inventory-item chair, and the folder holds none"];
  assert.deepEqual(whys({ [unit]: item, [back]: { id: "ret" }, [people]: { people: [{ id: "ann" }] } }), left);
  assert.deepEqual(whys({ [unit]: item, [back]: {}, [people]: { people: [{ id: "ann" }] } }), left);
  assert.equal(whys({ [unit]: item, [back]: { id: "other" }, [people]: { people: [{ id: "bob" }] } }).length, 3);
});
test("a reference left out is no finding, and neither is one whose entry does not say how it names its target", () => {
  assert.deepEqual(whys({ [unit]: { id: "unit" } }), []);
  assert.deepEqual(referenceProblems(files({ [unit]: item }), []), []);
  assert.ok(!declaredRefs().some((r) => r.from === "support-case" && r.field === "reason"));
});
test("the whole check reports it", () => {
  const conventions = { version: "1", business: "relay" };
  assert.ok(folderProblems({ files: files({ [unit]: item }), conventions, acts: null }).some((f) => f.rule === "reference"));
});

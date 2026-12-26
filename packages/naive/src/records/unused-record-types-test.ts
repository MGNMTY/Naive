/**
 * The record types nothing writes are gone, and so are the October benchmark outputs (EE-581). The type of those outputs
 * has a schema, and no type with one can leave until retiring a record type is built, so deletions.json lists it as pending.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import { readDataModel } from "./index.ts";

const root = resolve(import.meta.dirname, "../../../..");
const LEFT = ["design-document", "term-list"];

test("UR-1: the data model holds neither of the two record types", () => {
  const ids = readDataModel().records.map((r) => r.id);
  assert.ok(ids.length > 0, "the data model holds no record type");
  assert.deepEqual(LEFT.filter((id) => ids.includes(id)), []);
});

test("UR-2: the October benchmark outputs are gone", () => {
  assert.equal(existsSync(join(root, "packages/naive/test/benchmarks")), false);
});

test("UR-3: the architect reads and makes no record type that left", () => {
  const role = JSON.parse(readFileSync(join(root, "company/agents/architect/role.json"), "utf8")) as { reads: string[], artifacts: { record_type?: string }[] };
  assert.deepEqual([...role.reads, ...role.artifacts.map((a) => a.record_type ?? "")].filter((id) => LEFT.includes(id)), []);
});

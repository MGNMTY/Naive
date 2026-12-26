// Tests check-record-references on businesses in memory: a reference resolves, breaks, or is left out. All values are test values.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../core/effect/fs.ts";
import { runPromise } from "../core/effect/run.ts";
import { schemaHasPath } from "../core/field-path.ts";
import { readDataModel, readSchema, schemaNameOf } from "../records/index.ts";
import { FolderRecords } from "../store/records-folder.ts";
import { CHECK, recordReferences, type Referring } from "./check-record-references.ts";

const model = readDataModel().records;
const asked = { id: "rfq", title: "Test boxes", suppliers: [{ supplier: "one", why: "Test" }, { supplier: "two", why: "Test" }], lines: [{ description: "A box" }] };
const EMPTY = { "supply-chain/suppliers/one.json": { id: "one" }, "supply-chain/suppliers/two.json": { id: "two" } };
const check = (files: Record<string, unknown>, types: readonly Referring[] = model) =>
  runPromise(recordReferences(types).pipe(Effect.provide(FolderRecords("/b").pipe(Layer.provide(MemoryFs(
    Object.fromEntries(Object.entries({ "venture.json": { id: "b" }, ...files }).map(([p, v]) => [`/b/${p}`, typeof v === "string" ? v : JSON.stringify(v)]))))))));
const place = model.find((r) => r.id === "request-for-quotation")?.route ?? "";

test("each item of a list is resolved, and a field left out names nothing", async () => {
  assert.deepEqual(await check({ ...EMPTY, [`${place}/rfq.json`]: asked }), { records: 1, problems: [] });
});
test("a reference that names no record is found by its record and field", async () => {
  const { problems } = await check({ "supply-chain/suppliers/one.json": { id: "one" }, [`${place}/rfq.json`]: asked });
  assert.deepEqual(problems, ["request-for-quotation/rfq: suppliers[].supplier names two, which is no supplier of this business"]);
});
test("a record of another type by that id does not do", async () => {
  const { problems } = await check({ "supply-chain/suppliers/one.json": { id: "one" }, "supply-chain/items/two.json": { id: "two" }, [`${place}/rfq.json`]: asked });
  assert.equal(problems.length, 1);
});
test("a reference that is not an id is found", async () => {
  const { problems } = await check({ ...EMPTY, [`${place}/rfq.json`]: { ...asked, suppliers: [{ supplier: { id: "one" } }] } });
  assert.deepEqual(problems, ['request-for-quotation/rfq: suppliers[].supplier names {"id":"one"}, which is no supplier of this business']);
});
test("a reference another check resolves is left to it", async () => {
  const types = model.map((r) => ({ ...r, refs: r.refs?.map((x) => ({ ...x, checked_by: null })) ?? [] }));
  assert.deepEqual(await check({ [`${place}/rfq.json`]: asked }, types), { records: 0, problems: [] });
});
test("a record that cannot be read stops the check", async () => {
  await assert.rejects(check({ ...EMPTY, [`${place}/rfq.json`]: "not JSON" }));
});
test("every reference it is named for is a field its type has, with each list named", () => {
  const lost = model.flatMap((r) => (r.refs ?? []).filter((x) => x.checked_by === CHECK && !schemaHasPath(readSchema(schemaNameOf(r.schema)), x.field)).map((x) => `${r.id}.${x.field}`));
  assert.deepEqual(lost, []);
});

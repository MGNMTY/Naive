// Tests check-record-references.ts on a small business made in memory: a reference to a record it holds passes, and one
// to a record it does not hold is found, for each way a field can be written.
import assert from "node:assert/strict";
import { Effect } from "effect";
import { memoryFs, VentureFs } from "../core/effect/fs.ts";
import { runSync } from "../core/effect/run.ts";
import { readDataModel } from "../records/index.ts";
import { CHECK, checkReferences, idsAt, type ReferenceModel } from "./check-record-references.ts";

const model = readDataModel() as ReferenceModel;
const held = {
  "/w/shop/venture.json": { id: "shop" },
  "/w/shop/parties/ann.json": { id: "ann" },
  "/w/shop/products/tea.json": { id: "tea" },
  "/w/shop/decisions/terms.decision.json": { id: "terms" },
  "/w/shop/relationships/contracts/first.json": { id: "first" },
  "/w/shop/relationships/ip/mark.json": { id: "mark", co_holders: [{ party: "ann" }] },
  "/w/shop/relationships/contracts/second.json": { id: "second", amends: "first", allowed_by: "terms", selling_together: { products: ["tea"] } },
};
const run = (change: Record<string, unknown> = {}, dir = "/w") => {
  const files = Object.fromEntries(Object.entries({ ...held, ...change }).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]));
  return runSync(checkReferences(dir, model).pipe(Effect.provideService(VentureFs, memoryFs(files))));
};
const second = "/w/shop/relationships/contracts/second.json";

const tests: [string, () => void][] = [
  ["a field's path reads one id, a list of ids and an id inside each item", () => {
    assert.deepEqual(idsAt({ a: "x" }, "a"), ["x"]);
    assert.deepEqual(idsAt({ a: { b: ["x", "y"] } }, "a.b"), ["x", "y"]);
    assert.deepEqual(idsAt({ a: { b: [{ c: "x" }, {}, { c: "y" }] } }, "a.b[].c"), ["x", "y"]);
    assert.deepEqual(idsAt({}, "a.b[].c"), []);
  }],
  ["a business whose references all hold passes, and each was followed", () => assert.deepEqual(run(), { ventures: 1, followed: 4, missing: [] })],
  ["one id that names nothing", () => assert.deepEqual(run({ [second]: { id: "second", amends: "zero" } }).missing, ["shop/relationships/contracts/second.json: amends names zero, which is no contract of this business"])],
  ["one of a list of ids", () => assert.deepEqual(run({ [second]: { id: "second", selling_together: { products: ["tea", "cake"] } } }).missing, ["shop/relationships/contracts/second.json: selling_together.products names cake, which is no product of this business"])],
  ["an id inside a list", () => assert.deepEqual(run({ "/w/shop/relationships/ip/mark.json": { id: "mark", co_holders: [{ party: "ann" }, { party: "bob" }] } }).missing, ["shop/relationships/ip/mark.json: co_holders[].party names bob, which is no party of this business"])],
  ["a decision is known by its file name, whose ending is not .json alone", () => assert.deepEqual(run({ "/w/shop/decisions/terms.decision.json": {} }).missing, [])],
  ["a record of a child business does not count for its parent", () => assert.equal(run({ "/w/shop/ventures/kiosk/venture.json": { id: "kiosk" }, "/w/shop/ventures/kiosk/relationships/contracts/theirs.json": { id: "theirs" }, [second]: { id: "second", amends: "theirs" } }).missing.length, 1)],
  ["a file that is not JSON stops nothing", () => assert.deepEqual(run({ "/w/shop/relationships/contracts/torn.json": "{" }).missing, [])],
  ["a folder that is not there cannot be checked", () => assert.throws(() => run({}, "/nowhere"), /no such folder/)],
  ["every type it reads or follows is kept as files in one folder, the only shape it can list", () => {
    const by = new Map(model.records.map((r) => [r.id, r]));
    const used = model.records.filter((r) => r.refs?.some((f) => f.checked_by === CHECK));
    assert.ok(used.length > 0);
    for (const id of used.flatMap((r) => [r.id, ...(r.refs ?? []).filter((f) => f.checked_by === CHECK).map((f) => f.to)])) {
      const paths = (by.get(id)?.paths ?? []).filter((p) => p.startsWith("instance/**/"));
      assert.ok(paths.length > 0 && paths.every((p) => /^instance\/\*\*\/[^*]+\/\*[^*/]*$/.test(p)), id);
    }
  }],
];
let failed = 0;
for (const [name, fn] of tests) try { fn(); console.log(`pass  ${name}`); } catch (e) { failed++; console.error(`FAIL  ${name}\n      ${e instanceof Error ? e.message : e}`); }
if (failed) process.exitCode = 1;

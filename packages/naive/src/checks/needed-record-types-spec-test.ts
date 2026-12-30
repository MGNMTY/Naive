// The specifications of the record types Strategy and Products still need, each held to itself. Green before anything
// is built: it asks nothing of the repository but the record types a reference names.
//   node packages/naive/src/checks/needed-record-types-spec-test.ts
//
// The acceptance tests beside it (needed-record-types-strategy-test.ts, needed-record-types-products-test.ts) hold the
// repository to the same specifications, and are red until a builder builds the types.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDataModel, ROOT } from "../records/index.ts";
import { dataModelEntryOf, schemaOf, type CatalogEntry, type Shapes } from "../records/record-catalog.ts";
import { registryOf } from "../records/validate.ts";
import {
  exampleProblems, fragmentOf, pathsOf, placesOf, refProblems, refsOf, refusalsOf, requiredProblems, shapeProblems, specProblems, targetProblems, wrongsOf,
  type Needed, type Ref,
} from "./needed-record-types.ts";
import { NEEDED as PRODUCTS } from "./needed-record-types-products.ts";
import { NEEDED as STRATEGY } from "./needed-record-types-strategy.ts";

const known = new Set(readDataModel().records.map((t) => t.id));
const all: readonly Needed[] = [...STRATEGY, ...PRODUCTS];

for (const n of all) {
  test(`${n.id}: every content it is specified to hold rests on one of its fields, its right records are right and its wrong ones wrong`, () => assert.deepEqual(specProblems(n), []));
  test(`${n.id}: every reference points at a record type the data model has`, () => assert.deepEqual(targetProblems(n, known), []));
  test(`${n.id}: it gives a wrong record of its own, and one is worked out for every field`, () => {
    assert.ok(n.wrong.length >= 3);
    const worked = wrongsOf(n).map((w) => w.what);
    assert.deepEqual(placesOf(n.fields).filter((p) => !worked.some((w) => w.startsWith(`${p} given as `))), []);
  });
}

test("no type is specified twice, and each is in the data model with the class it is specified to have", () => {
  assert.equal(new Set(all.map((n) => n.id)).size, all.length);
  assert.deepEqual(all.map((n) => [n.id, readDataModel().records.find((t) => t.id === n.id)?.data]), all.map((n) => [n.id, n.data]));
});

// The field paths the vetting pages and the build records name, so a change to a shape that drops one is seen.
const PATHS: Readonly<Record<string, readonly string[]>> = {
  "prioritization-model": ["criteria[].id", "criteria[].definition", "criteria[].weight", "criteria[].scale.lowest", "criteria[].scale.highest", "criteria[].anchors[].score", "criteria[].anchors[].means", "set_by"],
  "material-topic": ["name", "pillar", "value_chain", "impact.score"],
  "initiative-performance": ["initiative", "metric", "as_of", "explanation"],
  "warranty-claim-code": ["code", "kind", "means", "cover", "repair_minutes"],
};
for (const n of all) test(`${n.id}: its field paths are the ones its page names`, () => assert.deepEqual(pathsOf(n.fields), PATHS[n.id]));

test("initiative-performance points at the initiative and the metric it reads", () => {
  assert.deepEqual(refsOf(STRATEGY.find((n) => n.id === "initiative-performance")!.fields), [{ field: "initiative", to: "strategic-initiative" }, { field: "metric", to: "metric" }]);
});

// The specification can be built. Each type is written here as an entry of a function's catalog, in memory, and the
// repository's own generator (records/record-catalog.ts) makes its schema and its data model entry, with the common
// fields, a lifecycle and the words a schema carries. The four rules that ask what a built type is pass on it.
const { shapes } = JSON.parse(readFileSync(join(ROOT, "packages/naive/src/records/lifecycle-shapes.json"), "utf8")) as { readonly shapes: Shapes };
const others = registryOf();
for (const n of all) {
  test(`${n.id}: written into a catalog as specified, the generator's schema passes the shape, required, reference and example rules`, () => {
    const entry: CatalogEntry = {
      id: n.id, title: n.id, description: "A record type built as specified.", folder: `${n.function ?? "business"}/${n.id}`, data: n.data,
      lifecycle: n.data === "transactional" ? null : Object.keys(shapes)[0]!, standard: "none",
      properties: Object.fromEntries(Object.entries(n.fields).map(([name, f]) => [name, { ...fragmentOf(f.shape), description: `The ${name}` }])),
      required: Object.entries(n.fields).filter(([, f]) => f.required).map(([name]) => name),
      refs: refsOf(n.fields),
      need_now: { discovery: 0, validation: 0, beachhead: 0, scale: 0, platform: 0 }, why: "The register needs it",
    };
    const schema = schemaOf(entry, shapes), refs = dataModelEntryOf(entry, n.function, "operations")["refs"] as readonly Ref[];
    assert.deepEqual([
      ...shapeProblems(n, () => schema), ...requiredProblems(n, () => schema), ...refProblems(n, () => refs),
      ...exampleProblems(n, (_type, record) => refusalsOf(schema, record, others)),
    ], []);
  });
}

// The record types Assets needs (./needed-types.ts), held to what is in this repository. Each type's whole schema is
// compared with the one written out in ./needed-types-catalog.ts, both ways: every field, what kind of value it takes,
// which fields a record must have, every reference, the lifecycle, the class and who may write it. ALL OF IT FAILS TODAY,
// because none of these types is on main. Torian has not agreed the specification.
// needed-types-faults-test.ts proves that this test finds a wrong build.
//   node packages/naive/src/functions/assets/needed-types-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readDataModel, readSchema } from "../../records/index.ts";
import { isOwed } from "../../records/record-type.ts";
import type { Json } from "../../records/validate.ts";
import { isProposed, isVerified } from "../metamodel/element.ts";
import { elements } from "./elements.ts";
import { NEEDED } from "./needed-types.ts";
import { missingOf, missingOfFixedAsset, type World } from "./needed-types-faults-for-tests.ts";
import { TEST_RECORDS } from "./test-records.ts";
import register from "./document-contents.json" with { type: "json" };

const outputs = (x: unknown): readonly { readonly record: { readonly id: string } }[] => (isProposed(x) || isVerified(x) ? x.value as never : []);
const here: World = {
  model: readDataModel().records as never,
  schema: (type) => existsSync(new URL(`../../records/${type}.schema.json`, import.meta.url)) ? readSchema(type) as never : null,
  outputs: (activity) => outputs(elements.find((e) => e.id === activity)?.outputs).map((o) => o.record).filter((r) => !isOwed(r as never)).map((r) => r.id),
  rows: register.rows as never,
  filled: (type) => TEST_RECORDS[type] as Json | undefined,
};

test("fixed-asset: holds when it was put to use, where it moved, what it is worth and how its cost is spread", () => { assert.deepEqual(missingOfFixedAsset(here), []); });
for (const t of NEEDED) test(`${t.type}: ${t.fact}`, () => { assert.deepEqual(missingOf(t, here), []); });

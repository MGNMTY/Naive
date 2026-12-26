// What is true once a person agrees the drafted types and they are written. It fails today: no type is in the catalog.
//   node packages/naive/src/functions/customer-service/drafted-types/acceptance-test.ts

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { readDataModel, readSchema } from "../../../records/index.ts";
import { schemaOf, type Shapes } from "../../../records/record-catalog.ts";
import { drafted } from "./drafted.ts";

type Item = { readonly item: string; readonly state: string; readonly fields?: readonly string[]; readonly holder?: string | null };
type Row = { readonly activity: string; readonly writes: readonly string[]; readonly contents: readonly Item[] };
const read = (path: string): unknown => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const { rows } = read("../document-contents.json") as { readonly rows: readonly Row[] };
const { shapes } = read("../../../records/lifecycle-shapes.json") as { readonly shapes: Shapes };

for (const { entry, closes } of drafted) {
  describe(entry.id, () => {
    test("is a record type of customer service, with its class", () => {
      const kept = readDataModel().records.find((r) => r.id === entry.id);
      assert.deepEqual([kept?.function, kept?.data], ["customer-service", entry.data]);
    });
    test("has the agreed schema", () => { assert.deepEqual(readSchema(entry.id), schemaOf(entry, shapes)); });
    for (const activity of new Set(closes.filter((c) => c.by === "writes").map((c) => c.activity))) {
      test(`${activity} writes it`, () => { assert.ok(rows.find((r) => r.activity === activity)?.writes.includes(entry.id)); });
    }
    for (const c of closes) {
      test(`${c.activity} ${c.by === "writes" ? "holds" : "reads from it"}: ${c.item}`, () => {
        const item = rows.find((r) => r.activity === c.activity)?.contents.find((i) => i.item === c.item);
        if (c.by === "reads") assert.equal(item?.holder, entry.id);
        else assert.deepEqual([item?.state, c.fields.filter((f) => !item?.fields?.includes(`${entry.id}.${f}`))], ["held", []]);
      });
    }
  });
}

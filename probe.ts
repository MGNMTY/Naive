import { readDataModel } from "./packages/naive/src/records/index.ts";
import { shapeOfRecords } from "./packages/naive/src/store/postgres/shape/all-tables.ts";
import { unclassed, unkept, CLASSES } from "./packages/naive/src/records/obligations.ts";
const model = readDataModel();
const shape = shapeOfRecords();
const stored = new Set(shape.tables.map((t) => t.type ?? t.name));
const counts: Record<string, number> = {};
let unkeptTotal = 0;
for (const r of model.records) {
  const known = { stored: stored.has(r.id), dated: false, retained: false, owned: false };
  for (const o of unkept(r.data as string | undefined, known)) { counts[o.what] = (counts[o.what] ?? 0) + 1; unkeptTotal++; }
}
console.log({ types: model.records.length, unclassed: unclassed(model.records as never).length, tables: shape.tables.length, owed: shape.owed.length, unkeptTotal, counts });
console.log("sample table keys:", Object.keys(shape.tables[0]));

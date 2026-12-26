import { readDataModel } from "./packages/naive/src/records/index.ts";
import { shapeOfRecords } from "./packages/naive/src/store/postgres/shape/all-tables.ts";
const model = readDataModel();
const stored = new Set(shapeOfRecords().tables.map((t) => t.type));
console.log("derived and stored:", model.records.filter((r) => r.data === "derived" && stored.has(r.id)).map((r) => r.id));
console.log("derived in all:", model.records.filter((r) => r.data === "derived").map((r) => r.id));
console.log("reference:", model.records.filter((r) => r.data === "reference").map((r) => r.id).slice(0, 20));

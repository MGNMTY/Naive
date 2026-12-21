// Tests packages/naive/importers/record-type-modules.ts and packages/naive/src/records/record-type.ts (EE-483): every
// record type with a schema of its own gets one module, the module's text comes only from the data model, the
// committed modules match a fresh render with none missing and none left over, and a handle names its record type
// by a literal id and decodes a record against the type's JSON Schema.
import { Exit, Schema } from "effect";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MODEL, OUT, renderModule, withSchema, type ModelRecord } from "./record-type-modules.ts";
import { recordType } from "../src/records/record-type.ts";
import { ServiceLevel } from "../src/records/types/service-level.record.ts";
import { ServiceOffer } from "../src/records/types/service-offer.record.ts";

const root = new URL("../../..", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail.slice(0, 600)}`}`); if (!ok) failed++; };

// Which record types get a module.
const sample: ModelRecord[] = [
  { id: "b-thing", function: "finance", data: "master", route: "finance/b-things", paths: ["instance/**/finance/b-things/*.json"], schema: "packages/naive/src/records/b-thing.schema.json", note: "A b thing." },
  { id: "a-thing", function: null, data: null, route: null, schema: "packages/naive/src/records/a-thing.schema.json" },
  { id: "part-of-a", schema: "packages/naive/src/records/a-thing.schema.json" },
  { id: "no-schema" },
];
const kept = withSchema(sample);
expect("a record type with a schema of its own gets a module", kept.some((r) => r.id === "b-thing"));
expect("a record type that shares another's schema gets a module of its own, typed by that schema", kept.some((r) => r.id === "part-of-a") && renderModule(sample[2]!).includes('import type { AThing as Record } from "./records.d.ts";') && renderModule(sample[2]!).includes("export const PartOfA = recordType<Record>()({") && renderModule(sample[2]!).includes('schema: "a-thing.schema.json"'));
expect("a record type with no schema gets none", !kept.some((r) => r.id === "no-schema"));
expect("the modules are in id order", kept.map((r) => r.id).join() === "a-thing,b-thing,part-of-a");

// One module's text.
const text = renderModule(sample[0]!);
expect("the module exports the handle under the record type's name", text.includes("export const BThing = recordType<Record>()({"));
expect("the module exports the record's type under the same name", text.includes("export type BThing = Record;"));
expect("the handle's type comes from the generated types", text.includes('import type { BThing as Record } from "./records.d.ts";'));
expect("the handle carries the id, function, data class, route, paths and schema", ['id: "b-thing"', 'function: "finance"', 'data: "master"', 'route: "finance/b-things"', 'paths: ["instance/**/finance/b-things/*.json"]', 'schema: "b-thing.schema.json"'].every((l) => text.includes(l)), text);
expect("the data model's note is the doc comment", text.includes("/** A b thing. */"));
expect("a missing fact is null, never a guess", renderModule(sample[1]!).includes("function: null") && renderModule(sample[1]!).includes("route: null") && renderModule(sample[1]!).includes("paths: []"));
expect("a path inside this repository is left out: a module says where a business keeps the records", !renderModule({ ...sample[0]!, paths: ["instance/**/finance/b-things/*.json", "packages/naive/src/records/examples/**/finance/b-things/*.json"] }).includes("records/examples"));
expect("a note cannot close the comment", !renderModule({ ...sample[0]!, note: "x */ y" }).includes("x */ y"));
expect("the same record gives the same bytes", renderModule(sample[0]!) === text);

// The committed modules.
const model = JSON.parse(readFileSync(join(root, MODEL), "utf8")) as { records: ModelRecord[] };
const records = withSchema(model.records);
const stale = records.filter((r) => { try { return readFileSync(join(root, OUT, `${r.id}.record.ts`), "utf8") !== renderModule(r); } catch { return true; } });
expect("every record type's committed module matches a fresh render", records.length > 200 && stale.length === 0, stale.map((r) => r.id).join(" "));
const ids = new Set(records.map((r) => r.id));
const left = readdirSync(join(root, OUT)).filter((f) => f.endsWith(".record.ts") && !ids.has(f.replace(/\.record\.ts$/, "")));
expect("no module is left over with no record type", left.length === 0, left.join(" "));

// The handle.
const id: "service-level" = ServiceLevel.id;
expect("a handle's id is the record type's literal id", id === "service-level" && ServiceOffer.id === "service-offer");
expect("a handle names its schema", ServiceLevel.schema === "service-level.schema.json");
expect("a handle says where its records are kept", ServiceOffer.paths.some((p) => p.includes("service-delivery/offers/")));
const good: ServiceLevel = { id: "standard", name: "Standard", targets: [{ id: "t1", measures: "first response time", target: "under 4 hours" }] };
const decode = Schema.decodeUnknownExit(ServiceLevel.view());
expect("a handle's view passes a record that fits the schema", Exit.isSuccess(decode(good)), JSON.stringify(decode(good)));
expect("a handle's view refuses a record that does not", !Exit.isSuccess(decode({ id: "standard", name: "Standard" })));
const made = recordType<{ id: string }>()({ id: "made", function: null, data: null, route: null, paths: [], schema: "venture.schema.json" });
expect("a handle keeps exactly what it was given", made.id === "made" && made.function === null && typeof made.view === "function");

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("record-type-modules: all passed");

// Every record type says what it holds: each has a JSON Schema but the few named here with a reason, and each
// schema of Naive's own reference files takes every real file and refuses a broken copy of one.
//   node packages/naive/src/records/record-schemas-test.ts
import { globSync, readFileSync } from "node:fs";
import { readDataModel, schemaNameOf } from "./index.ts";
import { validateValue } from "./validate.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `  ${detail.slice(0, 600)}`}`); if (!ok) failed++; };

/** The record types with no schema, and why. A new type never joins: it says what it holds. */
const NO_SCHEMA: Readonly<Record<string, string>> = {
  "design-document": "its folder was deleted and nothing writes one",
  "term-list": "its folder was deleted and nothing writes one",
  "venture-profile": "a page about the business; its facts are in venture.json",
  "pillar": "a page of prose that explains a pillar",
  "document-passages": "the passages of one document",
  "marketing-content": "a passage of public words drawn from another record",
  "idea-map": "copies the ideas of the idea dump and adds tags",
  "anatomy-input": "mostly repeats venture.json and the product cards",
  "venture-package": "worked out from other records on every release, never written by hand",
};

const root = new URL("../../../..", import.meta.url).pathname;
const records = readDataModel().records;
const without = records.filter((r) => !r.schema).map((r) => r.id).sort();
expect("every record type has a schema but the nine named with a reason", without.join() === Object.keys(NO_SCHEMA).sort().join(), without.join(", "));

type Obj = { [key: string]: unknown };
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
/** The object at a dotted path inside a value. */
const at = (value: Obj, path: string): Obj => {
  let here = value;
  for (const key of path.split(".").filter(Boolean)) { const next = here[key]; if (!isObj(next)) throw new TypeError(`no object at ${path}`); here = next; }
  return here;
};
const read = (file: string): Obj => { const v: unknown = JSON.parse(readFileSync(`${root}/${file}`, "utf8")); if (!isObj(v)) throw new TypeError(`${file} is not an object`); return v; };

const ENGINE = "packages/naive/src/engine/", LIBRARY = "packages/naive/library/packages/";
const MATRIX = "packages/naive/src/functions/marketing-and-sales/marketing/site/matrix.json";
/** For each reference type, a real file and the fields whose loss must be refused, each a dotted path. */
const BROKEN: readonly (readonly [string, string, readonly string[]])[] = [
  ["anatomy-framework", `${ENGINE}product-anatomy.json`, ["weights"]],
  ["business-models", "packages/naive/src/records/vocab/business-models.json", ["catalog"]],
  ["scaffold", `${ENGINE}scaffold/defaults.json`, ["layers.scale"]],
  ["design-documents-registry", "packages/naive/src/functions/capabilities/design-documents.registry.json", ["documents"]],
  ["benchmark", "packages/naive/test/benchmarks/2026-10-27-golden.jev.json", ["ranked"]],
  ["marketing-matrix", MATRIX, ["items"]],
  ["need-now", `${ENGINE}need-now.json`, ["records.telos.base.scale"]],
  ["venture-packages", `${ENGINE}packages.json`, ["alias_of"]],
  ["venture-packages", `${LIBRARY}catalog.json`, ["order"]],
  ["venture-packages", `${LIBRARY}strategy/package.json`, ["base"]],
];

for (const id of new Set(BROKEN.map(([type]) => type))) {
  const record = records.find((r) => r.id === id);
  const schema = record?.schema ? schemaNameOf(record.schema) : "";
  const files = [...new Set((record?.paths ?? []).flatMap((p) => globSync(p, { cwd: root })))].filter((f) => f.endsWith(".json")).sort();
  const bad = schema ? files.filter((f) => validateValue(schema, read(f)).status !== 0) : files;
  expect(`${id}: its ${files.length} real files meet its schema`, schema !== "" && files.length > 0 && !bad.length, bad.join(", "));
  for (const [, file, lost] of BROKEN.filter(([type]) => type === id)) {
    for (const path of lost) {
      const copy = read(file), key = path.split(".").at(-1) ?? "";
      const parent = at(copy, path.split(".").slice(0, -1).join("."));
      const had = Object.hasOwn(parent, key);
      delete parent[key];
      expect(`${id}: ${file} without ${path} is refused`, schema !== "" && had && validateValue(schema, copy).status === 1);
    }
    expect(`${id}: ${file} with a field nothing names is refused`, schema !== "" && validateValue(schema, { ...read(file), invented: 1 }).status === 1);
  }
}

const refused = (id: string, value: unknown): boolean => { const r = records.find((x) => x.id === id); return !!r?.schema && validateValue(schemaNameOf(r.schema), value).status === 1; };
for (const id of ["anatomy-answers", "release"]) expect(`${id}: an empty record and one with a field nothing names are refused`, refused(id, {}) && refused(id, { invented: 1 }));

console.log(failed ? `${failed} failed` : "record schemas: all pass");
process.exitCode = failed ? 1 : 0;

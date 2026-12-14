// Writes the JSON Schema of every record type defined by a module (master design section 13). For each module in
// packages/naive/src/records/modules/index.ts it exports the Effect Schema with Schema.toJsonSchemaDocument (excess
// properties are an error, as additionalProperties false says), adds $schema and $id, and writes
// packages/naive/src/records/<type>.schema.json, which outside readers, Ajv and validate.ts read as before.
//
//   node scripts/record-modules.ts            write every generated schema
//   node scripts/record-modules.ts --check    exit 1 when a committed schema differs from its module
//
// The module is canonical and the schema file is output: nobody edits a generated schema by hand. Two rewrites of form
// follow the export, and neither changes what a schema accepts. Annotations Effect wrapped in an allOf, beside a `$ref`
// or beside a check, go back on the schema they annotate, as draft 2020-12 allows. The top-level keys are put in the
// order the hand-written schemas used. So a reader that looks for a property's description or a schema's title finds it
// where it was.
import { join } from "node:path";
import { Effect, Schema } from "effect";
import { MODULES, decodeOptions, type RecordModule } from "../packages/naive/src/records/modules/index.ts";
import { VentureFs } from "../packages/naive/src/core/effect/fs.ts";
import { runMain } from "../packages/naive/src/core/effect/run.ts";

const root = new URL("..", import.meta.url).pathname;
export const RECORDS = "packages/naive/src/records";
export const DIALECT = "https://json-schema.org/draft/2020-12/schema";

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
const isObj = (x: unknown): x is { [k: string]: Json } => x !== null && typeof x === "object" && !Array.isArray(x);

const ANNOTATIONS = new Set(["title", "description", "default", "examples", "$comment"]);
const TOP = ["$schema", "$id", "title", "description", "type", "required", "additionalProperties", "properties", "dependentRequired", "allOf", "$defs"];

const onlyAnnotations = (a: Json): a is { [k: string]: Json } => isObj(a) && Object.keys(a).every((k) => ANNOTATIONS.has(k));

/**
 * The schema with the annotations Effect wrapped in an allOf put back on the schema they annotate, everywhere in it:
 * `{ allOf: [{ $ref }, { description }] }` becomes `{ $ref, description }`, and an allOf member that holds only
 * annotations the schema beside it lacks moves onto that schema. Annotations do not change what a schema accepts. Pure.
 */
export function tidy(x: Json): Json {
  if (Array.isArray(x)) return x.map(tidy);
  if (!isObj(x)) return x;
  const out: { [k: string]: Json } = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tidy(v)]));
  const all = out["allOf"];
  if (!Array.isArray(all)) return out;
  if (Object.keys(out).length === 1 && isObj(all[0]) && Object.keys(all[0]).length === 1 && typeof all[0]["$ref"] === "string" && all.slice(1).every(onlyAnnotations)) {
    return Object.assign({}, ...all) as Json;
  }
  const kept: Json[] = [];
  for (const a of all) {
    if (onlyAnnotations(a) && Object.keys(a).every((k) => !(k in out))) Object.assign(out, a);
    else kept.push(a);
  }
  if (kept.length) out["allOf"] = kept;
  else delete out["allOf"];
  return out;
}

/** The JSON Schema a module exports, as its schema file holds it. Pure. */
export function schemaOf(m: RecordModule): { [k: string]: Json } {
  const doc = Schema.toJsonSchemaDocument(m.schema, decodeOptions) as unknown as { schema: Json; definitions?: { [k: string]: Json } };
  const defs = doc.definitions ?? {};
  const body = tidy({ $schema: DIALECT, $id: m.file, ...(isObj(doc.schema) ? doc.schema : {}), ...(Object.keys(defs).length ? { $defs: defs } : {}) });
  const b = isObj(body) ? body : {};
  const keys = [...TOP.filter((k) => k in b), ...Object.keys(b).filter((k) => !TOP.includes(k))];
  return Object.fromEntries(keys.map((k) => [k, b[k]]));
}

/** The bytes of a module's schema file. Pure. */
export const render = (m: RecordModule): string => JSON.stringify(schemaOf(m), null, 2) + "\n";

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const fs = yield* VentureFs;
    const files = MODULES.map((m) => [join(RECORDS, m.file), render(m)] as const);
    if (process.argv.includes("--check")) {
      const stale: string[] = [];
      for (const [name, text] of files) {
        const committed = (yield* fs.exists(join(root, name))) ? yield* fs.readText(join(root, name)) : "";
        if (committed !== text) stale.push(name);
      }
      if (stale.length) {
        console.error(stale.map((n) => `${n} differs from its module: run node scripts/record-modules.ts`).join("\n"));
        process.exitCode = 1;
        return;
      }
      console.log(`the ${files.length} generated schemas match their modules`);
      return;
    }
    for (const [name, text] of files) yield* fs.writeText(join(root, name), text);
    console.log(`wrote ${files.length} schemas from their modules`);
  }));
}

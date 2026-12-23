// Writes one module per record type, packages/naive/src/records/types/<id>.record.ts, from the data model
// (packages/naive/src/records/data-model.json) and each type's JSON Schema (EE-483). Each module exports the
// record type's handle, which an element imports to name the record type in its inputs, outputs and object parts.
//
//   node packages/naive/importers/record-type-modules.ts            write the modules
//   node packages/naive/importers/record-type-modules.ts --check    exit 1 when a committed module differs, is missing, or has no record type
//
// This script is the only writer of those modules. The JSON Schema stays the source of a record's shape.

import { join } from "node:path";
import { Effect } from "effect";
import { readJson, VentureFs } from "../src/core/effect/fs.ts";
import { runMain } from "../src/core/effect/run.ts";
import type { DeclaredNeeds } from "../src/records/storage-needs.ts";

const root = new URL("../../..", import.meta.url).pathname;
export const MODEL = "packages/naive/src/records/data-model.json";
export const OUT = "packages/naive/src/records/types";

export interface ModelRecord { id: string; function?: string | null; data?: string | null; route?: string | null; paths?: readonly string[]; schema?: string | null; note?: string; source_role?: "of-record" | "mirrored"; needs?: Pick<DeclaredNeeds, "lookups"> }

const pascal = (s: string) => s.split(/[^a-zA-Z0-9]+/).filter(Boolean).map((w) => w[0]!.toUpperCase() + w.slice(1)).join("");

/** The record types that get a module: the data model's records that have a schema of their own. Pure. */
export function withSchema(records: readonly ModelRecord[]): readonly ModelRecord[] {
  return records.filter((r) => typeof r.schema === "string" && r.schema.endsWith(".schema.json")).sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** One record type's module text. Pure. */
export function renderModule(r: ModelRecord): string {
  const name = pascal(r.id);
  // A record type may be held to a schema it shares (a customer is held to data-master.schema.json): its module is its own, its type the schema's.
  const file = (r.schema ?? `${r.id}.schema.json`).split("/").at(-1) ?? `${r.id}.schema.json`;
  const shape = pascal(file.replace(/\.schema\.json$/, ""));
  const q = (v: string | null | undefined) => (v == null ? "null" : JSON.stringify(v));
  return [
    `// Written by packages/naive/importers/record-type-modules.ts from the data model and ${file}. Never edited by hand.`,
    `import { recordType } from "../record-type.ts";`,
    `import type { ${shape} as Record } from "./records.d.ts";`,
    "",
    ...(r.note ? [`/** ${r.note.replace(/\*\//g, "* /")} */`] : []),
    `export const ${name} = recordType<Record>()({`,
    `  id: ${q(r.id)},`,
    `  function: ${q(r.function)},`,
    `  data: ${q(r.data)},`,
    `  route: ${q(r.route)},`,
    `  paths: ${JSON.stringify((r.paths ?? []).filter((p) => !p.startsWith("packages/")))},`,
    `  schema: ${q(file)},`,
    ...(r.needs ? [`  needs: ${JSON.stringify(r.needs)},`] : []),
    ...(r.source_role ? [`  sourceRole: ${q(r.source_role)},`] : []),
    `});`,
    `export type ${name} = Record;`,
    "",
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const fs = yield* VentureFs;
    const model = (yield* readJson(join(root, MODEL))) as { records: ModelRecord[] };
    const records = withSchema(model.records);
    const files = records.map((r): readonly [string, string] => [`${OUT}/${r.id}.record.ts`, renderModule(r)]);
    if (process.argv.includes("--check")) {
      let stale = 0;
      for (const [name, text] of files) {
        const committed = (yield* fs.exists(join(root, name))) ? yield* fs.readText(join(root, name)) : "";
        if (committed !== text) { console.error(`${name} is stale: run node packages/naive/importers/record-type-modules.ts`); stale++; }
      }
      const names = new Set(files.map(([name]) => name));
      for (const f of yield* fs.list(join(root, OUT))) {
        if (f.endsWith(".record.ts") && !names.has(`${OUT}/${f}`)) { console.error(`${OUT}/${f} has no record type in the data model: delete it`); stale++; }
      }
      if (stale) { process.exitCode = 1; return; }
      console.log(`${files.length} record type modules match the data model`);
      return;
    }
    for (const [name, text] of files) yield* fs.writeText(join(root, name), text);
    console.log(`wrote ${files.length} record type modules to ${OUT}`);
  }));
}

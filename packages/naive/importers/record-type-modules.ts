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

const root = new URL("../../..", import.meta.url).pathname;
export const MODEL = "packages/naive/src/records/data-model.json";
export const OUT = "packages/naive/src/records/types";

export interface ModelRecord { id: string; function?: string | null; data?: string | null; route?: string | null; paths?: readonly string[]; schema?: string | null; note?: string }

/** The record types that get a module: the data model's records that have a schema of their own. Pure. */
export function withSchema(_records: readonly ModelRecord[]): readonly ModelRecord[] {
  throw new Error("not built");
}

/** One record type's module text. Pure. */
export function renderModule(_r: ModelRecord): string {
  throw new Error("not built");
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

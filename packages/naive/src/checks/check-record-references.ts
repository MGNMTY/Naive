// Checks that a reference from one record to another names a record the business holds, for every reference
// the data model leaves to it with `checked_by`. The importer (packages/naive/importers/record-catalog.ts) writes that on
// the references of each function's catalog; a record type with a schema of its own says it by hand.
//
//   node packages/naive/src/checks/check-record-references.ts <workspace or venture dir>
//
// Left to nobody, and so `checked_by: null`: a reference to a type kept outside the business (a NAICS code), or to one
// whose records carry no id. A role is read from the role library and the business's own roles. Findings exit 1; a record that cannot be read exits 2.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { globRegExp, readDataModel, readSchema, schemaNameOf, venturePaths } from "../records/index.ts";
import { danglingReferences, followed, hasIds, LIBRARY_TYPES, type Kept, type RefType } from "../records/record-references.ts";
import { knownRoles } from "../roles/roles.ts";
import { venturesUnder } from "./check-problems.ts";

/** The files of one business that a path pattern of the data model names, by their path inside it. */
const matching = Effect.fnUntraced(function* (dir: string, pattern: string) {
  const fs = yield* VentureFs;
  let found = [""];
  for (const part of pattern.split("/")) {
    const next: string[] = [];
    for (const at of found) {
      const names = part.includes("*") ? (yield* fs.list(ventureFile(dir, at))).filter((n) => globRegExp(part).test(n)) : [part];
      next.push(...names.map((n) => (at ? `${at}/${n}` : n)));
    }
    found = next;
  }
  const files: string[] = [];
  for (const f of found) if (yield* fs.exists(ventureFile(dir, f))) files.push(f);
  return files;
});

/** Every kept record of the given types in one business. */
export const keptIn = Effect.fn("keptIn")(function* (dir: string, types: readonly RefType[]) {
  const kept = new Map<string, Kept[]>();
  for (const type of types) {
    const records: Kept[] = [];
    for (const pattern of venturePaths(type)) for (const path of yield* matching(dir, pattern)) records.push({ path, value: yield* readJson(ventureFile(dir, path)) });
    kept.set(type.id, records);
  }
  return kept;
});

/** The record types this check reads: each type with references left to it, and each type one of them names whose ids it can read. */
export const typesRead = (all: readonly (RefType & { readonly schema?: string | null | undefined })[]) => {
  const from = all.filter((t) => followed(t).length > 0);
  const named = new Set(from.flatMap((t) => followed(t).map((r) => r.to)));
  const resolvable = new Set(all.filter((t) => named.has(t.id) && t.schema && hasIds(t, readSchema(schemaNameOf(t.schema)))).map((t) => t.id));
  for (const id of LIBRARY_TYPES) if (named.has(id)) resolvable.add(id);
  return { types: all.filter((t) => from.includes(t) || resolvable.has(t.id)), resolvable };
};

const check = Effect.fnUntraced(function* (root: string) {
  const { types, resolvable } = typesRead(readDataModel().records);
  const ventures = yield* venturesUnder(root);
  let found = 0;
  for (const dir of ventures) {
    for (const d of danglingReferences(types, resolvable, yield* keptIn(dir, types), new Map([["role", knownRoles(dir)]]))) {
      found++;
      yield* out(`FAIL  ${join(dir, d.path)}: ${d.at} names ${d.names}, and the business holds no ${d.to} by that id`);
    }
  }
  if (found > 0) return yield* new Refused({ rule: "record-references", message: `${found} references name a record the business does not hold` });
  yield* out(`pass  ${ventures.length} businesses: every reference of ${types.filter((t) => followed(t).length > 0).length} record types names a record the business holds`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2];
  await runMain(dir ? check(dir) : new CannotRun({ message: "usage: node packages/naive/src/checks/check-record-references.ts <workspace or venture dir>" }));
}

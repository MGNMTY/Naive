// Checks that a record that names another record names one the business holds.
//
//   node packages/naive/src/checks/check-record-references.ts <workspace or venture dir>
//
// Which fields it follows comes from packages/naive/src/records/data-model.json: every reference (`refs`) whose
// `checked_by` is this file. A record type asks for it in its catalog (`refs[].checked_by` in record-types.json), so
// a new type needs no code here. A field is written as a path: `amends`, `opening.through`, `co_holders[].party`. A
// list of ids is followed one by one, and a field a record leaves out is not a fault.
//
// A record is known by the id in its file, and by its file name. A record of a child business does not count for its
// parent, nor the other way round. Findings exit 1; a folder that does not exist exits 2.
import { basename, dirname, join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { isVentureDirEffect } from "../core/venture-paths-effect.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { globRegExp, readDataModel, venturePaths } from "../records/index.ts";

export const CHECK = "packages/naive/src/checks/check-record-references.ts";

type Ref = { readonly field: string, readonly to: string, readonly checked_by?: string | null };
export type ReferenceModel = { readonly records: readonly { readonly id: string, readonly paths?: string[], readonly refs?: readonly Ref[] }[] };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The ids a record holds at a field's path. A `[]` in the path, or a list at its end, gives each item's. */
export const idsAt = (value: unknown, path: string): string[] => {
  let at: unknown[] = [value];
  for (const part of path.split(".")) at = at.flatMap((v) => isObject(v) ? [v[part.replace(/\[\]$/, "")]] : []).flat();
  return at.filter((v): v is string => typeof v === "string" && v !== "");
};

/** The files of one record type in one business, each with what it holds. */
const recordsOf = Effect.fnUntraced(function* (venture: string, paths: readonly string[]) {
  const fs = yield* VentureFs;
  const out: { readonly file: string, readonly value: unknown }[] = [];
  for (const path of paths) {
    const folder = ventureFile(venture, dirname(path)), named = globRegExp(basename(path));
    for (const e of yield* fs.listEntries(folder)) if (!e.isDirectory && named.test(e.name)) {
      // A file that is not JSON is check-records' finding, not a missing reference.
      const value = yield* readJson(join(folder, e.name)).pipe(Effect.orElseSucceed((): unknown => null));
      out.push({ file: `${dirname(path)}/${e.name}`, value });
    }
  }
  return out;
});

/** Every reference of one business that names a record it does not hold, and how many were followed. */
export const referencesIn = Effect.fn("referencesIn")(function* (venture: string, model: ReferenceModel) {
  const missing: string[] = [];
  const held = new Map<string, ReadonlySet<string>>();
  let followed = 0;
  for (const type of model.records) {
    const refs = (type.refs ?? []).filter((r) => r.checked_by === CHECK);
    if (!refs.length) continue;
    const records = yield* recordsOf(venture, venturePaths(type));
    for (const { field, to } of records.length ? refs : []) {
      if (!held.has(to)) {
        const targets = yield* recordsOf(venture, venturePaths(model.records.find((r) => r.id === to)));
        held.set(to, new Set(targets.flatMap((t) => [basename(t.file).replace(/\..*$/, ""), ...idsAt(t.value, "id")])));
      }
      for (const { file, value } of records) for (const id of idsAt(value, field)) {
        followed++;
        if (!held.get(to)?.has(id)) missing.push(`${file}: ${field} names ${id}, which is no ${to} of this business`);
      }
    }
  }
  return { missing, followed };
});

/** Every business under a folder. */
const venturesUnder = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<string[], CannotRun, "kernel/Files"> {
  const fs = yield* VentureFs;
  const entries = yield* fs.listEntries(dir).pipe(Effect.mapError((e) => new CannotRun({ message: String(e), cause: e })));
  const below = yield* Effect.forEach(entries.filter((e) => e.isDirectory && ![".git", "node_modules"].includes(e.name)), (e) => venturesUnder(join(dir, e.name)));
  return [...((yield* isVentureDirEffect(dir)) ? [dir] : []), ...below.flat()];
});

export const checkReferences = Effect.fn("checkReferences")(function* (dir: string, model: ReferenceModel) {
  const fs = yield* VentureFs;
  if (!(yield* fs.exists(dir))) return yield* new CannotRun({ message: `no such folder: ${dir}` });
  const ventures = yield* venturesUnder(dir);
  const found = yield* Effect.forEach(ventures, (v) => Effect.map(referencesIn(v, model), (r) => ({ v, ...r })));
  return { ventures: ventures.length, followed: found.reduce((n, f) => n + f.followed, 0), missing: found.flatMap((f) => f.missing.map((m) => `${basename(f.v)}/${m}`)) };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.map(checkReferences(process.argv[2] ?? ".", readDataModel() as ReferenceModel), ({ ventures, followed, missing }) => {
    for (const m of missing) console.error(`FAIL  ${m}`);
    if (missing.length) process.exitCode = 1;
    else console.log(`${ventures} businesses: each of the ${followed} references followed names a record the business holds.`);
  }));
}

// A business's records on Postgres, shown as the files a hand-written rule reads (engine/program/code.ts).
// A rule names files, such as `finance/accounts/main.json`. Here the newest version of every record this person may read
// stands at the path its type keeps it at, in memory. Nothing a rule does there reaches the database.
// A rule that looks where this person may not would find nothing and answer as if nothing were there, so `hidden` says so.

import { dirname, relative } from "node:path/posix";
import { Effect, Layer } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { type FilesShape, memoryFs, VentureFs } from "../../core/effect/fs.ts";
import { globRegExp, readDataModel } from "../../records/index.ts";
import { pathAt, placesOf } from "../records-folder.ts";
import { Records, type Session, type Value } from "./records.ts";

/** Where a business stands in that memory. No such folder is on any disk, so its layout is the plain one. */
export const folderOf = (business: string): string => `/naive-records/${business}`;

const kept = new Map<string, readonly string[]>();
/** Where each record type with one JSON file for each record keeps them. */
const types = (): ReadonlyMap<string, readonly string[]> => {
  if (!kept.size) for (const r of readDataModel().records) { const at = placesOf(r).filter((p) => p.endsWith(".json")); if (at.length) kept.set(r.id, at); }
  return kept;
};

export type AsFiles = {
  readonly dir: string;
  readonly layer: Layer.Layer<"kernel/Files">;
  /** The record types a rule looked for since the last call and this person may not read. */
  readonly hidden: () => readonly string[];
};

/** The records one person may read, as files. */
export const asFiles = Effect.fn("records.asFiles")(function* (who: Session) {
  const sql = yield* SqlClient.SqlClient, records = yield* Records, dir = folderOf(who.business), all = types();
  const [rows, closed] = yield* records.as(who, Effect.all([
    sql<{ type: string; id: string; value: Value }>`select distinct on (type, id) type, id, value from version order by type, id, n desc`,
    sql<{ type: string }>`select t as type from jsonb_array_elements_text(${JSON.stringify([...all.keys()])}::text::jsonb) t where not i_can('read', t)`,
  ]));
  const fs = memoryFs(Object.fromEntries(rows.flatMap(({ type, id, value }) => {
    const path = (all.get(type) ?? []).map((p) => pathAt(p, id)).find((p) => p !== null);
    return path ? [[`${dir}/${path}`, JSON.stringify(value)] as const] : [];
  })));
  const shut = closed.flatMap(({ type }) => all.get(type)!.map((p) => ({ type, file: globRegExp(p), folder: globRegExp(dirname(p)) })));
  const met = new Set<string>();
  const looks = <A extends readonly unknown[], B>(f: (_path: string, ..._rest: A) => B) => (path: string, ...rest: A): B => {
    const at = relative(dir, path);
    for (const s of shut) if (s.file.test(at) || s.folder.test(at)) met.add(s.type);
    return f(path, ...rest);
  };
  const watched: FilesShape = { ...fs, exists: looks(fs.exists), readText: looks(fs.readText), readBytes: looks(fs.readBytes), stat: looks(fs.stat), list: looks(fs.list), listEntries: looks(fs.listEntries), listTree: looks(fs.listTree), isDirectory: looks(fs.isDirectory) };
  return { dir, layer: Layer.succeed(VentureFs, watched), hidden: () => { const out = [...met].toSorted(); met.clear(); return out; } } satisfies AsFiles;
});

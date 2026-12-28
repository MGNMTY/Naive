// The records of one type, read by the place they are kept (`support/cases`) through the one reader of a business's
// records (../../store/records-folder.ts). The runner reads a run's facts through it, `due` the subjects a program runs
// for, and an import its record type, so all three see the same records under the same ids. A record that is there and
// cannot be read fails with its name and is never left out.

import { Effect, Option } from "effect";
import { CannotRun, type NaiveError, SchemaInvalid } from "../../core/effect/errors.ts";
import { readJson } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { readDataModel } from "../../records/index.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { resolve as resolveRoute, routes } from "../../records/routes/routes.ts";
import { folderRecords } from "../../store/records-folder.ts";
import { type KeptType, type RecordAt, type RecordsError, versionOf } from "../../store/records.ts";
import { isVentureView, type VentureFields, viewOf } from "../venture-views.ts";
import type { Handle } from "./import.ts";
import type { Rec } from "./program.ts";
import { isLive } from "./subject.ts";

/** A record's id, as its file is named. */
export const idOfFile = (path: string): string => path.replace(/^.*\//, "").replace(/\.json$/, "");

const known = new Map<string, KeptType>();
/** The record type a place holds and where its records are kept. The route table and the data model ship with the package and take tens of milliseconds to read, so a process asks once for each place. */
const keptAt = (place: string): KeptType => {
  const had = known.get(place);
  if (had) return had;
  const id = (() => { try { return resolveRoute(place).r?.record; } catch { return undefined; } })();
  const at = { id: id ?? place, paths: readDataModel().records.find((r) => r.id === id)?.paths ?? [] };
  known.set(place, at);
  return at;
};

/** The record type a place holds, as code that imports one names it. */
export const handleAt = (place: string): Handle => {
  const { id, paths } = keptAt(place), own = readDataModel().records.find((r) => r.id === id);
  return { id, paths, function: own?.function ?? null } as unknown as Handle;
};

/** The record type a place holds. */
export const typeAt = (place: string): string => keptAt(place).id;

/** The files a type's records are kept in, from the route table. The table ships with the code and takes 100 ms to build, so each type is looked up once a process. */
const filesByType = new Map<string, readonly string[]>();
export const filesOf = (type: string): readonly string[] => {
  const known = filesByType.get(type);
  if (known) return known;
  const files = (() => { try { return resolveRoute(type).r?.files ?? []; } catch { return []; } })();
  filesByType.set(type, files);
  return files;
};

/**
 * The id of the one record a type keeps in a single file (strategy/swot, its file's name), or null for a type kept one
 * file per record. The door writes the first at the place itself and the second at the place and the id (`patternOf`). A
 * view of venture.json (strategy/core) is one record with no file, so its id is its record type's (./records.ts).
 */
export const onlyIdOf = (type: string): string | null => {
  if (isVentureView(typeAt(type))) return typeAt(type);
  const files = filesOf(type);
  return files.length > 0 && files.every((f) => !f.includes("/*")) ? idOfFile(files[0]!) : null;
};

/** The record a business file holds, by its type and id (`competitors/acme.json`), or null for a file that is no record's. Pure. */
export const recordInFile = (file: string): { readonly type: string; readonly id: string } | null => {
  for (const r of routes()) {
    if (r.kind !== "record" || "view_of" in r) continue;
    for (const f of r.files ?? []) {
      const [before = "", after] = f.split("*");
      if (after === undefined) { if (f === file) return { type: r.record, id: idOfFile(f) }; continue; }
      const id = file.startsWith(before) && file.endsWith(after) ? file.slice(before.length, file.length - after.length) : "";
      if (id && !id.includes("/")) return { type: r.record, id };
    }
  }
  return null;
};

/** The route of one record of a type: the type's own when it is a single record (`strategy/problem`), and one of its items when it keeps many. */
export const routeOf = (type: string, id: string): string => (onlyIdOf(type) === null ? `${type}/${id}` : type);

/** A record as a program reads it, with the version a run names in `basedOn`. */
export type ReadRecord = Rec & { readonly version: string };
const live = (r: RecordAt): readonly ReadRecord[] => (r._tag === "Live" ? [{ id: r.id, value: r.value, version: r.version }] : []);
const told = (type: KeptType) => (e: RecordsError): NaiveError =>
  e._tag === "RecordUnreadable" ? new SchemaInvalid({ schema: type.id, errors: [e.message] }) : new CannotRun({ message: e.message, cause: e.cause });

/**
 * The one record of a type that is a view of venture.json (../venture-views.ts): its own fields, under the type's id as
 * the record's id, because no file names it. A business that has said none of them has no such record.
 */
const viewIn = Effect.fnUntraced(function* (dir: string, view: string): Effect.fn.Return<readonly ReadRecord[], NaiveError, "kernel/Files"> {
  const venture = yield* readJson(ventureFile(dir, "venture.json")).pipe(Effect.catchTag("NotFound", () => Effect.succeed({})));
  const value = viewOf(view, venture as VentureFields);
  return Object.keys(value).length ? [{ id: view, value, version: versionOf(value) }] : [];
});

/** Every record of a type in the business at `dir`, sorted by id. */
export const recordsOf = Effect.fnUntraced(function* (dir: string, type: KeptType): Effect.fn.Return<readonly ReadRecord[], NaiveError, "kernel/Files"> {
  if (isVentureView(type.id)) return yield* viewIn(dir, type.id);
  return (yield* (yield* folderRecords(dir)).list(type).pipe(Effect.mapError(told(type)))).flatMap(live);
});

/** Every record kept at a place, sorted by id. */
export const readType = (dir: string, place: string) => recordsOf(dir, keptAt(place));

/** Whether the record a run is for still gets runs, or null when no record has the id. It reads that record alone. */
export const subjectAt = Effect.fnUntraced(function* (type: Pick<RecordHandle, "id">, place: string, dir: string, id: string): Effect.fn.Return<{ readonly live: boolean } | null, NaiveError, "kernel/Files"> {
  const kept = keptAt(place), got = yield* (yield* folderRecords(dir)).get(kept, id).pipe(Effect.mapError(told(kept)));
  const [record] = Option.isSome(got) ? live(got.value) : [];
  return record ? { live: isLive(type, record) } : null;
});

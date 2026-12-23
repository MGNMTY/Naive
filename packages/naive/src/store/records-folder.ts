// The records of a business kept as files in its folder, read through the `Records` service (records.ts).
//
// Where a record type's files sit comes from the type's own paths in the data model. A record's id is what the
// wildcards of its path stand for, which is the id its route has at the door (`decisions/*.decision.json` holds
// `venture.team` in `venture.team.decision.json`). Paths are the data model's; `venturePaths` turns one into the
// place the business's layout keeps it. `find` reads every record of the type and filters, which the volume of a folder
// allows, and refuses a field no lookup declares as a host does, so a program that works here works there.
import { Effect, Layer, Option } from "effect";
import type { IoError } from "../core/effect/errors.ts";
import { VentureFs, type VentureFsShape } from "../core/effect/fs.ts";
import { BUSINESS, layoutOf, logical, physical, RECORDS } from "../core/venture-paths.ts";
import { venturePaths } from "../records/index.ts";
import { dateOf, fillPage, inOrder, lookupOf, pageSize, textOf } from "./lookup.ts";
import { isRecordValue, type KeptType, LookupUndeclared, type RecordAt, Records, type RecordsShape, RecordsUnavailable, RecordUnreadable, versionOf } from "./records.ts";

/** Where a type's records are kept inside one business's folder: its path patterns without the folder part. Pure. */
export const placesOf = (type: KeptType): readonly string[] => venturePaths({ paths: [...type.paths] });

const WILD = /\*\*\/|\*/g;
const escaped = (text: string): string => text.replace(/[.+^${}()|[\]\\]/g, "\\$&");
/** A name that starts with `_` is the folder's own (`_summary.json`, its own record type), never a record in it. */
const matcher = (place: string): RegExp =>
  new RegExp(`^${escaped(place).replace(WILD, (m) => (m === "**/" ? "((?:[^/]+/)*)" : "((?!_)[^/]+)"))}$`);

/** The id of the record a pattern's file holds: what the wildcards stand for, or the file's name when it has none. Pure. */
export const idAt = (place: string, path: string): string | null => {
  const m = matcher(place).exec(path);
  if (m === null) return null;
  if (m.length === 1) return path.slice(path.lastIndexOf("/") + 1).replace(/\.json$/, "");
  return m.slice(1).map((part) => part.replace(/\/$/, "")).filter((part) => part !== "").join("/");
};

/** The path a record of this id has at a place, or null when the place can hold no such id. Pure. */
export const pathAt = (place: string, id: string): string | null => {
  const parts = id.split("/");
  if (parts.some((p) => p === "" || p === "." || p === ".." || p.includes("\0"))) return null;
  const wilds: readonly string[] = place.match(WILD) ?? [];
  const deep = wilds.indexOf("**/");
  const names = wilds.length - (deep < 0 ? 0 : 1);
  if (wilds.length > 0 && (deep < 0 ? parts.length !== names : parts.length < names)) return null;
  const path = place.replace(WILD, (m) => (m === "**/" ? parts.splice(0, parts.length - names).map((p) => `${p}/`).join("") : (parts.shift() ?? "")));
  return idAt(place, path) === id ? path : null;
};

/** One file a type's record is in: its id, and the path it has in the data model. */
interface Found { readonly id: string; readonly path: string }

/** Where the walk for a place starts, as a path in the data model: the folders before its first wildcard. Pure. */
const rootOf = (place: string): string => {
  const star = place.indexOf("*");
  return place.slice(0, Math.max(0, place.lastIndexOf("/", star)));
};
const isPrivate = (name: string): boolean => name.startsWith(".") || name === "node_modules";

/** Every file under a folder of the business, as data model paths. It enters no nested business and no private folder. */
const walk = Effect.fnUntraced(function* (fs: VentureFsShape, dir: string, start: string, depth: number): Effect.fn.Return<string[], IoError> {
  const out: string[] = [];
  const open: { readonly at: string; readonly depth: number }[] = [{ at: start, depth }];
  for (let next = open.pop(); next !== undefined; next = open.pop()) {
    const folder = next.at === "" ? dir : `${dir}/${next.at}`;
    if (!(yield* fs.exists(folder))) continue;
    if (next.at !== start && ((yield* fs.exists(`${folder}/venture.json`)) || (yield* fs.exists(`${folder}/${BUSINESS}`)))) continue;
    for (const e of yield* fs.listEntries(folder)) {
      const at = next.at === "" ? e.name : `${next.at}/${e.name}`;
      if (!e.isDirectory) out.push(logical(dir, at));
      else if (next.depth > 1 && !isPrivate(e.name)) open.push({ at, depth: next.depth - 1 });
    }
  }
  return out;
});

/** Every file that holds a record at one place. */
const filesAt = Effect.fnUntraced(function* (fs: VentureFsShape, dir: string, place: string): Effect.fn.Return<Found[], IoError> {
  if (!place.includes("*")) {
    const id = idAt(place, place);
    return id !== null && (yield* fs.exists(`${dir}/${physical(dir, place)}`)) ? [{ id, path: place }] : [];
  }
  const root = rootOf(place);
  const depth = place.includes("**") ? Number.POSITIVE_INFINITY : place.split("/").length - (root === "" ? 0 : root.split("/").length);
  const starts = root !== "" ? [physical(dir, root)] : layoutOf(dir) === "hidden" ? ["", RECORDS] : [""];
  const paths = (yield* Effect.forEach(starts, (start) => walk(fs, dir, start, depth))).flat();
  return paths.flatMap((path) => { const id = idAt(place, path); return id === null ? [] : [{ id, path }]; });
});

/** The files that hold one record: each place its id can be at and is. */
const filesOf = Effect.fnUntraced(function* (fs: VentureFsShape, dir: string, places: readonly string[], id: string) {
  const out: Found[] = [];
  for (const place of places) {
    const path = pathAt(place, id);
    if (path !== null && (yield* fs.exists(`${dir}/${physical(dir, path)}`))) out.push({ id, path });
  }
  return out;
});

/** The reader of the business at `dir`. */
export const folderRecords = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<RecordsShape, never, "kernel/Files"> {
  const fs = yield* VentureFs;

  /** The places of a type, or a failure when it is kept in a way that is not one JSON file for each record. */
  const places = (type: KeptType): Effect.Effect<readonly string[], RecordUnreadable> => {
    const all = placesOf(type);
    const other = all.find((p) => !p.endsWith(".json"));
    return other === undefined ? Effect.succeed(all)
      : Effect.fail(new RecordUnreadable({ record_type: type.id, id: null, why: `it is kept at ${other}, which is not one JSON file for each record` }));
  };
  const unavailable = (type: KeptType) => (cause: IoError) =>
    new RecordsUnavailable({ record_type: type.id, message: `the records of ${type.id} could not be reached: ${cause.message}`, cause });

  /** Reads one record from the files found for its id. None when the file went away after it was found. */
  const take = Effect.fnUntraced(function* (type: KeptType, id: string, found: readonly Found[]): Effect.fn.Return<Option.Option<RecordAt>, RecordUnreadable | RecordsUnavailable> {
    const [first, second] = found;
    if (first === undefined) return Option.none();
    if (second !== undefined) return yield* new RecordUnreadable({ record_type: type.id, id, why: `it is kept in two files, ${found.map((f) => f.path).toSorted().join(" and ")}` });
    const text = yield* fs.readText(`${dir}/${physical(dir, first.path)}`).pipe(
      Effect.map(Option.some), Effect.catchTag("NotFound", () => Effect.succeed(Option.none<string>())), Effect.mapError(unavailable(type)));
    if (Option.isNone(text)) return Option.none();
    const value = yield* Effect.try({ try: (): unknown => JSON.parse(text.value), catch: () => new RecordUnreadable({ record_type: type.id, id, why: `${first.path} is not JSON` }) });
    if (!isRecordValue(value)) return yield* new RecordUnreadable({ record_type: type.id, id, why: `${first.path} holds JSON that is not an object` });
    return Option.some({ _tag: "Live", id, value, version: versionOf(value), line: null });
  });

  const list: RecordsShape["list"] = Effect.fnUntraced(function* (type) {
    const found = (yield* Effect.forEach(yield* places(type), (place) => filesAt(fs, dir, place)).pipe(Effect.mapError(unavailable(type)))).flat();
    const byId = new Map<string, Found[]>();
    for (const f of found) byId.set(f.id, [...(byId.get(f.id) ?? []), f]);
    const read = yield* Effect.forEach([...byId].toSorted(([a], [b]) => (a < b ? -1 : 1)), ([id, files]) => take(type, id, files));
    return read.flatMap((r) => (Option.isSome(r) ? [r.value] : []));
  });

  return {
    get: Effect.fnUntraced(function* (type, id) {
      return yield* take(type, id, yield* filesOf(fs, dir, yield* places(type), id));
    }),
    list,
    find: Effect.fnUntraced(function* (type, where, page = {}) {
      const lookup = lookupOf(type, where);
      if (lookup instanceof LookupUndeclared) return yield* lookup;
      const asked = textOf(type.id, lookup, where), size = pageSize(page), { after } = page;
      const found = (yield* list(type)).flatMap((r) => (r._tag === "Live" && textOf(type.id, lookup, r.value) === asked ? [{ at: dateOf(lookup, r.value), id: r.id, record: r }] : []))
        .toSorted(inOrder).filter((r) => after === undefined || inOrder(after, r) < 0).slice(0, size + 1);
      const byId = new Map(found.map((f) => [f.id, f.record]));
      return yield* fillPage(found, size, (id) => Effect.succeed(byId.get(id) ?? null));
    }),
  };
});

/** `Records` for one entry point, over the files of the business at `dir`. */
export const FolderRecords = (dir: string): Layer.Layer<"naive/Records", never, "kernel/Files"> => Layer.effect(Records, folderRecords(dir));

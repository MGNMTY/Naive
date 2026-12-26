// Checks that a record a business names is there.
//
//   node packages/naive/src/checks/check-references.ts [<workspace or venture dir>]
//
// The data model says which fields of a record type hold another record's id (`refs`), and which check reads each one
// (`checked_by`). This check reads every reference that names it there, so a record type joins by saying so in its
// catalog entry and no code is written for it. In each business at or under the folder, each id such a field holds has
// to be a record of the type the reference is to: a record's own `id`, a person listed in people/people.json, or a
// role in Naive's role library.
//
// It reads files through VentureFs (EE-125). Findings exit 1; a folder that does not exist exits 2.
import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { isVentureDirEffect } from "../core/venture-paths-effect.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { readDataModel } from "../records/index.ts";

const root = new URL("../../../..", import.meta.url).pathname;
const SELF = "packages/naive/src/checks/check-references.ts", ROLES = "packages/naive/src/roles";
const isObject = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The ids a field such as `offer`, `parts[].lease` or `suppliers[]` holds. */
export const idsAt = (value: unknown, field: string): readonly string[] =>
  field.replaceAll("[]", "").split(".").reduce<readonly unknown[]>((at, key) => at.flatMap((v) => isObject(v) ? v[key] : []), [value].flat())
    .flat().filter((v): v is string => typeof v === "string");

/** Each record type's folder and file ending inside a business, for a type kept one record to a file. */
const homes = new Map(readDataModel().records.flatMap((r) => {
  const at = /^instance\/\*\*\/(.+)\/\*(\.[a-z.-]+)$/.exec(r.paths?.[0] ?? "");
  return at ? [[r.id, { folder: at[1]!, ending: at[2]! }] as const] : [];
}));
/** The references this check reads, by the record type that holds them. */
export const READ = new Map(readDataModel().records.flatMap((r) => {
  const mine = (r.refs ?? []).filter((x) => x.checked_by === SELF);
  return mine.length ? [[r.id, mine] as const] : [];
}));

/** Every record of a type in one business, with the file it is in. A file that is not JSON is another check's to report. */
const recordsOf = Effect.fnUntraced(function* (v: string, type: string) {
  const fs = yield* VentureFs, home = homes.get(type);
  if (!home) return [];
  const folder = ventureFile(v, home.folder);
  if (!(yield* fs.exists(folder))) return [];
  const names = (yield* fs.list(folder)).filter((f) => f.endsWith(home.ending));
  return yield* Effect.forEach(names, (name) => readJson(join(folder, name)).pipe(Effect.orElseSucceed((): unknown => null), Effect.map((value) => ({ file: `${home.folder}/${name}`, value }))));
});

/** Every id a record of this type can be named by in one business. */
const idsOf = Effect.fnUntraced(function* (v: string, type: string) {
  const fs = yield* VentureFs;
  if (type === "role") return new Set(yield* fs.list(join(root, ROLES)));
  if (type === "people") {
    const file = ventureFile(v, "people/people.json");
    return new Set((yield* fs.exists(file)) ? idsAt(yield* readJson(file).pipe(Effect.orElseSucceed((): unknown => null)), "people[].id") : []);
  }
  return new Set((yield* recordsOf(v, type)).flatMap((r) => idsAt(r.value, "id")));
});

/** The references of one business that name a record it does not hold. */
export const lostIn = Effect.fnUntraced(function* (v: string) {
  const known = new Map<string, ReadonlySet<string>>(), errors: string[] = [];
  let read = 0;
  for (const [type, refs] of READ) for (const r of yield* recordsOf(v, type)) for (const ref of refs) for (const id of idsAt(r.value, ref.field)) {
    const there = known.get(ref.to) ?? (yield* idsOf(v, ref.to));
    known.set(ref.to, there);
    read++;
    if (!there.has(id)) errors.push(`${r.file}: ${ref.field} names the ${ref.to} ${id}, and there is no such record`);
  }
  return { errors, read };
});

/** Every business at or under a folder, skipping node_modules and dot folders. */
const businesses = Effect.fnUntraced(function* (d: string): Effect.fn.Return<string[], never, "kernel/Files"> {
  const fs = yield* VentureFs, out: string[] = (yield* isVentureDirEffect(d)) ? [d] : [];
  for (const name of yield* fs.list(d).pipe(Effect.orElseSucceed((): string[] => [])))
    if (name !== "node_modules" && !name.startsWith(".") && (yield* fs.isDirectory(join(d, name)))) out.push(...(yield* businesses(join(d, name))));
  return out;
});

export const checkReferences = Effect.fn("checkReferences")(function* (dir: string | undefined) {
  const fs = yield* VentureFs, errors: string[] = [];
  let read = 0;
  if (dir && !(yield* fs.exists(dir))) return yield* new CannotRun({ message: `no such folder: ${dir}` });
  for (const v of dir ? yield* businesses(dir) : []) { const one = yield* lostIn(v); errors.push(...one.errors); read += one.read; }
  return { errors, read, fields: [...READ.values()].flat().length };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.map(checkReferences(process.argv[2]), ({ errors, read, fields }) => {
    if (errors.length) { for (const e of errors) console.error(`FAIL  ${e}`); process.exitCode = 1; return; }
    console.log(`${read} references read in ${fields} fields: every record they name is there`);
  }));
}

// References between records, as the data model declares them (`refs`): which record ids a field of one record names,
// which ids a business holds of each type, and which references name a record it does not hold. Pure: the check
// (packages/naive/src/checks/check-record-references.ts) reads the files.

import { venturePaths } from "./index.ts";

export type Ref = { readonly field: string; readonly to: string; readonly checked_by?: string | null | undefined };
/** What this module needs of a data-model entry. */
export type RefType = { readonly id: string; readonly level?: string | undefined; readonly form?: string | undefined; readonly paths?: string[] | undefined; readonly catalog?: string | undefined; readonly refs?: readonly Ref[] | undefined };
/** One record as it is kept: its path inside the business and what it holds. */
export type Kept = { readonly path: string; readonly value: unknown };
export type Dangling = { readonly path: string; readonly type: string; readonly at: string; readonly to: string; readonly names: string };

/** The check that resolves every reference below, as the data model's `checked_by` names it. */
export const REFERENCE_CHECK = "packages/naive/src/checks/check-record-references.ts";

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** The values a field path holds, each with where it sits: `lines[].product`, `cases[]`, `head.person`. A list met without `[]` is read item by item. */
export const valuesAt = (value: unknown, field: string): { readonly at: string; readonly value: unknown }[] => {
  let found = [{ at: "", value }];
  for (const key of field.split(".").map((k) => k.replace(/\[\]$/, ""))) {
    found = found.flatMap((f) => {
      if (!isObject(f.value) || f.value[key] === undefined || f.value[key] === null) return [];
      const at = f.at ? `${f.at}.${key}` : key, held = f.value[key];
      return Array.isArray(held) ? held.map((v, i) => ({ at: `${at}[${i}]`, value: v as unknown })) : [{ at, value: held }];
    });
  }
  return found;
};

/** The ids the kept records of one type answer to: each record's own id, or, for a type kept whole in one file, the id of each item in its lists. */
export const idsOf = (type: RefType, kept: readonly Kept[]): ReadonlySet<string> => {
  const oneFile = venturePaths(type).every((p) => !p.includes("*"));
  return new Set(kept.flatMap(({ value }) => {
    if (!isObject(value)) return [];
    const holders = oneFile ? Object.values(value).filter(Array.isArray).flat() : [value];
    return holders.flatMap((h) => (isObject(h) && typeof h.id === "string" ? [h.id] : []));
  }));
};

const holdsId = (schema: unknown): boolean => isObject(schema) && isObject(schema.properties) && "id" in schema.properties;

/** Whether the ids of a type can be read inside a business: it is kept there as JSON, and its records, or the items of the one file that holds them, carry an id. */
export const hasIds = (type: RefType, schema: unknown): boolean => {
  const paths = venturePaths(type);
  if (type.level !== "venture" || paths.length === 0 || (type.form !== undefined && type.form !== "json")) return false;
  if (paths.some((p) => p.includes("*"))) return holdsId(schema);
  return isObject(schema) && isObject(schema.properties) && Object.values(schema.properties).some((p) => isObject(p) && holdsId(p.items));
};

/** The types a business's records name that are kept in a library beside it, so the check is given their ids: a role comes from the role library and the business's own roles over it. */
export const LIBRARY_TYPES: ReadonlySet<string> = new Set(["role"]);

/** The references of a type that the data model leaves to this check. */
export const followed = (type: RefType): readonly Ref[] => (type.refs ?? []).filter((r) => r.checked_by === REFERENCE_CHECK);

/** Every reference that names a record the business does not hold, for the types whose references this check resolves. */
export const danglingReferences = (types: readonly RefType[], resolvable: ReadonlySet<string>, kept: ReadonlyMap<string, readonly Kept[]>, library: ReadonlyMap<string, ReadonlySet<string>> = new Map()): Dangling[] => {
  const byId = new Map(types.map((t) => [t.id, t]));
  const ids = new Map<string, ReadonlySet<string>>(library);
  const idsFor = (to: string): ReadonlySet<string> => {
    const known = ids.get(to);
    if (known) return known;
    const type = byId.get(to), read = type ? idsOf(type, kept.get(to) ?? []) : new Set<string>();
    ids.set(to, read);
    return read;
  };
  return types.flatMap((type) => followed(type).filter((r) => resolvable.has(r.to)).flatMap((ref) =>
    (kept.get(type.id) ?? []).flatMap((record) => valuesAt(record.value, ref.field)
      .filter((v) => typeof v.value !== "string" || !idsFor(ref.to).has(v.value))
      .map((v): Dangling => ({ path: record.path, type: type.id, at: v.at, to: ref.to, names: typeof v.value === "string" ? v.value : JSON.stringify(v.value) })))));
};

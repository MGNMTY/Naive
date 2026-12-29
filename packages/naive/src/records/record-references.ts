// How a reference finds its record. The data model declares each reference: a field of one record type and the type it
// points at (`refs`). This module says how a value names a record of a type, and so which references
// packages/naive/src/checks/check-record-references.ts resolves. Everything it cannot resolve has a reason in words.
//
//   file      one file per record. A value is the record's own `id` (its file name when it carries none) or its route
//             (`people/skills/baking`). A goal is also named with one of its measures (`more-regulars/visits`)
//   entries   one file holds the list. A value names an entry, by its id or, for a support policy's reasons, as written
//   one       the business keeps one such file, whose record is named by its route (`governance/founder-agreement`)
//   shipped   Naive ships the records, and a business may add its own
//   none      no value finds a record inside one business, for the reason given
//
// Pure: the check reads the files, and packages/naive/importers/record-catalog.ts writes `checked_by` from `nameCheck`.
import { schemaHasPath } from "../core/field-path.ts";
import { venturePaths } from "./index.ts";
import type { DataModel } from "./types/records.d.ts";

export const REFERENCES_CHECK = "packages/naive/src/checks/check-record-references.ts";

export type RecordType = DataModel["records"][number];
export type Ref = NonNullable<RecordType["refs"]>[number];
/** How a value names a record of one type. */
export type Address =
  | { readonly how: "file" }
  | { readonly how: "entries"; readonly at: string }
  | { readonly how: "one" }
  | { readonly how: "shipped" }
  | { readonly how: "none"; readonly why: string };

/** The types whose one file holds a list of entries, with the field that names an entry. */
const ENTRIES: ReadonlyMap<string, string> = new Map([
  ["people", "people[].id"],
  ["support-policy", "reasons[]"],
  ["board", "boards[].id"],
  ["delegation", "grants[].id"],
  ["ownership", "grants[].id"],
]);
/** The types whose one file is one record, not a list. */
const ONE: ReadonlySet<string> = new Set(["founder-agreement"]);
/** The types Naive ships with no copy in a business. A business adds a role under governance/roles/. */
const SHIPPED: ReadonlySet<string> = new Set(["role", "naics", "reference"]);

/** The fields that may hold something other than a record of their type, with what else they hold. */
const ALSO_HOLDS: ReadonlyMap<string, string> = new Map([
  ["contract.document", "it may hold the path of a signed file kept outside the business's records"],
]);

/** How a value names a record of this type. Pure. */
export function addressOf(type: RecordType | undefined): Address {
  if (!type) return { how: "none", why: "its target is no record type" };
  if (ONE.has(type.id)) return { how: "one" };
  if (SHIPPED.has(type.id)) return { how: "shipped" };
  const at = ENTRIES.get(type.id);
  if (at !== undefined) return { how: "entries", at };
  if (type.level !== "venture") return { how: "none", why: `records of type ${type.id} are kept outside a business` };
  if ((type.form ?? "json") !== "json") return { how: "none", why: `records of type ${type.id} are not JSON, so they carry no id` };
  const stars = venturePaths(type).map((p) => p.split("*").length - 1);
  if (stars.every((n) => n === 0)) return { how: "none", why: `${type.id} is one file whose entries have no id` };
  if (stars.some((n) => n !== 1)) return { how: "none", why: `an id alone does not find a record of type ${type.id}, whose path has other parts too` };
  return { how: "file" };
}

/** Whether the records of a type are read one by one from a business: JSON files, or a log of JSON lines. */
const readable = (type: RecordType): boolean => type.level === "venture" && ["json", "json-lines"].includes(type.form ?? "json");

/** Why the check cannot resolve a reference, or null when it can. Pure. */
export function whyUnresolved(from: RecordType, ref: Pick<Ref, "field" | "to">, to: RecordType | undefined, schema: unknown): string | null {
  if (!readable(from)) return `records of type ${from.id} are kept outside a business`;
  const also = ALSO_HOLDS.get(`${from.id}.${ref.field}`);
  if (also !== undefined) return also;
  const address = addressOf(to);
  if (address.how === "none") return address.why;
  return schemaHasPath(schema, ref.field) ? null : `the schema of ${from.id} declares no field ${ref.field}`;
}

/** The catalog's entries with this check named on every reference it resolves. A reference that names another check keeps it. Pure. */
export function nameCheck<T extends { id: string; catalog?: string }>(records: readonly T[], schemaOf: (id: string) => unknown): T[] {
  const types = records as unknown as readonly RecordType[];
  const byId = new Map(types.map((r) => [r.id, r]));
  return types.map((r) => (!r.catalog || !r.refs ? r : {
    ...r,
    refs: r.refs.map((ref) => (ref.checked_by === null && whyUnresolved(r, ref, byId.get(ref.to), schemaOf(r.id)) === null ? { ...ref, checked_by: REFERENCES_CHECK } : ref)),
  })) as unknown as T[];
}

// What is built today, in the form the rules of needed-record-types.ts ask for it: a record type's schema as the
// data model names it, what that schema refuses in a record, and the references the data model states for the type.
// The acceptance tests hand these to the rules. Nothing is decided here.
import { readDataModel, readSchema } from "../records/index.ts";
import { registryOf, Validator, type Json, type Schema } from "../records/validate.ts";
import type { Refusals, RefsOf, SchemaOf } from "./needed-record-types.ts";

const entryOf = (type: string) => readDataModel().records.find((r) => r.id === type);
/** The file a record type's schema is in, by name, or null for a type the data model lacks or gives no schema. */
const fileOf = (type: string): string | null => entryOf(type)?.schema?.replace(/^.*\//, "") ?? null;

/** The schema of a record type as it is built, or null when it has none. */
export const builtSchema: SchemaOf = (type) => {
  const file = fileOf(type);
  if (!file) return null;
  try { return readSchema(file); } catch { return null; }
};

let validator: Validator | null = null;
/** What the built schema refuses in a record, by the repository's own validator over every schema it may point at. */
export const builtRefusals: Refusals = (type, record) => {
  const file = fileOf(type), schema = builtSchema(type);
  if (!file || schema === null) return null;
  validator ??= new Validator(registryOf());
  return validator.validate(JSON.parse(JSON.stringify(record)) as Json, schema as Schema, file).map((f) => `${f.path}: ${f.message}`);
};

/** The references the data model states for a record type, or null when it has no such type. */
export const builtRefs: RefsOf = (type) => {
  const entry = entryOf(type);
  return entry ? (entry.refs ?? []).map((r) => ({ field: r.field, to: r.to })) : null;
};

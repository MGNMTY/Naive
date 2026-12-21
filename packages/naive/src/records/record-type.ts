// The handle an element imports to name a record type (EE-483). One generated module per record type
// (packages/naive/src/records/types/<id>.record.ts) exports one handle, so an element's inputs, outputs and object parts
// name a record type by import and a wrong name is a compile error, never a string a check has to look up.
import type { Schema } from "effect";
import { recordView } from "./record-validator.ts";

/** One record type, as code can name it. T is the record's generated type (types/records.d.ts). */
export interface RecordType<Id extends string, T> {
  readonly id: Id;
  /** The function that holds it in the data model, or null for a record of the venture or the platform. */
  readonly function: string | null;
  readonly data: string | null;
  /** The route its records are written at through the door, or null when it has none. */
  readonly route: string | null;
  /** Where its records are kept in a business's folder, as the data model's path patterns; empty when it has none. */
  readonly paths: readonly string[];
  readonly schema: string;
  /** The Effect Schema for one record of this type: decoding checks the value against the JSON Schema. */
  readonly view: () => Schema.declare<T>;
}

export const recordType = <T>() => <const Id extends string>(spec: Omit<RecordType<Id, T>, "view">): RecordType<Id, T> =>
  ({ ...spec, view: () => recordView<T>(spec.schema) });

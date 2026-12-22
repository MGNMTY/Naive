// The handle an element imports to name a record type (EE-483). One generated module per record type
// (packages/naive/src/records/types/<id>.record.ts) exports one handle, so an element's inputs, outputs and object parts
// name a record type by import and a wrong name is a compile error, never a string a check has to look up.
import type { Schema } from "effect";
import { recordView } from "./record-validator.ts";
import type { DeclaredNeeds } from "./storage-needs.ts";

/**
 * Who is authoritative for a record type's facts (EE-390). of-record: the box, because the business makes these facts
 * by its own acts. mirrored: an outside system, and only a connector's observation admitted at the door changes it.
 */
export type SourceRole = "of-record" | "mirrored";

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
  /** What it needs from storage, when it needs more than its data category's defaults (storage-needs.ts, EE-486). */
  readonly needs?: DeclaredNeeds;
  /** Of record or mirrored (EE-390), or null while the data model does not declare it yet. */
  readonly sourceRole: SourceRole | null;
  /** The Effect Schema for one record of this type: decoding checks the value against the JSON Schema. */
  readonly view: () => Schema.declare<T>;
}

/** What a module gives `recordType`: the handle without its view, and `sourceRole` only when the type declares one. */
export type RecordTypeSpec<Id extends string> = Omit<RecordType<Id, unknown>, "view" | "sourceRole"> & { readonly sourceRole?: SourceRole };

export const recordType = <T>() => <const Id extends string>(spec: RecordTypeSpec<Id>): RecordType<Id, T> =>
  ({ ...spec, sourceRole: spec.sourceRole ?? null, view: () => recordView<T>(spec.schema) });

/**
 * A name an element uses for a thing that has no module yet: a record type a view names that was never created, or a
 * document kind or computation whose own module is not built. It compiles, and it is counted: check-owed-names.ts
 * reads every owed name from the modules' values, holds the counts per function and kind to a committed report, and
 * fails a name whose thing has a module now and one owed as two kinds. The counts may go up as element holes fill.
 */
export interface Owed<Id extends string> {
  readonly id: Id;
  readonly owed: "record-type" | "document-kind" | "computation" | "role" | "control" | "trigger" | "decision" | "request";
  readonly why: string;
  /** The words of a source text the name stands for, when the name was read from one. */
  readonly words?: string;
}
export const owed = <const Id extends string>(id: Id, kind: Owed<Id>["owed"], why: string, words?: string): Owed<Id> =>
  words === undefined ? { id, owed: kind, why } : { id, owed: kind, why, words };

/** What an element may name where a record goes: a record type's handle, or an owed name. */
/** A record type as a reference to it: the handle a record type module exports, without its view or its source role. */
export type RecordHandle = Omit<RecordType<string, unknown>, "view" | "sourceRole">;
export type RecordRef = RecordHandle | Owed<string>;
const isObj = (u: unknown): u is Record<string, unknown> => typeof u === "object" && u !== null;
export const isRecordRef = (u: unknown): u is RecordRef =>
  isObj(u) && typeof u["id"] === "string" && (typeof u["schema"] === "string" || typeof u["owed"] === "string");
export const isOwed = (u: unknown): u is Owed<string> => isObj(u) && typeof u["id"] === "string" && typeof u["owed"] === "string";

// Reading a business's records (EE-125): one read-only service, `Records`, that an Effect asks for by record type
// and id. A type is named by the handle its module exports, never by a string or a path (EE-483), and there is no
// write here: a record changes only by an act through the door. An adapter says where the records are kept:
// `folderRecords` (records-folder.ts) reads the business's folder, and `timelineRecords`
// (../platform/graph/records-timeline.ts) folds them from the timeline's lines. That one alone answers `Erased` and
// gives each record the line it was last told in. Every adapter passes the one suite in tests/records-cases.ts, so a
// reader cannot tell them apart.

import { createHash } from "node:crypto";
import { Context, Data, type Effect, type Option } from "effect";
import { canonical } from "../core/signing.ts";
import type { RecordHandle } from "../records/record-type.ts";

/** The line of the timeline a record was last told in: its place, when it was written down and when it was so. */
export interface LineRef {
  readonly seq: number;
  readonly recordedAt: string;
  readonly statedAt: string;
}

/** One record as read. `line` is null where records are kept as files, which hold no line. */
export type RecordAt =
  | { readonly _tag: "Live"; readonly id: string; readonly value: Readonly<Record<string, unknown>>; readonly version: string; readonly line: LineRef | null }
  | { readonly _tag: "Erased"; readonly id: string; readonly line: LineRef };

/** What is kept for a record cannot be read as one. `id` is null when no single record is at fault. */
export class RecordUnreadable extends Data.TaggedError("RecordUnreadable")<{
  readonly record_type: string;
  readonly id: string | null;
  readonly why: string;
  readonly message: string;
}> {
  constructor(fields: { readonly record_type: string; readonly id: string | null; readonly why: string }) {
    super({ ...fields, message: `${fields.record_type}${fields.id === null ? "" : `/${fields.id}`} cannot be read: ${fields.why}` });
  }
}

/** The place the records are kept in did not answer, so nothing is known about the records. */
export class RecordsUnavailable extends Data.TaggedError("RecordsUnavailable")<{
  readonly record_type: string;
  readonly message: string;
  readonly cause: unknown;
}> {}

export type RecordsError = RecordUnreadable | RecordsUnavailable;

/** What a reader needs of a record type's handle: its id and where its records are kept. */
export type KeptType = Pick<RecordHandle, "id" | "paths">;

/** What `find` needs of a handle besides: the lookups its type declares. */
export type LookedUpType = Pick<RecordHandle, "id" | "paths" | "needs">;
/** One value for each field asked by. A record is found when it holds each exactly as it is stored. */
export type Values = Readonly<Record<string, string | number | boolean>>;
export type Live = Extract<RecordAt, { _tag: "Live" }>;
/** Where a page ended. It is plain data, so a run may keep it, and give it back only to the question it came from. */
export interface Cursor { readonly at: number; readonly id: string }
export interface PageAsked { readonly after?: Cursor; readonly limit?: number }
export interface Page { readonly records: readonly Live[]; readonly next: Cursor | null }

/** The type declares no lookup by exactly these fields. Nothing was read, and asking again changes nothing. */
export class LookupUndeclared extends Data.TaggedError("LookupUndeclared")<{
  readonly record_type: string;
  readonly asked: readonly string[];
  readonly declared: readonly (readonly string[])[];
  readonly message: string;
}> {
  constructor(fields: { readonly record_type: string; readonly asked: readonly string[]; readonly declared: readonly (readonly string[])[] }) {
    const ways = fields.declared.map((by) => by.join(" and ")).join(", or ");
    super({ ...fields, message: `${fields.record_type} is not looked up by ${fields.asked.join(" and ") || "no field"}: ${ways === "" ? "it declares no lookup" : `it is looked up by ${ways}`}` });
  }
}

/** The lookup cannot answer yet, and whoever asks waits and asks again. It never gives a part of the answer, because a
 *  program that finds no case opens one. `building` reads the records it has not read, `behind` the lines after `through`. */
export class LookupNotReady extends Data.TaggedError("LookupNotReady")<{
  readonly record_type: string;
  readonly by: readonly string[];
  readonly state: "building" | "behind";
  /** The last line of the timeline it knows, and the line it has to know to answer. */
  readonly through: number;
  readonly of: number;
  readonly message: string;
}> {
  constructor(fields: { readonly record_type: string; readonly by: readonly string[]; readonly state: "building" | "behind"; readonly through: number; readonly of: number }) {
    super({ ...fields, message: `the lookup of ${fields.record_type} by ${fields.by.join(" and ")} is ${fields.state}: it knows the timeline to line ${fields.through} of ${fields.of}` });
  }
}

export interface RecordsShape {
  /** One record of a type, or none when the business holds none by that id. It reads no other record. */
  readonly get: (type: KeptType, id: string) => Effect.Effect<Option.Option<RecordAt>, RecordsError>;
  /** Every record of a type, sorted by id. One that cannot be read fails the whole list by its name. */
  readonly list: (type: KeptType) => Effect.Effect<readonly RecordAt[], RecordsError>;
  /** The records that hold these values now, by a lookup their type declares (`needs.lookups`): the newest first when it goes
   *  by a date, else sorted by id. A page holds 100 unless asked otherwise, 500 at most, and ends early at 4 MB. An erased
   *  record is left out, so whoever is about to create one asks for its id with `get`, which does say so. */
  readonly find: (type: LookedUpType, where: Values, page?: PageAsked) => Effect.Effect<Page, RecordsError | LookupUndeclared | LookupNotReady>;
}

export const Records = Context.Service<"naive/Records", RecordsShape>("naive/Records");

/** The version of a record's value, the same whatever order its keys were written in: what a run names in `basedOn`. Pure. */
export const versionOf = (value: unknown): string => createHash("sha256").update(canonical(value)).digest("hex").slice(0, 12);

/** Whether a parsed value can be a record: a JSON object. Pure. */
export const isRecordValue = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);

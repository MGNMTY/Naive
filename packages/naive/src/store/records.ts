// Reading a business's records (EE-125): one read-only service, `Records`, that an Effect asks for by record type
// and id. A type is named by the handle its module exports, never by a string or a path (EE-483), and there is no
// write here: a record changes only by an act through the door. An adapter says where the records are kept:
// `folderRecords` (records-folder.ts) reads the business's folder, and `timelineRecords`
// (../platform/graph/records-timeline.ts) folds them from the timeline's lines. That one alone answers `Erased` and
// gives each record the line it was last told in. Every adapter passes the one suite in records-suite-test.ts, so a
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

export interface RecordsShape {
  /** One record of a type, or none when the business holds none by that id. It reads no other record. */
  readonly get: (type: KeptType, id: string) => Effect.Effect<Option.Option<RecordAt>, RecordsError>;
  /** Every record of a type, sorted by id. One that cannot be read fails the whole list by its name. */
  readonly list: (type: KeptType) => Effect.Effect<readonly RecordAt[], RecordsError>;
}

export const Records = Context.Service<"naive/Records", RecordsShape>("naive/Records");

/** The version of a record's value, the same whatever order its keys were written in: what a run names in `basedOn`. Pure. */
export const versionOf = (value: unknown): string => createHash("sha256").update(canonical(value)).digest("hex").slice(0, 12);

/** Whether a parsed value can be a record: a JSON object. Pure. */
export const isRecordValue = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);

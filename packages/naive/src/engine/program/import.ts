// Importing a record (B8, D2): a program reads a record its contract lets it read, and a missing one is not silence.
// A missing required input fails with the tagged error RecordMissing and writes one request for its record type,
// `operations/requests/wants-<record type>`, through the door. A second import of the same missing type writes the
// same request again and adds its importer to `basis`, so there is one request per missing type
// (models/import-request/ImportRequest.tla, OneRequest; NoDedupe.cfg is the bug). A missing optional input returns
// Option.none, and the caller lowers its output's grade with the input named (D2, B15 8.4 rule 4). The owner is never
// written into the request: it is the record type's owner in the data model, read when the request is read (B8).
//
// Not built: this is the skeleton of build spec b8-import-request; every body below is the builder's.
// Not built either, by that spec's scope: escalating an ownerless request into a need (B5), resolving the owner again
// on a T8 move (B7), closing a request whose input was removed (B1 slice 2), a decision card for a person-only record.

import { Effect, Option, Schema } from "effect";
import type { IoError } from "../../core/effect/errors.ts";

/** One record read: its id, its value and the version it was read at (what `basedOn` names, B15 8.2). */
export interface Versioned<T> {
  readonly id: string;
  readonly value: T;
  readonly version: string;
}

/** Who imports: the element and the run, written into the request's `basis` as `<element>@<run>`. */
export interface Importer {
  readonly element: string;
  readonly run: string;
}

/**
 * A required input is missing. It names the record type, the request it wrote or joined, and the owner as the data
 * model gives it now (null when nothing owns the type, which B5 escalates into a need: not built).
 */
export class RecordMissing extends Schema.TaggedError<RecordMissing>()("RecordMissing", {
  record_type: Schema.String,
  route: Schema.String,
  request: Schema.String,
  owner: Schema.NullOr(Schema.String),
  message: Schema.String,
}) {}

/** The id of the one request a missing record type raises: `wants-<record type>`. Pure. */
export function requestIdFor(recordType: string): string {
  void recordType;
  return "";
}

/**
 * Reads every record at `route`. Present: Option.some of the records with their versions. Missing and optional:
 * Option.none, writing nothing. Missing and required: writes or joins `operations/requests/wants-<type>` through the
 * door (actor agent, via program) and fails with RecordMissing. A door that refuses the request write fails with
 * RecordMissing whose message says why, and nothing is retried here.
 */
export const importRecord = Effect.fn("importRecord")(function* (
  dir: string, route: string, importer: Importer, opts: { readonly required: boolean },
): Effect.fn.Return<Option.Option<readonly Versioned<unknown>[]>, RecordMissing | IoError, "naive/VentureFs"> {
  void dir; void route; void importer; void opts;
  return yield* Effect.die("not built: importRecord (build spec b8-import-request)");
});

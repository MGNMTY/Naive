// Importing a record (the inputs view, EE-345): a program reads a record type it names by its imported handle, and a
// missing one is not silence. A missing required input fails with the tagged error RecordMissing and writes one
// request for its record type, `wants-<record type>` at the request type's route, through the door. A second importer
// of the same missing type joins that request by adding itself to `basis`, so there is one request per missing type
// (models/import-request/ImportRequest.tla, OneRequest; NoDedupe.cfg is the bug). The same importer asking again
// writes nothing. A missing optional input returns Option.none, and the caller lowers its output's grade with the
// input named. The owner is never written into the request: it is read from the record type when the request is read.
//
// Not built: the run calling this for each task's reads; escalating an ownerless request into a need; resolving the
// owner again when a record type's owner moves; closing a request whose input was removed; a decision card for a
// record only a person may write.

import { basename, dirname } from "node:path";
import { Data, Effect, Option } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import { NO_ROUTER, theRouter } from "../../core/effect/router-port.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import type { Owed, RecordRef } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { recordsOf } from "./records.ts";

/** A record type as code names it: the handle its module exports. An owed name has no records to import. */
export type Handle = Exclude<RecordRef, Owed<string>>;

/** One record read: its id, its value and the version it was read at (what `basedOn` names). */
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

/** Whether a missing record stops the importer, and the business date a new request is raised on. */
export interface ImportOptions {
  readonly required: boolean;
  readonly today: string;
}

/**
 * A required input is missing. It names the record type, the request it wrote or joined, and the function that holds
 * the type in the data model (null for a record of the venture).
 */
export class RecordMissing extends Data.TaggedError("RecordMissing")<{
  readonly record_type: string;
  readonly request: string;
  readonly owner: string | null;
  readonly message: string;
}> {}

/**
 * The id of a request: the record type wanted, and what it is about when more than one of that type can be wanted. It
 * never names who asks, so two that want the same thing meet on one request. A day is no subject: the same want on
 * another day is the same want. With no subject it is the one request a missing record type raises. Pure.
 */
export function requestIdFor(type: Pick<Handle, "id">, subject?: string): string {
  const about = subject?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return about ? `wants-${type.id}-${about}` : `wants-${type.id}`;
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** The request a missing record type raises, or the one that is there joined by this importer, or a null input when it is named there already. Pure. */
export const requestFor = (type: Handle, importer: Importer, today: string, existing: Readonly<Record<string, unknown>> | undefined) => {
  const id = requestIdFor(type), who = `${importer.element}@${importer.run}`, basis = strings(existing?.["basis"]);
  const input = !existing ? { id, wants: type.id, about: `${type.id} is missing`, from: importer.element, basis: [who], raised: today, status: "requested" }
    : basis.includes(who) ? null : { ...existing, basis: [...basis, who] };
  return { id, who, joined: existing !== undefined, input };
};

/**
 * Reads every record of `type` in the business at `dir`. Present: Option.some of the records, sorted by id, each with
 * its version. Missing and optional: Option.none, writing nothing. Missing and required: writes or joins the request
 * `wants-<type>` through the door (actor agent, via program) and fails with RecordMissing. A door that refuses the
 * request write fails with RecordMissing whose message says why, and nothing is retried here.
 */
export const importRecord = Effect.fn("importRecord")(function* (
  dir: string, type: Handle, importer: Importer, opts: ImportOptions,
): Effect.fn.Return<Option.Option<readonly Versioned<Record<string, unknown>>[]>, RecordMissing | NaiveError, VentureServices> {
  const found = yield* recordsOf(dir, type);
  if (found.length > 0) return Option.some(found);
  if (!opts.required) return Option.none();

  const asked = requestFor(type, importer, opts.today, (yield* recordsOf(dir, Request)).find((r) => r.id === requestIdFor(type))?.value);
  const { id: request, who, input } = asked;
  const gone = (why: string) => new RecordMissing({ record_type: type.id, request, owner: type.function, message: `${type.id} is missing for ${who}: ${why}` });
  if (input === null) return yield* gone(`request ${request} already names this importer`);

  const call = theRouter();
  if (!call) return yield* gone(NO_ROUTER);
  const answer = yield* call({
    venture: `./${basename(dir)}`, workspace: dirname(dir), route: `${Request.route}/${request}`, action: "write", input,
    actor: "agent", actor_id: `program:${importer.element}`, via: "program",
    provenance: { agent: { id: `program:${importer.element}`, session: `run:${importer.run}/${importer.element}` } },
  }).pipe(Effect.catch((e: NaiveError) => Effect.succeed({ ok: false, error: e.message })));
  if (!answer.ok) return yield* gone(`the request was not written: ${answer.error ?? "the door refused the write"}`);
  return yield* gone(asked.joined ? `joined request ${request}` : `raised request ${request}`);
});

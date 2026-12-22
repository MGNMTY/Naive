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

import { createHash } from "node:crypto";
import { basename, dirname } from "node:path";
import { Data, Effect, Option } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import { VentureFs, readJson } from "../../core/effect/fs.ts";
import { NO_ROUTER, theRouter } from "../../core/effect/router-port.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import type { Owed, RecordRef } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";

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
 * the type in the data model (null for a record of the venture). When the type exists only in draft (EE-496, DR-10),
 * `drafts` says why each draft does not count and there is no request, because nobody needs to write the record again.
 */
export class RecordMissing extends Data.TaggedError("RecordMissing")<{
  readonly record_type: string;
  readonly request: string | null;
  readonly drafts: readonly string[];
  readonly owner: string | null;
  readonly message: string;
}> {}

/** The id of the one request a missing record type raises: `wants-<record type>`. Pure. */
export function requestIdFor(type: Handle): string {
  return `wants-${type.id}`;
}

/** Where a record type's records are kept inside one business's folder: its path patterns without the folder part. Pure. */
export const placesOf = (type: Handle): string[] =>
  type.paths.filter((p) => p.startsWith(INSTANCE)).map((p) => p.slice(INSTANCE.length));
const INSTANCE = "instance/**/";

/** The version of a value: the same hash a run names in `basedOn`. Pure. */
export const versionOf = (value: unknown): string => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 12);

type Rec = Versioned<Record<string, unknown>>;
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const byId = (a: Rec, b: Rec): number => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Every record of a type in the business at `dir`, sorted by id. A file that is not a JSON object is not a record. */
const readOf = Effect.fnUntraced(function* (dir: string, type: Handle) {
  const fs = yield* VentureFs;
  const out: Rec[] = [];
  const take = Effect.fnUntraced(function* (at: string) {
    const v = yield* readJson(at).pipe(Effect.orElseSucceed((): unknown => null));
    if (isRecord(v)) out.push({ id: basename(at).replace(/\.json$/, ""), value: v, version: versionOf(v) });
  });
  for (const place of placesOf(type)) {
    if (!place.endsWith("/*.json")) {
      if (!place.includes("*") && (yield* fs.exists(`${dir}/${place}`))) yield* take(`${dir}/${place}`);
      continue;
    }
    const folder = `${dir}/${place.slice(0, -"/*.json".length)}`;
    if (folder.includes("*") || !(yield* fs.exists(folder))) continue;
    for (const name of yield* fs.list(folder)) if (name.endsWith(".json")) yield* take(`${folder}/${name}`);
  }
  return out.sort(byId);
});

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/**
 * Reads every record of `type` in the business at `dir`. Present: Option.some of the records, sorted by id, each with
 * its version. Missing and optional: Option.none, writing nothing. Missing and required: writes or joins the request
 * `wants-<type>` through the door (actor agent, via program) and fails with RecordMissing. A door that refuses the
 * request write fails with RecordMissing whose message says why, and nothing is retried here.
 */
export const importRecord = Effect.fn("importRecord")(function* (
  dir: string, type: Handle, importer: Importer, opts: ImportOptions,
): Effect.fn.Return<Option.Option<readonly Versioned<Record<string, unknown>>[]>, RecordMissing | NaiveError, VentureServices> {
  const found = yield* readOf(dir, type);
  if (found.length > 0) return Option.some(found);
  if (!opts.required) return Option.none();

  const request = requestIdFor(type);
  const who = `${importer.element}@${importer.run}`;
  const gone = (why: string) => new RecordMissing({ record_type: type.id, request, owner: type.function, drafts: [], message: `${type.id} is missing for ${who}: ${why}` });
  const existing = (yield* readOf(dir, Request)).find((r) => r.id === request)?.value;
  const basis = strings(existing?.["basis"]);
  if (existing && basis.includes(who)) return yield* gone(`request ${request} already names this importer`);

  const input = existing
    ? { ...existing, basis: [...basis, who] }
    : { id: request, wants: type.id, about: `${type.id} is missing`, from: importer.element, basis: [who], raised: opts.today, status: "requested" };
  const call = theRouter();
  if (!call) return yield* gone(NO_ROUTER);
  const answer = yield* call({
    venture: `./${basename(dir)}`, workspace: dirname(dir), route: `${Request.route}/${request}`, action: "write", input,
    actor: "agent", actor_id: `program:${importer.element}`, via: "program",
    provenance: { agent: { id: `program:${importer.element}`, session: `run:${importer.run}/${importer.element}` } },
  }).pipe(Effect.catch((e: NaiveError) => Effect.succeed({ ok: false, error: e.message })));
  if (!answer.ok) return yield* gone(`the request was not written: ${answer.error ?? "the door refused the write"}`);
  return yield* gone(existing ? `joined request ${request}` : `raised request ${request}`);
});

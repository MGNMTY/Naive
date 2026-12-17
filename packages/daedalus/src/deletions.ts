// The deletions check (D11, EE-361): a five-step entry's `delete` line is a decision that some files go, and nothing
// else checks they went. It walks the entries in docs/master/five-step/ that a build record in docs/master/builds/
// cites, and git's file list, and fails on a delete line that still matches a file unless deletions.json lists it as
// pending. An entry no build cites yet is a plan, not started, so it is not read. The build that first cites an entry
// lists its undone deletions in the same change; after that the list may only shrink: each pull request that carries
// out a deletion lowers it, so the list at its skeleton commit fails this check until the files are gone.
//
//   node packages/daedalus/src/deletions.ts [--root <dir>] [--fix]
//
// --fix lowers deletions.json to the lines that still match a file; it never adds a line.

import { Effect, Schema } from "effect";
import { CannotRun } from "../../naive/src/core/effect/errors.ts";

/** The baseline beside this file. */
export const PENDING = "packages/daedalus/src/deletions.json";
/** Where five-step entries live. */
export const FIVE_STEP = "docs/master/five-step";
/** Where build records live; each names the five-step entry it works under. */
export const BUILDS = "docs/master/builds";
const Cites = Schema.Struct({ five_step: Schema.String });

/** The part of a five-step entry this check reads: its id and its lines' globs and verdicts. */
export const Entry = Schema.Struct({
  id: Schema.String,
  lines: Schema.Array(Schema.Struct({ paths: Schema.String, verdict: Schema.String })),
});
export type Entry = typeof Entry.Type;

/** The baseline: by entry id, the delete globs that still match files, each carried out by a later pull request. */
export const Pending = Schema.Struct({
  says: Schema.String,
  pending: Schema.Record(Schema.String, Schema.Array(Schema.String)),
});
export type Pending = typeof Pending.Type;

/** One delete line that still matches files. */
export interface Undone {
  readonly entry: string;
  readonly paths: string;
  readonly files: readonly string[];
}

/** Every delete line of every entry that still matches a file. Pure. */
export function undone(_entries: readonly Entry[], _files: readonly string[]): Undone[] {
  return [];
}

/** The undone lines the list does not name, and the list's lines that are done or name no entry's delete line. Pure. */
export function compare(_undone: readonly Undone[], _list: Pending): string[] {
  return [];
}

/** The list with every line that is no longer undone removed; never a line added. Pure. */
export function lowerList(_undone: readonly Undone[], list: Pending): Pending {
  return list;
}

/** The check at `root`: every undone delete line of an entry a build cites, and the errors against the list. */
export const checkDeletions = Effect.fn("daedalus.checkDeletions")(function* (_root: string): Effect.fn.Return<{ readonly undone: readonly Undone[]; readonly list: Pending; readonly errors: readonly string[] }, CannotRun, "naive/VentureFs" | "naive/NaiveProcess"> {
  return { undone: [], list: { says: "", pending: {} }, errors: [] };
});

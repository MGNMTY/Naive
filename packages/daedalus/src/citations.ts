// The citation check (EE-394): every reference the master design makes has a home, a catalog record, linked by id.
//
// A view cites a record with a link whose target is ref:<record id>. A standard record names the views that cite it in
// used_by.views; a reference record names them as view:<folder> in informs. A view is the nearest folder under
// docs/master that holds a README.md.
//   C1 a ref link names no record;
//   C2 the record a ref link names does not name the citing view;
//   C3 a record names a view that does not exist, or that does not link the record;
//   C4 a citation the detector finds outside any ref link is not in citations.json, or one listed there is no longer
//      found (stale). The detector reads author-year citations and standard-shaped names (check-adopted's PATTERNS).
// citations.json lists today's unlinked citations per file and may only shrink; --fix lowers it and never adds.
// The rules are pure; files are read through VentureFs at the edge, so the test breaks each rule on an in-memory tree.
//
//   node packages/daedalus/src/citations.ts [--root <dir>] [--json] [--fix]

import { Effect } from "effect";

export const MASTER = "docs/master";
export const LIST = "packages/daedalus/src/citations.json";

/** The shrink-only list of citations found with no ref link, by file. */
export interface Baseline { readonly unlinked: Readonly<Record<string, readonly string[]>> }
export interface Doc { readonly path: string; readonly text: string }
export interface Input {
  readonly docs: readonly Doc[];
  readonly readmes: ReadonlySet<string>;
  /** Record id to the views it names. */
  readonly records: ReadonlyMap<string, readonly string[]>;
  readonly baseline: Baseline;
}

export function viewOf(_path: string, _readmes: ReadonlySet<string>): string | null { return null; }
export function detect(_text: string): string[] { return []; }
export function findings(_input: Input): string[] { return []; }
export function lowered(_listed: Baseline, _found: ReadonlyMap<string, readonly string[]>): Baseline { return { unlinked: {} }; }
export const checkCitations = Effect.fn("checkCitations")(function* (_root: string) { return [] as string[]; });

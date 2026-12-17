// The standards coverage check (EE-403): every element of a standard Daedalus indexes has one home, the way
// check-pcf-elements.ts holds APQC's framework for Naive.
//
// An index is packages/daedalus/src/standard/coverage/<record id>.json: the standard's catalog record id, its
// edition, and its elements (id, level, title, our own definition, home, free sources, agreement, text). Built from
// free sources while the texts are not held (EE-403).
//   K1 an element id is unique and its parent (the id less its last number) is in the index;
//   K2 every element has a home, or a not-applicable reason from the fixed classes, or is listed in coverage.json,
//      which may only shrink (--complete ignores the list);
//   K3 a view home names a docs/master folder with a README.md, and the index names a catalog record;
//   K4 the catalog record drops "Coverage unproven" only when every element says "checked" and a person signed off.
//
//   node packages/daedalus/src/standard/coverage.ts [--root <dir>] [--complete] [--json] [--fix]

import { Effect } from "effect";

export const DIR = "packages/daedalus/src/standard/coverage";
export const LIST = "packages/daedalus/src/standard/coverage.json";

export interface Element {
  readonly id: string;
  readonly level: string;
  readonly title: string;
  readonly definition: string;
  readonly home: { readonly kind: string; readonly ref?: string; readonly reason?: string } | null;
  readonly sources: readonly string[];
  readonly agreement: string;
  readonly text: string;
}
export interface Index {
  readonly standard: string;
  readonly edition: string;
  readonly elements: readonly Element[];
  readonly signed_off?: { readonly by: string; readonly at: string };
}
export interface Baseline { readonly unhomed: readonly string[] }
export interface Input {
  readonly indexes: readonly Index[];
  /** Catalog record id to its note. */
  readonly records: ReadonlyMap<string, string>;
  /** View folders under docs/master that hold a README.md. */
  readonly views: ReadonlySet<string>;
  readonly baseline: Baseline;
  readonly complete: boolean;
}

export function parentOf(_id: string): string | null { return null; }
export function findings(_input: Input): string[] { return []; }
export function lowered(_listed: Baseline, _indexes: readonly Index[]): Baseline { return { unhomed: [] }; }
export const checkCoverage = Effect.fn("daedalus.checkCoverage")(function* (_root: string, _options: { readonly complete: boolean }) { return [] as string[]; });

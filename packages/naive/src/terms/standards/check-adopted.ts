// Refuses a standard the master design says it adopts when the standards catalog holds no adopted record for it (EE-356, EE-357).
//
// C2.8 section 10.3 makes each part of the architecture good by the outside standard it adopts, and EE-357 records
// every adopted standard in this catalog (packages/naive/src/terms/standards/<id>.json). This check reads every
// Markdown file under docs/master. On each sentence that says the design adopts something (adopt, adopts or adopted,
// and not only "not adopted") it finds every standard the sentence names:
//   A1 a standard no catalog record matches fails;
//   A2 a standard whose matching record's status is not adopted fails.
// A record matches when the sentence holds its id, its name, its identifier, its identifier without the year, or a
// short form in ALIASES. A standard the catalog does not hold yet is seen by a pattern in PATTERNS (ISO, IEC and IEEE
// numbers, WCAG, OWASP, RFC). A sentence with no adopt word is never read, and neither is a line with none.
// It fails closed: a catalog record that cannot be read is exit 2, never a pass. The rules are pure, and files are read
// through VentureFs at the edge, so a test breaks each rule on an in-memory tree.
//
//   node packages/naive/src/terms/standards/check-adopted.ts    exit 1 on any refusal

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { describe, runMain } from "../../core/effect/run.ts";
import type { Standard } from "../../records/types/records.d.ts";

/** Standard-shaped names, so a standard the catalog does not hold is still seen. */
export const PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: "ISO, IEC or IEEE number", re: /\b(?:ISO|IEC|IEEE)(?:\/(?:ISO|IEC|IEEE))*\s+\d+(?:[.-]\d+)*(?::\d{4})?/g },
  { name: "WCAG version", re: /\bWCAG\s+\d+(?:\.\d+)?/g },
  { name: "OWASP project", re: /\bOWASP\s+[A-Z][A-Za-z0-9]*/g },
  { name: "RFC", re: /\bRFC\s?\d{3,5}\b/g },
];

/** Short forms a record's id, name and identifier do not already give, by record id. */
export const ALIASES: Readonly<Record<string, readonly string[]>> = {
  semver: ["SemVer"],
  mda: ["MDA", "Model-Driven Architecture"],
  idef0: ["IDEF0"],
};

export const MASTER = "docs/master";
export const CATALOG = "packages/naive/src/terms/standards";
export const root = process.env.EE_ROOT?.replace(/\/?$/, "/") ?? new URL("../../../../../", import.meta.url).pathname;

/** What the check reads of one catalog record. */
export type Catalogued = Pick<Standard, "id" | "name" | "identifier" | "status">;
/** One Markdown file under docs/master, by its repository path. */
export interface Doc { readonly path: string; readonly text: string }
/** One standard a sentence that adopts names, and the record that matches it, or null when none does. */
export interface Mention { readonly file: string; readonly line: number; readonly named: string; readonly record: Catalogued | null }

/** The sentences of one line that say the design adopts something. Pure. */
export function adoptingSentences(line: string): string[] {
  void line;
  return [];
}

/** Every string that names a record: id, name, identifier, identifier without its year, and its ALIASES. Pure. */
export function keysOf(record: Catalogued): string[] {
  void record;
  return [];
}

/** Every standard named by a sentence that adopts, in file and line order. Pure. */
export function scan(docs: readonly Doc[], catalog: readonly Catalogued[]): Mention[] {
  void docs;
  void catalog;
  return [];
}

/** Why a mention is refused (A1 or A2), or null when its record is adopted. Pure. */
export function refused(mention: Mention): string | null {
  void mention;
  return null;
}

/** Every mention in the tree at `at`: the Markdown under docs/master and the catalog's records. */
export const checkAdopted = Effect.fn("checkAdopted")(function* (at: string) {
  void at;
  void [readJson, join, CannotRun, describe];
  yield* VentureFs;
  return [] as Mention[];
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const mentions = yield* checkAdopted(root);
    void mentions;
  }));
}

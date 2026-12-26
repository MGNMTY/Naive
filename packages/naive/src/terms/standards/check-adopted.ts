// Refuses a standard the master design says it adopts when the standards catalog holds no adopted record for it (EE-356, EE-357).
//
// C2.8 section 10.3 makes each part of the architecture good by the outside standard it adopts, and EE-357 records
// every adopted standard in this catalog (packages/naive/src/terms/standards/<id>.json). This check reads every
// Markdown file under docs/master. On each sentence that says the design adopts something (adopt, adopts or adopted,
// and not only "not adopted") it finds every standard the sentence names:
//   A1 a standard no catalog record matches fails;
//   A2 a standard whose matching record's status is not adopted fails.
// A record matches when the sentence holds its id, its name, its identifier, its identifier without the year, or a
// short form in ALIASES. A standard the catalog does not hold yet is seen by its short form in ALIASES or by a pattern
// in PATTERNS (ISO, IEC and IEEE numbers, WCAG, OWASP, RFC). A sentence with no adopt word is never read, and neither is a line with none.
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

/** Short forms of standards the master design names, by the catalog id they match. A short form is seen even when the
 * catalog holds no record for its id, so a standard with no standard-shaped name is refused before it is recorded. */
export const ALIASES: Readonly<Record<string, readonly string[]>> = {
  arc42: ["arc42"],
  semver: ["SemVer", "Semantic Versioning"],
  mda: ["MDA", "Model Driven Architecture", "Model-Driven Architecture"],
  idef0: ["IDEF0"],
  "tla-plus": ["TLA+"],
  bpmn: ["BPMN"],
  dmn: ["DMN"],
  shacl: ["SHACL"],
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

const ADOPT = /\badopt(?:s|ed)?\b/gi;
const NOT_ADOPT = /\bnot\s+adopt(?:s|ed)?\b/gi;
const WORD = /[A-Za-z0-9]/;
const YEAR = /[:-](?:19|20)\d\d$/;

/** The sentences of one line that say the design adopts something. Pure. */
export function adoptingSentences(line: string): string[] {
  const count = (re: RegExp, s: string) => s.match(re)?.length ?? 0;
  return line.split(/(?<=[.!?;])\s+/).filter((s) => count(ADOPT, s) > count(NOT_ADOPT, s));
}

/** Every string that names a record: id, name, identifier, identifier without its year, and its ALIASES. Pure. */
export function keysOf(record: Catalogued): string[] {
  const id = record.identifier;
  return [...new Set([record.id, record.name, ...(id ? [id, id.replace(YEAR, "")] : []), ...(ALIASES[record.id] ?? [])])];
}

/** Where `key` stands in `text` as a whole name, not inside a longer word. */
const spansOf = (text: string, key: string): [number, number][] => {
  const out: [number, number][] = [];
  for (let at = text.indexOf(key); at >= 0; at = text.indexOf(key, at + 1)) {
    const end = at + key.length;
    if (!WORD.test(text[at - 1] ?? "") && !WORD.test(text[end] ?? "")) out.push([at, end]);
  }
  return out;
};

/** True when `text` names the record by any of its keys, as a whole name. Pure. standards-test.ts S4 counts it. */
export function namedIn(text: string, record: Catalogued): boolean {
  return keysOf(record).some((key) => spansOf(text, key).length > 0);
}

/** The standards one sentence names, in the order they stand: the longest record key first, then the patterns. */
function named(sentence: string, keys: readonly [string, Catalogued | null][]): { named: string; record: Catalogued | null }[] {
  const taken: { at: number; end: number; named: string; record: Catalogued | null }[] = [];
  const free = (at: number, end: number) => taken.every((t) => end <= t.at || at >= t.end);
  for (const [key, record] of keys) {
    for (const [at, end] of spansOf(sentence, key)) if (free(at, end)) taken.push({ at, end, named: key, record });
  }
  for (const { re } of PATTERNS) {
    for (const m of sentence.matchAll(re)) if (free(m.index, m.index + m[0].length)) taken.push({ at: m.index, end: m.index + m[0].length, named: m[0], record: null });
  }
  const seen = new Set<string>();
  return taken.sort((a, b) => a.at - b.at).filter((t) => {
    const which = t.record?.id ?? t.named;
    return !seen.has(which) && seen.add(which);
  });
}

/** Every standard named by a sentence that adopts, in file and line order. Pure. */
export function scan(docs: readonly Doc[], catalog: readonly Catalogued[]): Mention[] {
  const held = new Set(catalog.map((r) => r.id));
  const unheld = Object.entries(ALIASES).filter(([id]) => !held.has(id)).flatMap(([, forms]) => forms.map((k): [string, null] => [k, null]));
  const keys = [...catalog.flatMap((r) => keysOf(r).map((k): [string, Catalogued] => [k, r])), ...unheld].sort(([a], [b]) => b.length - a.length);
  const out: Mention[] = [];
  for (const doc of docs) {
    doc.text.split("\n").forEach((text, i) => {
      for (const sentence of adoptingSentences(text)) {
        for (const n of named(sentence, keys)) out.push({ file: doc.path, line: i + 1, ...n });
      }
    });
  }
  return out;
}

/** Why a mention is refused (A1 or A2), or null when its record is adopted. Pure. */
export function refused(mention: Mention): string | null {
  const where = `${mention.file}:${mention.line}`;
  if (mention.record === null) return `A1 ${where}: adopts ${JSON.stringify(mention.named)}, which no record in ${CATALOG} matches; add its record, status adopted`;
  if (mention.record.status !== "adopted") return `A2 ${where}: adopts ${JSON.stringify(mention.named)}, whose record ${mention.record.id} is ${mention.record.status}, not adopted`;
  return null;
}

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });

/** Every mention in the tree at `at`: the Markdown under docs/master and the catalog's records. */
export const checkAdopted = Effect.fn("checkAdopted")(function* (at: string) {
  const fs = yield* VentureFs;
  const docs: Doc[] = [];
  for (const rel of (yield* fs.listTree(join(at, MASTER)).pipe(Effect.mapError(cannot(MASTER)))).filter((p) => p.endsWith(".md"))) {
    const path = `${MASTER}/${rel}`;
    docs.push({ path, text: yield* fs.readText(join(at, path)).pipe(Effect.mapError(cannot(path))) });
  }
  const catalog: Catalogued[] = [];
  for (const file of (yield* fs.list(join(at, CATALOG)).pipe(Effect.mapError(cannot(CATALOG)))).filter((f) => f.endsWith(".json"))) {
    const path = `${CATALOG}/${file}`;
    catalog.push((yield* readJson(join(at, path)).pipe(Effect.mapError(cannot(path)))) as Catalogued);
  }
  return scan(docs, catalog);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const mentions = yield* checkAdopted(root);
    const refusals = mentions.flatMap((m) => refused(m) ?? []);
    for (const m of mentions) if (!refused(m)) console.log(`ok ${m.file}:${m.line} adopts ${JSON.stringify(m.named)} (${m.record?.id}, adopted)`);
    for (const r of refusals) console.log(`FAIL ${r}`);
    console.log(`adopted standards: ${mentions.length} named by a sentence that adopts, ${refusals.length} refused`);
    process.exitCode = refusals.length ? 1 : 0;
  }));
}

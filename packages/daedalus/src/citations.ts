// The citation check (EE-403): every reference the master design makes has a home, a catalog record, linked by id.
//
// A view cites a record with a link whose target is ref:<record id>. The views that cite a standard are the view shards
// in packages/naive/src/terms/standards/views/, one file per view (standards-view-shards); a reference record names its
// views as view:<folder> in informs. A view is the nearest folder under
// docs/master that holds a README.md.
//   C1 a ref link names no record;
//   C2 the record a ref link names does not name the citing view;
//   C3 a record names a view that does not exist, or that does not link the record;
//   C4 a citation the detector finds outside any ref link is not in citations.json, or one listed there is no longer
//      found (stale). The detector reads author-year citations and standard-shaped names (standard-names.ts's PATTERNS).
// citations/ lists today's unlinked citations per file and may only shrink; --fix lowers it and never adds.
// The rules are pure; files are read through Files at the edge, so the test breaks each rule on an in-memory tree.
//
//   node packages/daedalus/src/citations.ts [--root <dir>] [--json] [--fix]

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { readKeyedLists, writeKeyedLists } from "./baseline-shards.ts";
import { describe, handOver, runMain } from "../../effect-base/src/run.ts";
import { PATTERNS } from "../../effect-base/src/standard-names.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { listAt } from "./where.ts";

export const MASTER = "docs/master";
/** The shrink-only list of unlinked citations, one shard per citing file under this directory (baseline-shards.ts). */
export const LIST = listAt("packages/daedalus/src/citations");
/** What the list is, written at its head by --fix. */
export const SAYS = "Citations in docs/master found with no ref link, by file. It may only shrink: link a citation to its catalog record ([text](ref:<id>)) and run --fix (EE-403).";
export const STANDARDS = "packages/naive/src/terms/standards";
/** One shard per view: { "view": <view>, "standards": [<standard id>, ...] }. */
export const VIEW_SHARDS = `${STANDARDS}/views`;
export const LAYERS = "packages/naive/src/records/layers";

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

const REF = /\[([^\]]*)\]\(ref:([^)\s]+)\)/g;
const CODE = /`[^`\n]*`/g;
const FENCE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm;
const blank = (m: string) => m.replace(/[^\n]/g, " ");
/** The text with fenced blocks and code spans blanked: an example in code is not a citation or a link. Pure. */
const prose = (text: string): string => text.replace(FENCE, blank).replace(CODE, blank);
const NAME = "[A-Z][a-zA-Z'\u2019-]+";
/** Author-year: "Simon (1962)", "Kunz and Rittel, 1970", "Newman et al. (2004)". A date such as 2026-12-17 is not a year. */
const AUTHOR_YEAR = new RegExp(`\\b${NAME}(?:(?: and | & |, )${NAME})*(?: et al\\.)?(?: \\(\\d{4}\\)|, \\d{4})(?![-\\d])`, "g");

/** The view a file belongs to: the nearest folder under docs/master, below it, that holds a README.md. Pure. */
export function viewOf(path: string, readmes: ReadonlySet<string>): string | null {
  let dir = path.slice(0, path.lastIndexOf("/"));
  while (dir.startsWith(`${MASTER}/`)) {
    if (readmes.has(`${dir}/README.md`)) return dir.slice(MASTER.length + 1);
    dir = dir.slice(0, dir.lastIndexOf("/"));
  }
  return null;
}

/** Every citation in a text outside a ref link, a code span or a fenced block, in order, once each. Pure. */
export function detect(text: string): string[] {
  const plain = prose(text).replace(REF, blank);
  const hits: [number, string][] = [];
  for (const re of [AUTHOR_YEAR, ...PATTERNS.map((p) => p.re)]) {
    for (const m of plain.matchAll(new RegExp(re.source, "g"))) hits.push([m.index, m[0]]);
  }
  return [...new Set(hits.sort((a, b) => a[0] - b[0]).map(([, s]) => s))];
}

/** The record ids a text links, outside code. Pure. */
const linksIn = (text: string): string[] => [...prose(text).matchAll(REF)].map((m) => m[2]!);

/** Every finding C1 to C4, sorted. Pure. */
export function findings(input: Input): string[] {
  const out: string[] = [];
  const linked = new Map<string, Set<string>>();
  for (const doc of input.docs) {
    const view = viewOf(doc.path, input.readmes);
    for (const id of linksIn(doc.text)) {
      const views = input.records.get(id);
      if (!views) { out.push(`C1 ${doc.path}: ref:${id} names no record in the standards catalog or the reference records`); continue; }
      if (view === null) { out.push(`C2 ${doc.path}: ref:${id} is not inside a view folder`); continue; }
      if (!views.includes(view)) out.push(`C2 ${doc.path}: ref:${id} is cited by view ${view}, but the record does not name that view`);
      const seen = linked.get(view) ?? new Set<string>();
      seen.add(id);
      linked.set(view, seen);
    }
  }
  for (const [id, views] of input.records) {
    for (const v of views) {
      if (!input.readmes.has(`${MASTER}/${v}/README.md`)) out.push(`C3 ${id}: names view ${v}, which has no ${MASTER}/${v}/README.md`);
      else if (!linked.get(v)?.has(id)) out.push(`C3 ${id}: names view ${v}, which has no [..](ref:${id}) link`);
    }
  }
  const found = foundIn(input.docs);
  for (const [file, cites] of found) {
    const listed = input.baseline.unlinked[file] ?? [];
    for (const c of cites) if (!listed.includes(c)) out.push(`C4 ${file}: "${c}" has no ref link; link it to its record (ref:<id>)`);
  }
  for (const [file, cites] of Object.entries(input.baseline.unlinked)) {
    const now = found.get(file) ?? [];
    for (const c of cites) if (!now.includes(c)) out.push(`C4 stale ${file}: "${c}" is listed in ${LIST} but no longer found; lower the list (--fix)`);
  }
  return out.sort();
}

/** Each file's unlinked citations. Pure. */
export function foundIn(docs: readonly Doc[]): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const doc of docs) {
    const cites = detect(doc.text);
    if (cites.length > 0) found.set(doc.path, cites);
  }
  return found;
}

/** The list with every entry no longer found removed, and empty files dropped; never an entry added. Pure. */
export function lowered(listed: Baseline, found: ReadonlyMap<string, readonly string[]>): Baseline {
  const unlinked: Record<string, string[]> = {};
  for (const [file, cites] of Object.entries(listed.unlinked).sort(([a], [b]) => a.localeCompare(b))) {
    const still = cites.filter((c) => (found.get(file) ?? []).includes(c));
    if (still.length > 0) unlinked[file] = still;
  }
  return { unlinked };
}

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

const readParsed = Effect.fnUntraced(function* (path: string, what: string) {
  const fs = yield* Files;
  const text = yield* fs.readText(path).pipe(Effect.mapError(cannot(what)));
  return yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: (e) => new CannotRun({ message: `${what}: ${String(e)}`, cause: e }) });
});

const isObject = (u: unknown): u is Record<string, unknown> => typeof u === "object" && u !== null && !Array.isArray(u);
const strings = (u: unknown): string[] => (Array.isArray(u) ? u.filter((x): x is string => typeof x === "string") : []);

/** The check's input, read from the tree at `root`. */
export const readInput = Effect.fn("daedalus.citations.readInput")(function* (root: string) {
  const fs = yield* Files;
  const tree = (yield* fs.listTree(join(root, MASTER)).pipe(Effect.mapError(cannot(MASTER)))).map((p) => `${MASTER}/${p}`);
  const docs: Doc[] = [];
  for (const path of tree.filter((p) => p.endsWith(".md"))) docs.push({ path, text: yield* fs.readText(join(root, path)).pipe(Effect.mapError(cannot(path))) });
  const readmes = new Set(tree.filter((p) => p.endsWith("/README.md")));
  const records = new Map<string, readonly string[]>();
  for (const e of yield* fs.listEntries(join(root, STANDARDS)).pipe(Effect.mapError(cannot(STANDARDS)))) {
    if (e.isDirectory || !e.name.endsWith(".json") || e.name.endsWith(".schema.json")) continue;
    const r = yield* readParsed(join(root, STANDARDS, e.name), `${STANDARDS}/${e.name}`);
    if (isObject(r) && typeof r.id === "string") records.set(r.id, []);
  }
  // The view shards, turned back into standard -> views. A shard naming a standard with no record is kept, so C3
  // reports the view it names only if that view does not link it; an unknown id is standards-test's S6.
  if (yield* fs.exists(join(root, VIEW_SHARDS))) {
    for (const name of (yield* fs.list(join(root, VIEW_SHARDS)).pipe(Effect.mapError(cannot(VIEW_SHARDS)))).filter((n) => n.endsWith(".json")).sort()) {
      const shard = yield* readParsed(join(root, VIEW_SHARDS, name), `${VIEW_SHARDS}/${name}`);
      if (!isObject(shard) || typeof shard.view !== "string") continue;
      for (const id of strings(shard.standards)) records.set(id, [...(records.get(id) ?? []), shard.view]);
    }
  }
  const layers = (yield* fs.listTree(join(root, LAYERS)).pipe(Effect.mapError(cannot(LAYERS)))).filter((p) => p.endsWith("/references/references.json"));
  for (const p of layers) {
    const file = yield* readParsed(join(root, LAYERS, p), `${LAYERS}/${p}`);
    for (const r of isObject(file) && Array.isArray(file.references) ? file.references : []) {
      if (isObject(r) && typeof r.id === "string") records.set(r.id, strings(r.informs).filter((i) => i.startsWith("view:")).map((i) => i.slice(5)));
    }
  }
  const unlinked: Record<string, string[]> = yield* readKeyedLists(root, LIST, "unlinked", "file");
  return { docs, readmes, records, baseline: { unlinked } } satisfies Input;
});

/** The findings at `root`. */
export const checkCitations = Effect.fn("daedalus.checkCitations")(function* (root: string) {
  return findings(yield* readInput(root));
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const input = yield* readInput(root);
    if (args.includes("--fix")) {
      yield* writeKeyedLists(root, LIST, "unlinked", "file", lowered(input.baseline, foundIn(input.docs)).unlinked);
      console.log(`citations: --fix lowered ${LIST} to the citations still found; it never adds one`);
      return;
    }
    const f = findings(input);
    if (handOver(f, `${input.docs.length} docs and ${input.records.size} records read`)) return;
    if (args.includes("--json")) console.log(JSON.stringify({ findings: f }, null, 2));
    else {
      const listed = Object.values(input.baseline.unlinked).reduce((n, c) => n + c.length, 0);
      console.log(`citations: ${input.docs.length} docs, ${input.records.size} records, ${listed} unlinked citation(s) listed in ${LIST}; ${f.length ? `${f.length} finding(s)` : "pass"}`);
      for (const x of f) console.log(`  ${x}`);
    }
    process.exitCode = f.length ? 1 : 0;
  }));
}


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

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files, writeJson } from "../../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { listAt } from "../where.ts";

export const DIR = listAt("packages/daedalus/src/standard/coverage");
export const LIST = listAt("packages/daedalus/src/standard/coverage.json");
export const STANDARDS = "packages/naive/src/terms/standards";
export const MASTER = "docs/master";
/** The reasons an element may be set aside (15288's tailoring): nothing else counts as a home. */
export const NOT_APPLICABLE = ["out-of-scope", "outside-party", "merged"] as const;
const UNPROVEN = "Coverage unproven";
const SAYS = "Elements of a standard index with no home yet. It may only shrink: give each a home in its index and run --fix (EE-403).";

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

/** An element's parent: its id less the last number after the slash; a top clause has none. Pure. */
export function parentOf(id: string): string | null {
  const slash = id.indexOf("/");
  const path = id.slice(slash + 1);
  const dot = path.lastIndexOf(".");
  return dot < 0 ? null : `${id.slice(0, slash + 1)}${path.slice(0, dot)}`;
}

/** Every finding K1 to K4, sorted. Pure. */
export function findings(input: Input): string[] {
  const out: string[] = [];
  const unhomed = new Set<string>();
  for (const idx of input.indexes) {
    const note = input.records.get(idx.standard);
    if (note === undefined) out.push(`K3 ${idx.standard}: the index names no record in ${STANDARDS}`);
    const ids = new Set<string>();
    for (const e of idx.elements) {
      if (ids.has(e.id)) out.push(`K1 ${e.id}: the id is used twice in ${DIR}/${idx.standard}.json`);
      ids.add(e.id);
    }
    for (const e of idx.elements) {
      const parent = parentOf(e.id);
      if (parent !== null && !ids.has(parent)) out.push(`K1 ${e.id}: its parent ${parent} is not in the index`);
      if (e.home === null) unhomed.add(e.id);
      else if (e.home.kind === "not-applicable") {
        if (!(NOT_APPLICABLE as readonly (string | undefined)[]).includes(e.home.reason)) out.push(`K2 ${e.id}: not-applicable needs a reason from ${NOT_APPLICABLE.join(", ")}, not ${JSON.stringify(e.home.reason)}`);
      } else if (e.home.kind === "view") {
        if (!e.home.ref || !input.views.has(e.home.ref)) out.push(`K3 ${e.id}: its home ${MASTER}/${e.home.ref ?? ""} is not a view folder with a README.md`);
      } else out.push(`K2 ${e.id}: a home is a view or not-applicable, not ${JSON.stringify(e.home.kind)}`);
    }
    if (note !== undefined && !note.includes(UNPROVEN)) {
      const unread = idx.elements.filter((e) => !e.text.startsWith("checked"));
      if (unread.length > 0) out.push(`K4 ${idx.standard}: its record drops "${UNPROVEN}" but ${unread.length} element(s) are not checked against the text, ${unread[0]!.id} first`);
      else if (!idx.signed_off) out.push(`K4 ${idx.standard}: its record drops "${UNPROVEN}" but no person signed the index off (signed_off)`);
    }
  }
  const listed = new Set(input.complete ? [] : input.baseline.unhomed);
  for (const id of unhomed) if (!listed.has(id)) out.push(`K2 ${id}: no home${input.complete ? " (--complete)" : `, and ${LIST} does not list it`}`);
  if (!input.complete) for (const id of input.baseline.unhomed) if (!unhomed.has(id)) out.push(`K2 stale ${id}: listed in ${LIST} but homed or gone; lower the list (--fix)`);
  return out.sort();
}

/** The list with every element no longer unhomed removed; never one added. Pure. */
export function lowered(listed: Baseline, indexes: readonly Index[]): Baseline {
  const unhomed = new Set(indexes.flatMap((i) => i.elements.filter((e) => e.home === null).map((e) => e.id)));
  return { unhomed: listed.unhomed.filter((id) => unhomed.has(id)) };
}

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });
const readParsed = Effect.fnUntraced(function* (path: string, what: string) {
  const fs = yield* Files;
  const text = yield* fs.readText(path).pipe(Effect.mapError(cannot(what)));
  return yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: (e) => new CannotRun({ message: `${what}: ${String(e)}`, cause: e }) });
});
const isObject = (u: unknown): u is Record<string, unknown> => typeof u === "object" && u !== null && !Array.isArray(u);

/** The check's input, read from the tree at `root`. */
export const readInput = Effect.fn("daedalus.coverage.readInput")(function* (root: string, complete: boolean) {
  const fs = yield* Files;
  const views = new Set((yield* fs.listTree(join(root, MASTER)).pipe(Effect.mapError(cannot(MASTER)))).filter((p) => p.endsWith("/README.md")).map((p) => p.slice(0, -"/README.md".length)));
  const records = new Map<string, string>();
  for (const e of yield* fs.listEntries(join(root, STANDARDS)).pipe(Effect.mapError(cannot(STANDARDS)))) {
    if (e.isDirectory || !e.name.endsWith(".json") || e.name.endsWith(".schema.json")) continue;
    const r = yield* readParsed(join(root, STANDARDS, e.name), `${STANDARDS}/${e.name}`);
    if (isObject(r) && typeof r.id === "string") records.set(r.id, typeof r.note === "string" ? r.note : "");
  }
  const indexes: Index[] = [];
  for (const e of yield* fs.listEntries(join(root, DIR)).pipe(Effect.mapError(cannot(DIR)))) {
    if (e.isDirectory || !e.name.endsWith(".json")) continue;
    const r = yield* readParsed(join(root, DIR, e.name), `${DIR}/${e.name}`);
    if (!isObject(r) || typeof r.standard !== "string" || !Array.isArray(r.elements)) return yield* new CannotRun({ message: `${DIR}/${e.name}: not an index (standard, edition, elements)` });
    indexes.push(r as unknown as Index);
  }
  const list = yield* readParsed(join(root, LIST), LIST);
  const unhomed = isObject(list) && Array.isArray(list.unhomed) ? list.unhomed.filter((x): x is string => typeof x === "string") : [];
  return { indexes, records, views, baseline: { unhomed }, complete } satisfies Input;
});

/** The findings at `root`. */
export const checkCoverage = Effect.fn("daedalus.checkCoverage")(function* (root: string, options: { readonly complete: boolean }) {
  return findings(yield* readInput(root, options.complete));
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const input = yield* readInput(root, args.includes("--complete"));
    if (args.includes("--fix")) {
      yield* writeJson(join(root, LIST), { says: SAYS, ...lowered(input.baseline, input.indexes) }).pipe(Effect.mapError(cannot(LIST)));
      console.log(`coverage: --fix lowered ${LIST} to the elements still unhomed; it never adds one`);
      return;
    }
    const f = findings(input);
    if (handOver(f, `${input.indexes.length} standards`)) return;
    if (args.includes("--json")) console.log(JSON.stringify({ findings: f }, null, 2));
    else {
      for (const idx of input.indexes) {
        const homed = idx.elements.filter((e) => e.home !== null).length;
        const single = idx.elements.filter((e) => e.agreement !== "confirmed").length;
        console.log(`coverage: ${idx.standard} ${idx.edition}: ${idx.elements.length} elements, ${homed} homed, ${single} single-source, ${idx.elements.filter((e) => e.text === "not-held").length} not checked against the text`);
      }
      console.log(f.length ? `coverage: ${f.length} finding(s)` : "coverage: pass");
      for (const x of f) console.log(`  ${x}`);
    }
    process.exitCode = f.length ? 1 : 0;
  }));
}

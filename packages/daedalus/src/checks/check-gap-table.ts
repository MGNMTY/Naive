// Checks that every master design view and every registered node kind has a gap table, or is listed without one.
// The table answers the 12 gap questions of EE-341 (docs/master/README.md, "Gap table").
//
//   node packages/daedalus/src/checks/check-gap-table.ts [--json] [--fix]
//
// What it reads:
//   - every view: a folder of docs/master/ named by its id (A0-..., C2-1-...), as `view:<id>` (C2-1 is `view:C2.1`);
//   - every node kind of the venture graph (KINDS in ../engine/kinds/index.ts), as `kind:<id>`;
//   - each view's README.md. A heading whose text holds "Gap table" starts a table. If the heading names a kind in
//     backticks, the table is that kind's; otherwise it is the view's own. The first markdown table under it is read.
//   - a record type built from its schema's lifecycle answers only its own rows, numbered as asked. The other answers
//     are written once, in docs/master/README.md under "Shared gap table for record types", and each counts for a type
//     only while its rule in shared-gap-rows.ts holds for that type;
//   - every page under a view (a Markdown file beside its README), as `page:<view id>/<file>` (EE-485). A page has
//     its own table (a "Gap table" heading that names no kind), or the one line
//     `Gap table: covered by [the view's table](README.md#<anchor>)`. That line does not count on a page that
//     describes behavior (a mermaid sequence or state diagram, a link to a .tla file, a conditions table), nor when
//     the view has no table of its own. A kind's table is read from the README only;
//   - the gap-table/ shards beside this file: `missing`, the subjects that have no table yet, and gap-table-pages/,
//     the pages that do not meet the page rule yet;
//   - the not-built ledger (docs/debt/not-built/), for the owner of each open row.
//
// A table has the header `| # | State | Answer |` and the rows 1 to 12 in order, or a record type's own rows
// in order. Each row's state is one of:
//   answered        the answer holds a markdown link to the section or model that answers it;
//   not applicable  the answer is the reason;
//   open            the row says `not built` in plain text, so check-not-built.ts holds the line to the ledger, and
//                   this check finds the ledger entry for that line.
//
// It fails when a subject has no table and is not listed as missing, a listed subject has a table or no longer
// exists (so the list only shrinks), two tables name one subject, a table names a kind that is not registered, or a
// table breaks the shape above. --fix drops the listed subjects that have a table or are gone, and adds nothing.
// Findings exit 1; a file that cannot be read exits 2.
//
// What it does not prove: that a link answers its question, that a reason is a good one, or that an answered row's
// model holds. A person checks those when the table lands.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { readMembers, writeMembers } from "../baseline-shards.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { nodeKinds } from "../node-kinds.ts";
import { anchorOf, entryId, LEDGER } from "./check-not-built.ts";
import { ownRows, SHARED_HEADING, type OwnRow } from "./shared-gap-rows.ts";
import { designPages, MASTER, tablesIn, viewFolders, type Page, type Subject, type Table } from "./gap-tables.ts";
import { listAt, repository } from "../where.ts";

export { coveringLine, describesBehavior, pageOf, tablesIn, viewId, type Page, type Row, type Subject, type Table } from "./gap-tables.ts";

const root = process.env.EE_ROOT?.replace(/\/?$/, "/") ?? repository();
/** The shrink-only list of subjects with no gap table, one shard per subject under this directory (baseline-shards.ts). */
export const MISSING = listAt("packages/daedalus/src/checks/gap-table");

/** The 12 questions, fixed for every subject (docs/master/README.md). A new one is added for all at once. */
export const QUESTIONS = 12;
export const STATES = ["answered", "not applicable", "open"] as const;
export type RowState = typeof STATES[number];
export const HEADER = ["#", "State", "Answer"] as const;

/** The shrink-only list of pages that do not meet the page rule yet, one shard per page (EE-485). */
export const PAGES_MISSING = listAt("packages/daedalus/src/checks/gap-table-pages");

/** Where the answers every record type shares are written, under SHARED_HEADING. */
const SHARED = `${MASTER}/README.md`;

export interface Missing { readonly says?: string; readonly missing: readonly string[] }

/** True when the line says `not built` outside a code span, which is what check-not-built.ts counts. */
const saysNotBuilt = (line: string): boolean => /\bnot built\b/i.test(line.replace(/`[^`]*`/g, ""));
const hasLink = (text: string): boolean => /\[[^\]]+\]\([^)\s]+\)/.test(text);

/** What is wrong with the row numbers: 1 to 12 for a subject that answers all, each once and in order with every own row for a record type. */
function rowNumberErrors(at: string, rows: readonly number[], own: readonly OwnRow[] | null): string[] {
  const found = rows.map((n) => n || "?").join(", ") || "none";
  if (own === null) return rows.length === QUESTIONS && rows.every((n, i) => n === i + 1) ? [] : [`${at}: the rows must be 1 to ${QUESTIONS} in order, found ${found}`];
  const out = rows.every((n, i) => Number.isInteger(n) && n >= 1 && n <= QUESTIONS && (i === 0 || n > rows[i - 1]!)) ? [] : [`${at}: the rows must be numbers from 1 to ${QUESTIONS}, each once and in order, found ${found}`];
  for (const o of own) if (!rows.includes(o.n)) out.push(`${at}: row ${o.n} is the type's own to answer and is not there, because ${o.why}`);
  return out;
}

/**
 * What one table breaks. `ledger` holds the entry ids of the not-built ledger. `own` holds the rows a record type
 * answers itself, or null for a subject that answers all 12. Pure.
 */
export function tableErrors(t: Table, ledger: ReadonlySet<string>, own: readonly OwnRow[] | null = null): string[] {
  const at = `${t.file} "${t.heading}"`;
  if (t.header.join("|") !== HEADER.join("|")) return [`${at}: the table's header must be | ${HEADER.join(" | ")} |, found | ${t.header.join(" | ")} |`];
  const out: string[] = [];
  out.push(...rowNumberErrors(at, t.rows.map((r) => r.n), own));
  for (const r of t.rows) {
    const row = `${at} row ${r.n}`;
    if (!(STATES as readonly string[]).includes(r.state)) out.push(`${row}: the state must be one of ${STATES.join(", ")}, found "${r.state}"`);
    else if (r.state === "answered" && !hasLink(r.answer)) out.push(`${row}: answered, but the answer has no link to the section or model`);
    else if (r.state === "not applicable" && !r.answer) out.push(`${row}: not applicable, but no reason is given`);
    else if (r.state === "open" && !saysNotBuilt(r.line)) out.push(`${row}: open, but the row does not say what is not built, so it has no owner in ${LEDGER}/`);
    else if (r.state === "open" && !ledger.has(entryId({ file: t.file, anchor: anchorOf(r.line) }))) out.push(`${row}: open, but ${LEDGER}/ has no entry for this line; add one with its owner (check-not-built.ts says how)`);
  }
  return out;
}

/**
 * What the pages break (EE-485). `viewsWithTable` holds the ids of the views whose README has its own table,
 * `listed` the pages listed as not meeting the rule yet. Pure.
 */
export function pageErrors(pages: readonly Page[], viewsWithTable: ReadonlySet<string>, listed: Missing, ledger: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const missing = new Set(listed.missing), all = new Set<string>(pages.map((p) => p.subject));
  for (const p of pages) {
    if (p.tables.length > 1) out.push(`${p.subject}: two gap tables in ${p.file}; keep one`);
    for (const t of p.tables) out.push(...tableErrors(t, ledger));
    const covered = p.tables.length === 0 && p.covering !== null && !p.behavior && viewsWithTable.has(p.view);
    if (p.tables.length === 0 && p.covering !== null && p.behavior) out.push(`${p.subject}: the page describes behavior, so the view's table cannot cover it; give it a gap table of its own`);
    else if (p.tables.length === 0 && p.covering !== null && !covered) out.push(`${p.subject}: the covering line links README.md#${p.covering}, but view ${p.view} has no gap table of its own`);
    else if (p.tables.length === 0 && p.covering === null && !missing.has(p.subject)) out.push(`${p.subject}: no gap table of its own and no covering line. Write one (docs/master/D11-build-readiness/gates-before-work.md, part 2), or list it in ${PAGES_MISSING} until it has one`);
    if (missing.has(p.subject) && (p.tables.length > 0 || covered)) out.push(`${p.subject}: listed in ${PAGES_MISSING} but meets the rule now; remove it (--fix does it)`);
  }
  for (const s of missing) if (!all.has(s)) out.push(`${s}: listed in ${PAGES_MISSING} but no longer exists; remove it (the list only shrinks, --fix does it)`);
  return out;
}

/** The listed pages that still neither meet the rule nor are gone: what --fix keeps. Pure. */
export function pagesKept(pages: readonly Page[], viewsWithTable: ReadonlySet<string>, listed: Missing): string[] {
  const meets = new Map(pages.map((p) => [p.subject as string, p.tables.length > 0 || (p.covering !== null && !p.behavior && viewsWithTable.has(p.view))]));
  return listed.missing.filter((s) => meets.get(s) === false);
}

/** Every finding over the whole repository, pure, so the test can break each rule on a copy. `own` holds, for each
 *  record type the shared table answers for, the rows it still answers itself; a kind that is not there answers all 12. */
export function gapErrors(subjects: readonly Subject[], kinds: readonly string[], tables: readonly Table[], listed: Missing, ledger: ReadonlySet<string>, own: ReadonlyMap<string, readonly OwnRow[]> = new Map()): string[] {
  const out: string[] = [];
  const all = new Set<string>(subjects), known = new Set(kinds), missing = new Set(listed.missing);
  const seen = new Map<string, Table>();
  const ownOf = (s: string): readonly OwnRow[] | null => (s.startsWith("kind:") ? own.get(s.slice(5)) ?? null : null);
  for (const t of tables) {
    const first = seen.get(t.subject);
    if (first) out.push(`${t.subject}: two gap tables, in ${first.file} and ${t.file}; keep one`);
    seen.set(t.subject, t);
    if (t.subject.startsWith("kind:") && !known.has(t.subject.slice(5))) out.push(`${t.file} "${t.heading}": ${t.subject.slice(5)} is not a kind in engine/kinds/index.ts`);
    out.push(...tableErrors(t, ledger, ownOf(t.subject)));
  }
  for (const s of subjects) {
    const rows = ownOf(s);
    if (seen.has(s) || missing.has(s)) continue;
    const owes = rows === null ? "" : `, and the shared answers leave it ${rows.map((r) => `row ${r.n}, because ${r.why}`).join("; ")}`;
    out.push(`${s}: no gap table${owes}. Write one (docs/master/README.md, Gap table), or list it in ${MISSING} until it has one`);
  }
  for (const s of missing) {
    if (!all.has(s)) out.push(`${s}: listed in ${MISSING} but no longer exists; remove it (the list only shrinks, --fix does it)`);
    else if (seen.has(s)) out.push(`${s}: listed in ${MISSING} but has a gap table now; remove it (--fix does it)`);
  }
  return out;
}

/** The one table every record type shares, and what is wrong with it: null when it is missing or broken. Pure. */
export function sharedIn(text: string, ledger: ReadonlySet<string>): { readonly table: Table | null; readonly errors: readonly string[] } {
  const table = tablesIn(SHARED, "", text).find((t) => t.heading === SHARED_HEADING);
  if (!table) return { table: null, errors: [`${SHARED}: no table under "${SHARED_HEADING}", so no shared answer counts`] };
  const errors = tableErrors(table, ledger);
  return { table: errors.length ? null : table, errors };
}

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });

/** The ledger and the shared table as the repository holds them now, and for each record type the rows its own table still
 *  answers beside the shared one: none for any type while the shared table is broken. */
export const sharedNow = Effect.gen(function* () {
  const fs = yield* Files;
  const ledger: ReadonlySet<string> = new Set((yield* fs.list(join(root, LEDGER)).pipe(Effect.mapError(cannot(LEDGER)))).map((f) => f.replace(/\.json$/, "")));
  const { BLOCK_KINDS } = yield* nodeKinds(root);
  // The shared table answers for the record types that are node kinds, so a repository with none owes none.
  if (BLOCK_KINDS.length === 0) return { ledger, table: null, errors: [], own: new Map<string, readonly OwnRow[]>() };
  const { table, errors } = sharedIn(yield* fs.readText(join(root, SHARED)).pipe(Effect.mapError(cannot(SHARED))), ledger);
  const own: ReadonlyMap<string, readonly OwnRow[]> = new Map(table === null ? [] : BLOCK_KINDS.map((k) => [k.id, ownRows(k)]));
  return { ledger, table, errors, own };
});

/** The subjects, the tables and the ledger as the repository holds them now. */
export const checkGapTable = Effect.gen(function* () {
  const fs = yield* Files;
  const listed: Missing = { missing: yield* readMembers(root, MISSING, "missing") };
  const kinds = (yield* nodeKinds(root)).KINDS.map((k) => k.id);
  const pagesListed: Missing = { missing: yield* readMembers(root, PAGES_MISSING, "missing") };
  const subjects: Subject[] = [];
  const tables: Table[] = [];
  for (const { folder, id } of yield* viewFolders(root)) {
    subjects.push(`view:${id}`);
    const file = `${MASTER}/${folder}/README.md`;
    tables.push(...tablesIn(file, id, yield* fs.readText(join(root, file)).pipe(Effect.mapError(cannot(file)))));
  }
  const pages = yield* designPages(root);
  subjects.push(...kinds.map((k): Subject => `kind:${k}`));
  const { ledger, table: shared, errors: sharedErrors, own } = yield* sharedNow;
  const viewsWithTable = new Set(tables.filter((t) => t.subject.startsWith("view:")).map((t) => t.subject.slice(5)));
  return { subjects, kinds, tables, shared, own, listed, pages, pagesListed, viewsWithTable, errors: [...sharedErrors, ...gapErrors(subjects, kinds, tables, listed, ledger, own), ...pageErrors(pages, viewsWithTable, pagesListed, ledger)] };
});

if (import.meta.url === startedAs()) {
  const json = process.argv.includes("--json"), fix = process.argv.includes("--fix");
  await runMain(Effect.gen(function* () {
    const r = yield* checkGapTable;
    const have = new Set<string>(r.tables.map((t) => t.subject)), all = new Set<string>(r.subjects);
    if (fix) {
      const kept = r.listed.missing.filter((s) => all.has(s) && !have.has(s));
      if (kept.length !== r.listed.missing.length) yield* writeMembers(root, MISSING, "missing", kept);
      const keptPages = pagesKept(r.pages, r.viewsWithTable, r.pagesListed);
      if (keptPages.length !== r.pagesListed.missing.length) yield* writeMembers(root, PAGES_MISSING, "missing", keptPages);
      console.log(`gap tables: --fix removed ${r.listed.missing.length - kept.length} from ${MISSING} and ${r.pagesListed.missing.length - keptPages.length} from ${PAGES_MISSING}`);
      return;
    }
    const views = r.subjects.filter((s) => s.startsWith("view:")).length;
    const open = r.tables.flatMap((t) => t.rows).filter((x) => x.state === "open").length;
    const ownPages = r.pages.filter((p) => p.tables.length > 0).length, behavior = r.pages.filter((p) => p.behavior).length;
    if (handOver(r.errors, `${r.subjects.length} subjects and ${r.pages.length} pages under views`)) return;
    if (json) console.log(JSON.stringify({ subjects: r.subjects.length, views, kinds: r.kinds.length, tables: r.tables.map((t) => t.subject), open_rows: open, missing: r.listed.missing.length, pages: r.pages.length, pages_with_table: ownPages, pages_with_behavior: behavior, pages_missing: r.pagesListed.missing.length, errors: r.errors }, null, 2));
    else {
      console.log(`gap tables: ${r.subjects.length} subjects (${views} views, ${r.kinds.length} kinds), ${have.size} with a table (${[...have].join(", ")}), ${open} open rows, ${r.listed.missing.length} listed as missing`);
      console.log(`gap tables: ${r.pages.length} pages under views, ${ownPages} with a table of their own, ${behavior} describe behavior, ${r.pagesListed.missing.length} listed as missing`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    if (r.errors.length) process.exitCode = 1;
  }));
}

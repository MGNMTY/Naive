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
//   - every page under a view (a Markdown file beside its README), as `page:<view id>/<file>` (EE-485). A page has
//     its own table (a "Gap table" heading that names no kind), or the one line
//     `Gap table: covered by [the view's table](README.md#<anchor>)`. That line does not count on a page that
//     describes behavior (a mermaid sequence or state diagram, a link to a .tla file, a conditions table), nor when
//     the view has no table of its own. A kind's table is read from the README only;
//   - the gap-table/ shards beside this file: `missing`, the subjects that have no table yet, and gap-table-pages/,
//     the pages that do not meet the page rule yet;
//   - the not-built ledger (docs/debt/not-built/), for the owner of each open row.
//
// A table has the header `| # | State | Answer |` and the rows 1 to 12 in order. Each row's state is one of:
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
import { CannotRun } from "../../../effect-core/src/errors.ts";
import { VentureFs } from "../../../effect-core/src/fs.ts";
import { readMembers, writeMembers } from "../baseline-shards.ts";
import { describe, runMain } from "../../../effect-core/src/run.ts";
import { KINDS } from "../../../naive/src/engine/kinds/index.ts";
import { anchorOf, entryId, LEDGER } from "./check-not-built.ts";

const root = process.env.EE_ROOT?.replace(/\/?$/, "/") ?? new URL("../../../..", import.meta.url).pathname;
/** The shrink-only list of subjects with no gap table, one shard per subject under this directory (baseline-shards.ts). */
export const MISSING = "packages/daedalus/src/checks/gap-table";
const MASTER = "docs/master";

/** The 12 questions, fixed for every subject (docs/master/README.md). A new one is added for all at once. */
export const QUESTIONS = 12;
export const STATES = ["answered", "not applicable", "open"] as const;
export type RowState = typeof STATES[number];
export const HEADER = ["#", "State", "Answer"] as const;

/** A view is `view:<id>`, a kind `kind:<id>`, a page under a view `page:<view id>/<file>`. */
export type Subject = `view:${string}` | `kind:${string}` | `page:${string}`;
/** The shrink-only list of pages that do not meet the page rule yet, one shard per page (EE-485). */
export const PAGES_MISSING = "packages/daedalus/src/checks/gap-table-pages";

export interface Row { readonly n: number; readonly state: string; readonly answer: string; readonly line: string }
export interface Table { readonly subject: Subject; readonly file: string; readonly heading: string; readonly header: readonly string[]; readonly rows: readonly Row[] }
export interface Missing { readonly says?: string; readonly missing: readonly string[] }

/** The view id of a docs/master folder, or null when the folder is not a view: `C2-1-strategy-...` is `C2.1`. */
export function viewId(folder: string): string | null {
  const m = /^([A-D]\d+(?:-\d+)?)-/.exec(folder);
  return m ? m[1]!.replace("-", ".") : null;
}

const cells = (line: string): string[] => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isRule = (line: string): boolean => /^\|?\s*:?-{3,}/.test(line.trim());
/** True when the line says `not built` outside a code span, which is what check-not-built.ts counts. */
const saysNotBuilt = (line: string): boolean => /\bnot built\b/i.test(line.replace(/`[^`]*`/g, ""));
const hasLink = (text: string): boolean => /\[[^\]]+\]\([^)\s]+\)/.test(text);

/** Every gap table in one view's README. Pure. */
export function tablesIn(file: string, view: string, text: string): Table[] {
  const out: Table[] = [];
  const lines = text.split("\n");
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    const h = fenced ? null : /^#{1,6}\s+(.*)$/.exec(line);
    if (!h || !/gap table/i.test(h[1]!)) continue;
    const kind = /`([^`]+)`/.exec(h[1]!)?.[1];
    const subject: Subject = kind ? `kind:${kind}` : `view:${view}`;
    let j = i + 1;
    while (j < lines.length && !lines[j]!.trim().startsWith("|") && !/^#{1,6}\s/.test(lines[j]!)) j++;
    const isTable = j + 1 < lines.length && lines[j]!.trim().startsWith("|") && isRule(lines[j + 1]!);
    const header = isTable ? cells(lines[j]!) : [];
    const rows: Row[] = [];
    if (isTable) for (j += 2; j < lines.length && lines[j]!.trim().startsWith("|"); j++) {
      const [n = "", state = "", ...rest] = cells(lines[j]!);
      rows.push({ n: Number(n), state, answer: rest.join(" | "), line: lines[j]! });
    }
    out.push({ subject, file, heading: h[1]!.trim(), header, rows });
  }
  return out;
}

/** What one table breaks. `ledger` holds the entry ids of the not-built ledger. Pure. */
export function tableErrors(t: Table, ledger: ReadonlySet<string>): string[] {
  const at = `${t.file} "${t.heading}"`;
  if (t.header.join("|") !== HEADER.join("|")) return [`${at}: the table's header must be | ${HEADER.join(" | ")} |, found | ${t.header.join(" | ")} |`];
  const out: string[] = [];
  if (t.rows.length !== QUESTIONS || t.rows.some((r, i) => r.n !== i + 1)) out.push(`${at}: the rows must be 1 to ${QUESTIONS} in order, found ${t.rows.map((r) => r.n || "?").join(", ") || "none"}`);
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

/** One page under a view (a Markdown file beside the README), as the page rule reads it (EE-485). */
export interface Page {
  readonly subject: Subject;
  readonly file: string;
  /** The id of the view the page sits under. */
  readonly view: string;
  /** True when the page describes behavior, so the view's table cannot cover it. */
  readonly behavior: boolean;
  /** The anchor in the view's README the page's covering line links, or null when it has no such line. */
  readonly covering: string | null;
  /** The page's own tables: every "Gap table" heading that names no kind. More than one is a finding. */
  readonly tables: readonly Table[];
}

/**
 * True when a page describes behavior: a mermaid sequence or state diagram, a link to a TLA+ model file, or a
 * conditions table (a table whose header starts `| Id | Condition |`). Pure.
 */
export function describesBehavior(text: string): boolean {
  let fence: string | null = null;
  for (const line of text.split("\n")) {
    const l = line.trim();
    if (l.startsWith("```")) { fence = fence === null ? l.slice(3).trim() : null; continue; }
    if (fence === "mermaid" && /^(sequenceDiagram|stateDiagram)/.test(l)) return true;
    if (fence !== null) continue;
    if (/\]\([^)\s]*\.tla\)/.test(line)) return true;
    const [first, second] = cells(line);
    if (l.startsWith("|") && first === "Id" && second === "Condition") return true;
  }
  return false;
}

/**
 * The covering line of a page, `Gap table: covered by [the view's table](README.md#<anchor>)`, as the anchor it
 * links; null when the page has none. A line inside a fenced block does not count. Pure.
 */
export function coveringLine(text: string): string | null {
  let fenced = false;
  for (const line of text.split("\n")) {
    if (line.trimStart().startsWith("```")) { fenced = !fenced; continue; }
    const m = fenced ? null : /^Gap table: covered by \[[^\]]+\]\(README\.md#([^)\s]+)\)\.?$/.exec(line.trim());
    if (m) return m[1]!;
  }
  return null;
}

/** One page as the rule reads it. A heading that names a kind in backticks is not the page's table. Pure. */
export function pageOf(file: string, view: string, text: string): Page {
  const subject: Subject = `page:${view}/${file.split("/").pop()!}`;
  const tables = tablesIn(file, view, text).filter((t) => t.subject.startsWith("view:")).map((t) => ({ ...t, subject }));
  return { subject, file, view, behavior: describesBehavior(text), covering: coveringLine(text), tables };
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

/** Every finding over the whole repository, pure, so the test can break each rule on a copy. */
export function gapErrors(subjects: readonly Subject[], kinds: readonly string[], tables: readonly Table[], listed: Missing, ledger: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const all = new Set<string>(subjects), known = new Set(kinds), missing = new Set(listed.missing);
  const seen = new Map<string, Table>();
  for (const t of tables) {
    const first = seen.get(t.subject);
    if (first) out.push(`${t.subject}: two gap tables, in ${first.file} and ${t.file}; keep one`);
    seen.set(t.subject, t);
    if (t.subject.startsWith("kind:") && !known.has(t.subject.slice(5))) out.push(`${t.file} "${t.heading}": ${t.subject.slice(5)} is not a kind in engine/kinds/index.ts`);
    out.push(...tableErrors(t, ledger));
  }
  for (const s of subjects) if (!seen.has(s) && !missing.has(s)) out.push(`${s}: no gap table. Write one (docs/master/README.md, Gap table), or list it in ${MISSING} until it has one`);
  for (const s of missing) {
    if (!all.has(s)) out.push(`${s}: listed in ${MISSING} but no longer exists; remove it (the list only shrinks, --fix does it)`);
    else if (seen.has(s)) out.push(`${s}: listed in ${MISSING} but has a gap table now; remove it (--fix does it)`);
  }
  return out;
}

/** The subjects, the tables and the ledger as the repository holds them now. */
export const checkGapTable = Effect.gen(function* () {
  const fs = yield* VentureFs;
  const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });
  const listed: Missing = { missing: yield* readMembers(root, MISSING, "missing") };
  const folders = (yield* fs.listEntries(join(root, MASTER)).pipe(Effect.mapError(cannot(MASTER)))).filter((e) => e.isDirectory).map((e) => e.name).sort();
  const kinds = KINDS.map((k) => k.id as string);
  const pagesListed: Missing = { missing: yield* readMembers(root, PAGES_MISSING, "missing") };
  const subjects: Subject[] = [];
  const tables: Table[] = [];
  const pages: Page[] = [];
  for (const folder of folders) {
    const id = viewId(folder);
    if (!id) continue;
    subjects.push(`view:${id}`);
    const file = `${MASTER}/${folder}/README.md`;
    const text = yield* fs.readText(join(root, file)).pipe(Effect.mapError(cannot(file)));
    tables.push(...tablesIn(file, id, text));
    const names = (yield* fs.listEntries(join(root, MASTER, folder)).pipe(Effect.mapError(cannot(`${MASTER}/${folder}`)))).filter((e) => !e.isDirectory && e.name.endsWith(".md") && e.name !== "README.md").map((e) => e.name).sort();
    for (const name of names) {
      const page = `${MASTER}/${folder}/${name}`;
      pages.push(pageOf(page, id, yield* fs.readText(join(root, page)).pipe(Effect.mapError(cannot(page)))));
    }
  }
  subjects.push(...kinds.map((k): Subject => `kind:${k}`));
  const ledger = new Set((yield* fs.list(join(root, LEDGER)).pipe(Effect.mapError(cannot(LEDGER)))).map((f) => f.replace(/\.json$/, "")));
  const viewsWithTable = new Set(tables.filter((t) => t.subject.startsWith("view:")).map((t) => t.subject.slice(5)));
  return { subjects, kinds, tables, listed, pages, pagesListed, viewsWithTable, errors: [...gapErrors(subjects, kinds, tables, listed, ledger), ...pageErrors(pages, viewsWithTable, pagesListed, ledger)] };
});

if (import.meta.url === `file://${process.argv[1]}`) {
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
    if (json) console.log(JSON.stringify({ subjects: r.subjects.length, views, kinds: r.kinds.length, tables: r.tables.map((t) => t.subject), open_rows: open, missing: r.listed.missing.length, pages: r.pages.length, pages_with_table: ownPages, pages_with_behavior: behavior, pages_missing: r.pagesListed.missing.length, errors: r.errors }, null, 2));
    else {
      console.log(`gap tables: ${r.subjects.length} subjects (${views} views, ${r.kinds.length} kinds), ${have.size} with a table (${[...have].join(", ")}), ${open} open rows, ${r.listed.missing.length} listed as missing`);
      console.log(`gap tables: ${r.pages.length} pages under views, ${ownPages} with a table of their own, ${behavior} describe behavior, ${r.pagesListed.missing.length} listed as missing`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    if (r.errors.length) process.exitCode = 1;
  }));
}

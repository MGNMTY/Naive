// The gap tables as text: which folders of docs/master/ are views, which pages sit under a view, and the tables a
// README or a page holds (EE-341, EE-485). check-gap-table.ts judges the tables and check-not-built.ts reads the open
// rows of a page from the same walk, so the two never disagree on what a page's table is. Nothing here judges.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { Files } from "../../../kernel/src/ports/fs.ts";
import { describe } from "../../../kernel/src/ports/run.ts";

/** The folder that holds one folder per view. */
export const MASTER = "docs/master";

/** A view is `view:<id>`, a kind `kind:<id>`, a page under a view `page:<view id>/<file>`. */
export type Subject = `view:${string}` | `kind:${string}` | `page:${string}`;

/** One row of a table: `line` is the row as written and `at` its line number in the file, from 1. */
export interface Row { readonly n: number; readonly state: string; readonly answer: string; readonly line: string; readonly at: number }
export interface Table { readonly subject: Subject; readonly file: string; readonly heading: string; readonly header: readonly string[]; readonly rows: readonly Row[] }

/** The view id of a docs/master folder, or null when the folder is not a view: `C2-1-strategy-...` is `C2.1`. */
export function viewId(folder: string): string | null {
  const m = /^([A-D]\d+(?:-\d+)?)-/.exec(folder);
  return m ? m[1]!.replace("-", ".") : null;
}

const cells = (line: string): string[] => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isRule = (line: string): boolean => /^\|?\s*:?-{3,}/.test(line.trim());

/** The kinds one table answers for: those its heading names in backticks, or those of a line `Kinds:` before the table. */
function kindsOf(heading: string, between: readonly string[]): string[] {
  const named = (text: string): string[] => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
  const line = between.find((l) => l.startsWith("Kinds: "));
  return line === undefined ? named(heading).slice(0, 1) : named(line);
}

/**
 * Every gap table in one view's README or one page. Kinds that share their rules share one table, which a line
 * `Kinds:` between the heading and the table names, and each of them gets it as its own. Pure.
 */
export function tablesIn(file: string, view: string, text: string): Table[] {
  const out: Table[] = [];
  const lines = text.split("\n");
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    const h = fenced ? null : /^#{1,6}\s+(.*)$/.exec(line);
    if (!h || !/gap table/i.test(h[1]!)) continue;
    let j = i + 1;
    while (j < lines.length && !lines[j]!.trim().startsWith("|") && !/^#{1,6}\s/.test(lines[j]!)) j++;
    const kinds = kindsOf(h[1]!, lines.slice(i + 1, j));
    const subjects: Subject[] = kinds.length > 0 ? kinds.map((k): Subject => `kind:${k}`) : [`view:${view}`];
    const isTable = j + 1 < lines.length && lines[j]!.trim().startsWith("|") && isRule(lines[j + 1]!);
    const header = isTable ? cells(lines[j]!) : [];
    const rows: Row[] = [];
    if (isTable) for (j += 2; j < lines.length && lines[j]!.trim().startsWith("|"); j++) {
      const [n = "", state = "", ...rest] = cells(lines[j]!);
      rows.push({ n: Number(n), state, answer: rest.join(" | "), line: lines[j]!, at: j + 1 });
    }
    out.push(...subjects.map((subject) => ({ subject, file, heading: h[1]!.trim(), header, rows })));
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
  /** The page's own tables: every table that answers for no kind, or the one its `Kinds:` line shares when it has no other. More than one is a finding. */
  readonly tables: readonly Table[];
  /** The page's tables with a line `Kinds:`. They count for each kind the line names, as a README's table does. */
  readonly kindTables: readonly Table[];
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

/** One page as the rule reads it. A table that answers for kinds is not the page's own. Pure. */
export function pageOf(file: string, view: string, text: string): Page {
  const subject: Subject = `page:${view}/${file.split("/").pop()!}`;
  const all = tablesIn(file, view, text), forKind = (t: Table): boolean => t.subject.startsWith("kind:");
  const covering = coveringLine(text), own = all.filter((t) => !forKind(t)), kindTables = all.filter((t) => forKind(t) && !t.heading.includes("`"));
  // A page about the lifecycles its one shared table answers for has asked the questions of itself too.
  const shared = own.length === 0 && covering === null && new Set(kindTables.map((t) => t.heading)).size === 1 ? kindTables.slice(0, 1) : [];
  return { subject, file, view, behavior: describesBehavior(text), covering, tables: [...own, ...shared].map((t) => ({ ...t, subject })), kindTables };
}

/** The view folders of docs/master/ with the id each names, sorted by folder. */
export const viewFolders = Effect.fnUntraced(function* (root: string): Effect.fn.Return<{ folder: string; id: string }[], CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const entries = yield* fs.listEntries(join(root, MASTER)).pipe(Effect.mapError((e) => new CannotRun({ message: `${MASTER}: ${describe(e)}`, cause: e })));
  return entries.filter((e) => e.isDirectory).map((e) => e.name).sort().flatMap((folder) => {
    const id = viewId(folder);
    return id === null ? [] : [{ folder, id }];
  });
});

/** Every page under a view: a Markdown file beside the view's README, in folder and file order. */
export const designPages = Effect.fnUntraced(function* (root: string): Effect.fn.Return<Page[], CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const out: Page[] = [];
  for (const { folder, id } of yield* viewFolders(root)) {
    const dir = `${MASTER}/${folder}`;
    const entries = yield* fs.listEntries(join(root, dir)).pipe(Effect.mapError((e) => new CannotRun({ message: `${dir}: ${describe(e)}`, cause: e })));
    for (const name of entries.filter((e) => !e.isDirectory && e.name.endsWith(".md") && e.name !== "README.md").map((e) => e.name).sort()) {
      const file = `${dir}/${name}`;
      out.push(pageOf(file, id, yield* fs.readText(join(root, file)).pipe(Effect.mapError((e) => new CannotRun({ message: `${file}: ${describe(e)}`, cause: e })))));
    }
  }
  return out;
});

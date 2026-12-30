// Checks that every master design view opens with a whole header table whose Serves row cites an A0 driver, whose Evidence links resolve, and that no view cites the pre-restructure section numbers.
// It is the "view header" docs gate of D11 (docs/master/D11-build-readiness/README.md, "Rules that were skills", EE-346).
//
//   node packages/daedalus/src/checks/check-view-header.ts [--json] [--fix]
//
// What it reads:
//   - every view: the README.md of a folder of docs/master/ named by its id (readViews in check-design-docs-baseline.ts);
//   - the header table: the first markdown table of the view outside a fenced block, with the header | Field | Value |;
//   - the A0 driver ids: the rows of docs/master/A0-architecture-drivers/README.md that start `| FD<n> |`;
//   - design-docs.json beside this file, the shrink-only exceptions list, through report().
//
// One finding, gate "view-header", subject the view id, for each of:
//   1. a header row missing: a row whose label starts with each of ROWS (no header table at all is one finding);
//   2. a Serves row that cites no A0 driver id (a Serves line under the table instead of a row is still a missing row,
//      and the message says so);
//   3. a markdown link in the Evidence row whose relative target (without its #anchor) does not exist from the view's
//      folder. A path in backticks is not a link and is not read;
//   4. a reference to a section number of the master design before the restructure, outside code spans and fenced
//      blocks: an `s<n>` or `s<n>.<m>` token, `MASTER_DESIGN_<n>`, or "master design section <n>", one per occurrence.
//      An `s<n>` the view itself names in the first cell of a table row is the view's own id for a step, not a section.
//
// Findings beyond the counts listed in design-docs.json exit 1, and so does a count that went down until --fix lowers
// it; a file that cannot be read exits 2.
//
// What it does not prove: that a cited driver is the right one, that evidence supports the view, or that a reference
// the narrow patterns do not match is current. A person checks those when the view lands.

import { posix } from "node:path";
import { Effect } from "effect";
import { Files } from "../../../effect-base/src/fs.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { MASTER, readViews, report, root, type Finding, type View } from "./check-design-docs-baseline.ts";

export const GATE = "view-header";
/** The header rows every view carries, by the start of the row's label. */
export const ROWS = ["Viewpoint", "Layer", "Platform", "Stage", "Verification method", "Evidence", "Encoded as schema", "Implemented", "Sources", "Fold pass", "Serves"] as const;
const A0 = "A0";

export interface HeaderRow { readonly label: string; readonly value: string; readonly line: number }
export interface Header { readonly line: number; readonly rows: readonly HeaderRow[] }

const cells = (line: string): string[] => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const isRule = (line: string): boolean => /^\|?\s*:?-{3,}/.test(line.trim());
const isFence = (line: string): boolean => line.trimStart().startsWith("```");
const unbold = (s: string): string => s.replace(/\*\*/g, "").trim();

/** The view's header table, or null when its first table outside a fence is not | Field | Value |. Line numbers count from 1. Pure. */
export function headerOf(text: string): Header | null {
  const lines = text.split("\n");
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (isFence(line)) { fenced = !fenced; continue; }
    if (fenced || !line.trim().startsWith("|") || !isRule(lines[i + 1] ?? "")) continue;
    const head = cells(line).map(unbold);
    if (head[0] !== "Field" || head[1] !== "Value") return null;
    const rows: HeaderRow[] = [];
    for (let j = i + 2; j < lines.length && lines[j]!.trim().startsWith("|"); j++) {
      const [label = "", ...rest] = cells(lines[j]!);
      rows.push({ label: unbold(label), value: rest.join(" | "), line: j + 1 });
    }
    return { line: i + 1, rows };
  }
  return null;
}

/** The driver ids A0 defines: every row that starts `| FD<n> |`. Pure. */
export function driversIn(a0: string): Set<string> {
  return new Set([...a0.matchAll(/^\|\s*(FD\d+)\s*\|/gm)].map((m) => m[1]!));
}

/** The relative targets of the markdown links in one cell, each without its #anchor; outside links and bare anchors are left out. Pure. */
export function linkTargets(value: string): string[] {
  const out: string[] = [];
  const links = value.replace(/\[[^\]]*\]\([^)]*\)|`[^`]*`/g, (m) => (m.startsWith("[") ? m : ""));
  for (const m of links.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = m[1]!.replace(/#.*$/, "");
    if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("/")) continue;
    out.push(target);
  }
  return out;
}

/** A link target as a repository path, from the view's folder. Pure. */
export function resolveFrom(folder: string, target: string): string {
  let t = target;
  try { t = decodeURIComponent(target); } catch { /* a malformed escape is read as written */ }
  return posix.normalize(posix.join(MASTER, folder, t)).replace(/\/$/, "");
}

const OLD = /\bs\d+(?:\.\d+)*\b|MASTER_DESIGN_\d+|\b[Mm]aster [Dd]esign section \d+/g;

/** Each reference to an old section number outside code spans and fences, by line (from 1). Pure. */
export function oldReferences(text: string): { readonly line: number; readonly token: string }[] {
  const lines = text.split("\n");
  let fenced = false;
  const own = new Set<string>();
  for (const line of lines) {
    if (isFence(line)) { fenced = !fenced; continue; }
    const first = !fenced && line.trim().startsWith("|") ? cells(line)[0] : undefined;
    if (first && /^s\d+$/.test(first)) own.add(first);
  }
  const out: { line: number; token: string }[] = [];
  fenced = false;
  lines.forEach((line, i) => {
    if (isFence(line)) { fenced = !fenced; return; }
    if (fenced) return;
    for (const m of line.replace(/`[^`]*`/g, "").matchAll(OLD)) {
      const token = m[0]!;
      if (!own.has(token)) out.push({ line: i + 1, token });
    }
  });
  return out;
}

/** The lines that write Serves outside the header table ("**Serves:**", "Serves driver:"), by line (from 1). Pure. */
function servesLines(text: string): number[] {
  return text.split("\n").flatMap((l, i) => (/^\s*(\*\*)?Serves\b[^:|]*:/.test(l) ? [i + 1] : []));
}

/**
 * Every finding of the gate for one view. `drivers` holds A0's driver ids; `exists` holds the repository paths that
 * exist among the view's Evidence link targets. Pure, so the test can break each rule on a copy.
 */
export function viewFindings(view: View, drivers: ReadonlySet<string>, exists: ReadonlySet<string>): Finding[] {
  const out: Finding[] = [];
  const at = (message: string): void => { out.push({ gate: GATE, subject: view.id, message: `${view.file}: ${message}` }); };
  const header = headerOf(view.text);
  if (!header) at("no header table: the first table under the title must be | Field | Value | with the rows " + ROWS.join(", "));
  else {
    const row = (name: string) => header.rows.find((r) => r.label.toLowerCase().startsWith(name.toLowerCase()));
    for (const name of ROWS) {
      if (row(name)) continue;
      let why = "";
      if (name === "Serves") {
        const under = servesLines(view.text);
        const near = header.rows.find((r) => /^drivers?\b|driver served/i.test(r.label));
        if (under.length) why = `; Serves is written as a line under the table (line ${under.join(", ")}), not as a header row`;
        else if (near) why = `; the header has a "${near.label}" row, which is not read as Serves`;
      }
      at(`header row "${name}" is missing${why}`);
    }
    const serves = row("Serves");
    if (serves) {
      const cited = [...serves.value.matchAll(/\bFD\d+\b/g)].map((m) => m[0]);
      if (!cited.some((id) => drivers.has(id))) {
        const unknown = cited.length ? ` (${[...new Set(cited)].join(", ")} ${cited.length === 1 ? "is" : "are"} not in A0)` : "";
        at(`the Serves row (line ${serves.line}) cites no A0 driver id${unknown}; cite one of ${[...drivers].join(", ")}`);
      }
    }
    const evidence = row("Evidence");
    if (evidence) for (const target of linkTargets(evidence.value)) {
      if (!exists.has(resolveFrom(view.folder, target))) at(`the Evidence link ${target} (line ${evidence.line}) does not resolve from ${MASTER}/${view.folder}/`);
    }
  }
  for (const r of oldReferences(view.text)) at(`line ${r.line} cites "${r.token}", a section number of the master design before the restructure; cite the view and its section`);
  return out;
}

/** Every view's findings as the repository holds them now. */
export const checkViewHeader = Effect.fn("checkViewHeader")(function* () {
  const fs = yield* Files;
  const views = yield* readViews();
  const drivers = driversIn(views.find((v) => v.id === A0)?.text ?? "");
  const findings: Finding[] = [];
  for (const view of views) {
    const header = headerOf(view.text);
    const evidence = header?.rows.find((r) => r.label.toLowerCase().startsWith("evidence"));
    const exists = new Set<string>();
    for (const target of evidence ? linkTargets(evidence.value) : []) {
      const path = resolveFrom(view.folder, target);
      if (yield* fs.exists(posix.join(root, path))) exists.add(path);
    }
    findings.push(...viewFindings(view, drivers, exists));
  }
  return { views: views.length, drivers: [...drivers], findings };
});

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const r = yield* checkViewHeader();
    const out = yield* report("view header", [GATE], r.findings, process.argv);
    for (const line of out.lines) console.log(line);
    process.exitCode = out.code;
  }));
}

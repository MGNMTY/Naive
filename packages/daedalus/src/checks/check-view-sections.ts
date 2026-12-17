// Checks that every master design view has the 13 sections of C2.8 section 10.2, each with text under it, or is listed as missing them.
// It is the 13-section view check (EE-355, docs/master/C2-8-it-apqc-8-0/README.md section 10.2).
//
//   node packages/daedalus/src/checks/check-view-sections.ts [--json] [--fix]
//
// How a section is recognised (SECTIONS, the one table):
//   - section 1, the header, is the view's header table (headerOf in check-view-header.ts, which checks its rows);
//   - every other section is a level 2 or 3 heading outside a fenced block whose text, after an optional number
//     ("7.", "10.2", "a."), is the section's heading in any case, maybe plural, alone or followed by ":" or " (":
//     "## 7. Runtime view: a founder signs" and "## Runtime views" are the runtime view; "## Design tools" is not the
//     design section and "## Modelsx" is not the models section;
//   - a section holds text when a line under it, before the next heading of its level or above, is neither blank nor
//     a heading. A heading with nothing under it is a miss marked empty.
//
// view-sections.json, beside this file, lists per view id the sections it lacked when the list was written. It may
// only shrink: a miss it does not list exits 1, and so does a listed section that is now present, until --fix lowers
// the list. --fix never adds a miss. A file that cannot be read exits 2.
//
// What it does not prove: that a section answers its question, says "not applicable" with a reason, or names an owner
// for open work. A person reads that when the view lands.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../naive/src/core/effect/errors.ts";
import { readJson, writeJson } from "../../../naive/src/core/effect/fs.ts";
import { describe, runMain } from "../../../naive/src/core/effect/run.ts";
import { readViews, root, type View } from "./check-design-docs-baseline.ts";
import { headerOf } from "./check-view-header.ts";

export const LIST = "packages/daedalus/src/checks/view-sections.json";

/** The 13 sections, in order. `heading` is the text a view's heading starts with; null is the header table. */
export const SECTIONS = [
  { id: "header", heading: null },
  { id: "stakeholders", heading: "Stakeholders and concerns" },
  { id: "design", heading: "Design" },
  { id: "partition", heading: "Partition" },
  { id: "interfaces", heading: "Interfaces" },
  { id: "records", heading: "Records and kinds" },
  { id: "runtime", heading: "Runtime view" },
  { id: "models", heading: "Models" },
  { id: "quality", heading: "Quality" },
  { id: "standards", heading: "Standards" },
  { id: "decisions", heading: "Decisions" },
  { id: "gap", heading: "Gap table" },
  { id: "open-work", heading: "Open work" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

/** A section a view lacks, or holds with no text under it (`empty`). */
export interface Miss { readonly view: string; readonly section: SectionId; readonly empty: boolean; readonly message: string }

/** view-sections.json: per view id, the sections it lacked when the list was written. */
export interface Listed { readonly says?: string; readonly missing: Readonly<Record<string, readonly string[]>> }

const isFence = (line: string): boolean => line.trimStart().startsWith("```");
const HEADING = /^(#{2,3})\s+(?:(?:\d+(?:\.\d+)*|[a-z])\.?\s+)?(.*)$/;

/** True when `title` is `heading`, in any case, maybe plural, alone or followed by ":" or " (". Pure. */
const names = (title: string, heading: string): boolean => {
  const t = title.toLowerCase(), h = heading.toLowerCase();
  if (!t.startsWith(h)) return false;
  const rest = t.slice(h.length).replace(/^s\b/, "");
  return rest === "" || rest.startsWith(":") || rest.startsWith(" (");
};

/** Every section the table names that the view lacks or leaves empty, in table order. Pure. */
export function sectionMisses(view: View): Miss[] {
  const lines = view.text.split("\n");
  const found = new Map<SectionId, boolean>();
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (isFence(line)) { fenced = !fenced; continue; }
    const m = fenced ? null : HEADING.exec(line);
    if (!m) continue;
    const section = SECTIONS.find((s) => s.heading !== null && names(m[2]!.trim(), s.heading));
    if (!section) continue;
    const level = m[1]!.length;
    let text = false;
    let inner = false;
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j]!;
      if (isFence(l)) { inner = !inner; text = true; continue; }
      const h = inner ? null : /^(#+)\s/.exec(l);
      if (h && h[1]!.length <= level) break;
      if (!h && l.trim()) { text = true; break; }
    }
    found.set(section.id, (found.get(section.id) ?? false) || text);
  }
  const out: Miss[] = [];
  for (const s of SECTIONS) {
    if (s.heading === null) {
      if (!headerOf(view.text)) out.push({ view: view.id, section: s.id, empty: false, message: `${view.file}: no header table (section 1): the first table must be | Field | Value |` });
      continue;
    }
    const has = found.get(s.id);
    if (has === true) continue;
    const empty = has === false;
    out.push({ view: view.id, section: s.id, empty, message: `${view.file}: ${empty ? `the "${s.heading}" section has no text under it` : `no "${s.heading}" section (a level 2 or 3 heading "${s.heading}", alone or followed by ":" or " (")`}` });
  }
  return out;
}

const listedOf = (listed: Listed, view: string): readonly string[] => listed.missing[view] ?? [];

/** The misses the list does not name, and the list's lines whose section is now present. Pure. */
export function compareMisses(misses: readonly Miss[], listed: Listed): string[] {
  const out: string[] = [];
  const have = new Set(misses.map((m) => `${m.view} ${m.section}`));
  for (const m of misses) {
    if (!listedOf(listed, m.view).includes(m.section)) out.push(`${m.view} ${m.section}: new, not listed in ${LIST}; add the section: ${m.message}`);
  }
  for (const [view, sections] of Object.entries(listed.missing)) {
    for (const section of sections) {
      if (!have.has(`${view} ${section}`)) out.push(`${view} ${section}: listed in ${LIST} but now present; lower the list (it only shrinks, --fix does it)`);
    }
  }
  return out;
}

/** The list with every line that is no longer missing removed; never a line added. Pure. */
export function lowerList(misses: readonly Miss[], listed: Listed): Listed {
  const have = new Set(misses.map((m) => `${m.view} ${m.section}`));
  const missing: Record<string, string[]> = {};
  for (const view of Object.keys(listed.missing).sort()) {
    const kept = listedOf(listed, view).filter((s) => have.has(`${view} ${s}`));
    if (kept.length) missing[view] = kept;
  }
  return { ...listed, missing };
}

const cannot = (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${LIST}: ${describe(e)}`, cause: e });

/** Every view's misses as the repository holds them now, against the list. */
export const checkViewSections = Effect.fn("checkViewSections")(function* () {
  const views = yield* readViews();
  const listed = (yield* readJson(join(root, LIST)).pipe(Effect.mapError(cannot))) as Listed;
  const misses = views.flatMap(sectionMisses);
  return { views: views.length, misses, listed, errors: compareMisses(misses, listed) };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const r = yield* checkViewSections();
    if (process.argv.includes("--fix")) {
      yield* writeJson(join(root, LIST), lowerList(r.misses, r.listed)).pipe(Effect.mapError(cannot));
      console.log(`view sections: --fix lowered ${LIST} to what was found; it never adds a miss`);
      return;
    }
    if (process.argv.includes("--json")) console.log(JSON.stringify({ views: r.views, misses: r.misses.length, errors: r.errors }, null, 2));
    else {
      console.log(`view sections: ${r.views} views, ${r.misses.length} sections missing or empty; ${r.errors.length ? "new or stale lines below" : `all listed in ${LIST}`}`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    process.exitCode = r.errors.length ? 1 : 0;
  }));
}

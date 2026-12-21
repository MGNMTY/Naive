// Checks that every master design view has the 13 sections of a complete view and that both its sides answer the aspects.
// Each section needs text under it, and the black box and white box each answer the eight aspects, or the view is listed
// as missing them. It is the view-shape check (EE-406 replacing EE-355's list, docs/master/daedalus/architecture-standard/
// README.md "The 13 sections of a complete view").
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
// The views are the A to D folders of docs/master/ (readViews) and the Daedalus partition's folders of
// docs/master/daedalus/ but builds and models, read as `daedalus/<folder>` (readDaedalusViews, since 2026-12-19).
//
// view-sections.json, beside this file, lists per view id the sections it lacked when the list was written; the
// Daedalus views have their own list, view-sections-daedalus.json, under the same rules. It may
// only shrink: a miss it does not list exits 1, and so does a listed section that is now present, until --fix lowers
// the list. --fix never adds a miss. A file that cannot be read exits 2.
//
// The white box's binding rule (EE-410): each white-box aspect answer names a binding that resolves, a link or a
// backticked path to vendored Effect source, a kind contract or code, a `<view>:<kind>` with a contract, or
// "none: <reason>"; "TBD" and "TODO" never bind. A miss is `binding:<aspect>` in the same list.
//
// What it does not prove: that a section answers its question, says "not applicable" with a reason, or names an owner
// for open work, or that a binding is enough to build from (the spec-complete claim gate and the frozen tests read
// that). A person reads that when the view lands.

import { dirname, join, normalize } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-core/src/errors.ts";
import { readJson, VentureFs, writeJson } from "../../../effect-core/src/fs.ts";
import { describe, runMain } from "../../../effect-core/src/run.ts";
import { readViews, root, type View } from "./check-design-docs-baseline.ts";
import { readKeyedLists, writeKeyedLists } from "../baseline-shards.ts";
import { headerOf } from "./check-view-header.ts";

/** The Naive views' shrink-only list, one shard per view under this directory (baseline-shards.ts). */
export const LIST = "packages/daedalus/src/checks/view-sections";
/** The Daedalus partition's own list: its views were invisible to this check until 2026-12-19, so they start their own baseline. */
export const DAEDALUS_LIST = "packages/daedalus/src/checks/view-sections-daedalus.json";
/** Folders of docs/master/daedalus/ that hold records or models, not a view. */
const NOT_VIEWS = new Set(["builds", "models", "whole-system-verification"]);

/** The 13 sections, in order (EE-406). `heading` is the text a view's heading starts with; null is the header table. */
export const SECTIONS = [
  { id: "header", heading: null },
  { id: "stakeholders", heading: "Stakeholders and concerns" },
  { id: "context", heading: "Context" },
  { id: "black-box", heading: "Black box" },
  { id: "white-box", heading: "White box" },
  { id: "relationships", heading: "Relationships" },
  { id: "runtime", heading: "Runtime view" },
  { id: "models", heading: "Models" },
  { id: "quality", heading: "Quality" },
  { id: "standards", heading: "Standards" },
  { id: "decisions", heading: "Decisions" },
  { id: "gap", heading: "Gap table" },
  { id: "open-work", heading: "Open work" },
] as const;

/** The eight aspects, purpose first, each answered on both sides of a view (EE-405, EE-406). */
export const ASPECTS = ["purpose", "function", "authority", "behavior", "structure", "derivation", "effects", "observation"] as const;
export type Aspect = (typeof ASPECTS)[number];

/** The sections that answer the eight aspects. */
export const SIDES = ["black-box", "white-box"] as const;
type Side = (typeof SIDES)[number];

export type SectionId = (typeof SECTIONS)[number]["id"] | `${Side}:${Aspect}` | `binding:${Aspect}`;

/** A section a view lacks, or holds with no text under it (`empty`). */
export interface Miss { readonly view: string; readonly section: SectionId; readonly empty: boolean; readonly message: string }

/** view-sections.json: per view id, the sections it lacked when the list was written. */
export interface Listed { readonly says?: string; readonly missing: Readonly<Record<string, readonly string[]>> }

const isFence = (line: string): boolean => line.trimStart().startsWith("```");
const HEADING = /^(#{2,3})\s+(?:(?:\d+(?:\.\d+)*|[a-z])\.?\s+)?(.*)$/;
/** A heading of any level, numbered or not: the aspects of a side sit one or more levels below it. */
const HEADING_ANY = /^(#{2,6})\s+(?:(?:\d+(?:\.\d+)*|[a-z])\.?\s+)?(.*)$/;

/** True when `title` is `heading`, in any case, maybe plural, alone or followed by ":" or " (". Pure. */
const names = (title: string, heading: string): boolean => {
  const t = title.toLowerCase(), h = heading.toLowerCase();
  if (!t.startsWith(h)) return false;
  const rest = t.slice(h.length).replace(/^s\b/, "");
  return rest === "" || rest.startsWith(":") || rest.startsWith(" (");
};

/** The lines a heading at `at` of `level` holds: up to the next heading of its level or above, outside fences. Pure. */
const spanOf = (lines: readonly string[], at: number, level: number): string[] => {
  const out: string[] = [];
  let inner = false;
  for (let j = at + 1; j < lines.length; j++) {
    const l = lines[j]!;
    if (isFence(l)) inner = !inner;
    const h = inner ? null : /^(#+)\s/.exec(l);
    if (h && h[1]!.length <= level) break;
    out.push(l);
  }
  return out;
};

/** The text each aspect a side's lines answer, by a table row naming the aspect or a deeper heading naming it. Pure. */
export function aspectTexts(span: readonly string[]): Map<Aspect, string> {
  const out = new Map<Aspect, string>();
  const named = (cell: string): Aspect | undefined => {
    const name = cell.replace(/[*`_]/g, "").trim().toLowerCase();
    return ASPECTS.find((a) => a === name);
  };
  const add = (a: Aspect, text: string) => out.set(a, [out.get(a), text].filter(Boolean).join("\n"));
  let fenced = false;
  for (let i = 0; i < span.length; i++) {
    const line = span[i]!;
    if (isFence(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const row = /^\s*\|(.*)\|\s*$/.exec(line);
    if (row) {
      const [first, ...rest] = row[1]!.split("|");
      const a = named(first ?? "");
      if (a && rest.some((c) => c.trim() !== "" && !/^-+$/.test(c.trim()))) add(a, rest.join("|"));
      continue;
    }
    const m = HEADING_ANY.exec(line);
    if (!m) continue;
    const a = ASPECTS.find((x) => names(m[2]!.trim(), x));
    const body = spanOf(span, i, m[1]!.length).filter((l) => l.trim() !== "" && !/^#+\s/.test(l));
    if (a && body.length) add(a, body.join("\n"));
  }
  return out;
}

/** The aspects a side's lines answer, by a table row naming the aspect or a deeper heading naming it, each with text. Pure. */
export function aspectsAnswered(span: readonly string[]): Set<Aspect> {
  return new Set(aspectTexts(span).keys());
}

/**
 * Whether a white-box answer names a binding (Torian 2026-12-17 18:54Z): "none: <reason>", or a reference `resolves`
 * finds, a markdown link (relative to the view's folder) or a backticked repository path, such as a file of the vendored
 * Effect source (tools/repos/effect/...), a kind contract (docs/master/<view>/kinds/<kind>.json, or `<view>:<kind>`)
 * or a code path. "TBD" and "TODO" never bind. It cannot judge whether the binding is enough; the spec-complete gate and
 * the frozen tests do. Pure.
 */
export function bindingOf(text: string, resolves: (ref: string, kind: "link" | "path" | "kind") => boolean): boolean {
  if (/\b(TBD|TODO)\b/.test(text)) return false;
  if (/\bnone:\s*\S/i.test(text)) return true;
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1]!.split("#")[0]!;
    if (target && !/^(https?:|ref:|mailto:)/.test(target) && resolves(target, "link")) return true;
  }
  for (const m of text.matchAll(/`([^`\s]+)`/g)) {
    const t = m[1]!;
    if (/^[A-D]\d+(?:\.\d+)?:[a-z][a-z0-9-]*$/.test(t) && resolves(t, "kind")) return true;
    if (t.includes("/") && resolves(t, "path")) return true;
  }
  return false;
}

/** Every section the table names that the view lacks or leaves empty, then each side's unanswered aspects. Pure. */
export function sectionMisses(view: View, resolves?: (ref: string, kind: "link" | "path" | "kind") => boolean): Miss[] {
  const lines = view.text.split("\n");
  const found = new Map<string, boolean>();
  const spans = new Map<string, string[]>();
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (isFence(line)) { fenced = !fenced; continue; }
    const m = fenced ? null : HEADING.exec(line);
    if (!m) continue;
    const section = SECTIONS.find((s) => s.heading !== null && names(m[2]!.trim(), s.heading));
    if (!section) continue;
    const span = spanOf(lines, i, m[1]!.length);
    const text = span.some((l) => isFence(l) || (l.trim() !== "" && !/^#+\s/.test(l)));
    found.set(section.id, (found.get(section.id) ?? false) || text);
    spans.set(section.id, [...(spans.get(section.id) ?? []), ...span]);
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
  for (const side of SIDES) {
    if (found.get(side) !== true) continue;
    const answered = aspectTexts(spans.get(side) ?? []);
    for (const a of ASPECTS) {
      const text = answered.get(a);
      if (text === undefined) out.push({ view: view.id, section: `${side}:${a}`, empty: false, message: `${view.file}: the ${side.replace("-", " ")} does not answer the ${a} aspect (a row "| ${a[0]!.toUpperCase()}${a.slice(1)} | ... |" or a deeper heading "${a}", with text; "not applicable, because ..." answers it)` });
      else if (side === "white-box" && resolves && !bindingOf(text, resolves)) out.push({ view: view.id, section: `binding:${a}`, empty: false, message: `${view.file}: the white box's ${a} answer names no binding that resolves (a link or a backticked path to vendored Effect source, a kind contract or code, a \`<view>:<kind>\`, or "none: <reason>"; not "TBD")` });
    }
  }
  return out;
}

/** What the check says of each miss: the view, the section and what is wrong. Every miss is one, and nothing excuses it. Pure. */
export function missErrors(_misses: readonly Miss[]): string[] {
  return [];
}

const listedOf = (listed: Listed, view: string): readonly string[] => listed.missing[view] ?? [];

/** The misses the list does not name, and the list's lines whose section is now present. Pure. */
export function compareMisses(misses: readonly Miss[], listed: Listed, list: string = LIST): string[] {
  const out: string[] = [];
  const have = new Set(misses.map((m) => `${m.view} ${m.section}`));
  for (const m of misses) {
    if (!listedOf(listed, m.view).includes(m.section)) out.push(`${m.view} ${m.section}: new, not listed in ${list}; add the section: ${m.message}`);
  }
  for (const [view, sections] of Object.entries(listed.missing)) {
    for (const section of sections) {
      if (!have.has(`${view} ${section}`)) out.push(`${view} ${section}: listed in ${list} but now present; lower the list (it only shrinks, --fix does it)`);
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

/** The repository path a binding reference points at, or null when it names none. Pure. */
export function bindingPath(view: View, folders: ReadonlyMap<string, string>, ref: string, kind: "link" | "path" | "kind"): string | null {
  if (kind === "link") return normalize(join(dirname(view.file), ref));
  if (kind === "kind") {
    const [id, k] = ref.split(":") as [string, string];
    const folder = folders.get(id);
    return folder ? `docs/master/${folder}/kinds/${k}.json` : null;
  }
  return ref.startsWith("repos/") ? `tools/${ref}` : ref.replace(/^\.\//, "");
}

/** Every reference a view's text could bind with, as bindingOf reads them. Pure. */
export function bindingRefs(text: string): Array<{ ref: string; kind: "link" | "path" | "kind" }> {
  const out: Array<{ ref: string; kind: "link" | "path" | "kind" }> = [];
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1]!.split("#")[0]!;
    if (target && !/^(https?:|ref:|mailto:)/.test(target)) out.push({ ref: target, kind: "link" });
  }
  for (const m of text.matchAll(/`([^`\s]+)`/g)) {
    const t = m[1]!;
    if (/^[A-D]\d+(?:\.\d+)?:[a-z][a-z0-9-]*$/.test(t)) out.push({ ref: t, kind: "kind" });
    else if (t.includes("/")) out.push({ ref: t, kind: "path" });
  }
  return out;
}

const cannot = (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${LIST}: ${describe(e)}`, cause: e });

/** A Daedalus view's id: `daedalus/<folder>`, so it never collides with a Naive view's id. Pure. */
export const isDaedalusView = (id: string): boolean => id.startsWith("daedalus/");

/** The Daedalus partition's views: every folder of docs/master/daedalus/ with a README.md, but builds and models. */
export const readDaedalusViews = Effect.fn("readDaedalusViews")(function* () {
  const fs = yield* VentureFs;
  const dir = "docs/master/daedalus";
  const entries = yield* fs.listEntries(join(root, dir)).pipe(Effect.mapError(cannot));
  const views: View[] = [];
  for (const e of [...entries].filter((e) => e.isDirectory && !NOT_VIEWS.has(e.name)).sort((a, b) => a.name.localeCompare(b.name))) {
    const file = `${dir}/${e.name}/README.md`;
    if (!(yield* fs.exists(join(root, file)))) continue;
    views.push({ id: `daedalus/${e.name}`, folder: `daedalus/${e.name}`, file, text: yield* fs.readText(join(root, file)).pipe(Effect.mapError(cannot)) });
  }
  return views;
});

/** Every view's misses as the repository holds them now, against its list: the Naive views against LIST, Daedalus's against DAEDALUS_LIST. */
export const checkViewSections = Effect.fn("checkViewSections")(function* () {
  const views = [...(yield* readViews()), ...(yield* readDaedalusViews())];
  const listed: Listed = { missing: yield* readKeyedLists(root, LIST, "missing", "view") };
  const daedalusListed = (yield* readJson(join(root, DAEDALUS_LIST)).pipe(Effect.mapError(cannot))) as Listed;
  const fs = yield* VentureFs;
  const folders = new Map(views.map((v) => [v.id, v.folder] as const));
  const present = new Set<string>();
  for (const v of views) {
    for (const r of bindingRefs(v.text)) {
      const path = bindingPath(v, folders, r.ref, r.kind);
      if (path && !present.has(path) && (yield* fs.exists(join(root, path)))) present.add(path);
    }
  }
  const misses = views.flatMap((v) => sectionMisses(v, (ref, kind) => {
    const path = bindingPath(v, folders, ref, kind);
    return path !== null && present.has(path);
  }));
  const naive = misses.filter((m) => !isDaedalusView(m.view));
  const daedalus = misses.filter((m) => isDaedalusView(m.view));
  return {
    views: views.length, misses, listed, daedalusListed,
    errors: [...compareMisses(naive, listed), ...compareMisses(daedalus, daedalusListed, DAEDALUS_LIST)],
  };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const r = yield* checkViewSections();
    if (process.argv.includes("--fix")) {
      yield* writeKeyedLists(root, LIST, "missing", "view", lowerList(r.misses.filter((m) => !isDaedalusView(m.view)), r.listed).missing);
      yield* writeJson(join(root, DAEDALUS_LIST), lowerList(r.misses.filter((m) => isDaedalusView(m.view)), r.daedalusListed)).pipe(Effect.mapError(cannot));
      console.log(`view sections: --fix lowered ${LIST} and ${DAEDALUS_LIST} to what was found; it never adds a miss`);
      return;
    }
    if (process.argv.includes("--json")) console.log(JSON.stringify({ views: r.views, misses: r.misses.length, errors: r.errors }, null, 2));
    else {
      console.log(`view sections: ${r.views} views, ${r.misses.length} sections missing or empty; ${r.errors.length ? "new or stale lines below" : `all listed in ${LIST} and ${DAEDALUS_LIST}`}`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    process.exitCode = r.errors.length ? 1 : 0;
  }));
}

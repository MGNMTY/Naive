// Finds the D11 docs gates that read the words of the master design and the READMEs: platform word, binding terms and B concepts bound (EE-346).
// docs/master/D11-build-readiness/README.md, "Rules that were skills (EE-346)", states each gate in one line. This
// module holds the rules as pure functions and one Effect, textFindings, that reads what they need. It has no entry
// block: check-design-docs.ts runs it with the model gates and holds the findings to design-docs.json, whose
// shrink-only counts are compared by check-design-docs-baseline.ts.
//
// Every gate skips fenced code blocks and inline code spans unless its rule says otherwise. One finding per
// occurrence.
//
//   platform-word     every view README under docs/master/ and every tracked README.md outside tools/repos/, node_modules,
//                     dist and dot folders. A "platform" or "platforms" in prose fails unless the word just before it
//                     (only spaces between, a trailing 's dropped) is capitalized and is not a common word that is
//                     capitalized only because it starts a sentence (COMMON below): "the Naive platform", "the
//                     Effect platform", "Naive platform's", "the GitHub platform" pass; "the platform", "a web
//                     platform", "The platform" fail. The header label "Platform (MDA, relative)", link targets,
//                     URLs, the word in quotes on its own (a mention of the word, as in this gate's own line in
//                     D11), and the word inside a path or a compound ("packages/platform/", "cross-platform") do not
//                     count. Subject: the file's repository path.
//   binding-terms     B and C views. Fails on an inline code span whose head identifier (before a dot or a call) is an
//                     Effect module name (a span ending in a file extension is a file, not a module), read from the
//                     vendored source (the .ts files of
//                     tools/repos/effect/packages/effect/src and of each of its folders but internal, so a new module counts
//                     without a change here); on an inline code span that is a file path; and on a fenced block
//                     tagged ts, typescript or tsx. Link targets do not count. Subject: the view id.
//   b-concepts-bound  D11 says "a B17 noun a B view defines that no D view binds and D1's gap list does not name".
//                     B17's catalog does not yet record which view defines a noun (not built), so the gate works at
//                     the grain the docs hold today, the B view: each B view must be cited, as a link to its folder or
//                     as its bare id, on a D view's "**Binds:**" line (or a header-table row labelled Binds), or in the
//                     first column of the table under D1's heading "B to D coverage". One finding per B view neither
//                     names. Subject: the B view id.
//
// What it does not prove: that a qualified "platform" names the right thing, that a cited B view is bound in full,
// or that a B view's prose holds no Effect term outside a code span. A person reads those.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe } from "../../../effect-base/src/run.ts";
import { type Finding, readViews, root, type View, viewId } from "./check-design-docs-baseline.ts";
import { INSTALLED } from "../where.ts";

export const TEXT_GATES = ["platform-word", "binding-terms", "b-concepts-bound"] as const;
export const EFFECT_SRC = "tools/repos/effect/packages/effect/src";
export const D1_COVERAGE = "B to D coverage";

/** One line of a markdown file outside its fenced blocks, with its 1-based number. */
interface Line { readonly n: number; readonly text: string }
/** A fenced block's opening line and its info string's first word. */
interface Fence { readonly n: number; readonly tag: string }

/** The lines outside fenced blocks, and each fenced block's tag. Pure. */
export function split(text: string): { lines: Line[]; fences: Fence[] } {
  const lines: Line[] = [], fences: Fence[] = [];
  let open: string | null = null;
  text.split("\n").forEach((line, i) => {
    const m = /^\s*(`{3,}|~{3,})\s*([^\s`]*)/.exec(line);
    if (open === null && m) { open = m[1]!; fences.push({ n: i + 1, tag: m[2]!.toLowerCase() }); return; }
    if (open !== null) { if (m && m[1]!.startsWith(open) && !m[2]) open = null; return; }
    lines.push({ n: i + 1, text: line });
  });
  return { lines, fences };
}

const SPAN = /(`+)([\s\S]*?[^`])\1(?!`)/g;
/** The inline code spans of one line. Pure. */
export const spansOf = (line: string): string[] => [...line.matchAll(SPAN)].map((m) => m[2]!.trim());
/** A line with its link targets, reference definitions, autolinks and URLs taken out. Pure. */
export const withoutTargets = (line: string): string =>
  line.replace(/^\s*\[[^\]]+\]:\s*\S+.*$/, "").replace(/\]\([^)]*\)/g, "]").replace(/<[a-z]+:[^>\s]*>/gi, "").replace(/\bhttps?:\/\/\S+/gi, "");
/** A line as prose: no code spans, no link targets. Pure. */
export const proseOf = (line: string): string => withoutTargets(line).replace(SPAN, (m) => " ".repeat(m.length));

const excerpt = (line: string, at: number): string => {
  const from = Math.max(0, at - 40), to = Math.min(line.length, at + 40);
  return `${from > 0 ? "..." : ""}${line.slice(from, to).trim()}${to < line.length ? "..." : ""}`;
};

// ---- platform-word -------------------------------------------------------------------------------------------

/** Words capitalized only because they start a sentence or a cell, so they do not qualify "platform". */
export const COMMON = new Set(["the", "a", "an", "this", "that", "these", "those", "our", "its", "their", "your", "my", "his", "her",
  "each", "every", "one", "any", "no", "some", "which", "what", "whose", "same", "own", "new", "shared", "hosted", "web", "target",
  "other", "another", "common", "single", "whole", "base", "outside", "inside", "both", "either", "neither", "all", "many", "most"]);
export const HEADER_LABEL = "Platform (MDA, relative)";
const PLATFORM = /(?<![\w\-/.])platforms?(?![\w\-/]|\.\w)/gi;

/** True when the word before "platform" qualifies it: a capitalized proper noun, not a common word. Pure. */
export function qualifies(before: string): boolean {
  const m = /(\S+)\s+$/.exec(before);
  if (!m) return false;
  const word = m[1]!.replace(/^[[*_"“(]+/, "").replace(/[\]*_"”]+$/, "").replace(/['’]s$/, "");
  return /^[A-Z][A-Za-z0-9+]*$/.test(word) && !COMMON.has(word.toLowerCase());
}

/** True when the word stands in quotes on its own, a mention of the word ("platform") and not a use. Pure. */
export const quoted = (line: string, at: number, length: number): boolean => /["“]/.test(line[at - 1] ?? "") && /["”]/.test(line[at + length] ?? "");

/** Every bare "platform" in one markdown file. Pure. */
export function platformFindings(file: string, text: string): Finding[] {
  const out: Finding[] = [];
  for (const { n, text: line } of split(text).lines) {
    const prose = proseOf(line).split(HEADER_LABEL).join(" ".repeat(HEADER_LABEL.length));
    for (const m of prose.matchAll(PLATFORM)) {
      if (quoted(prose, m.index, m[0].length) || qualifies(prose.slice(0, m.index))) continue;
      out.push({ gate: "platform-word", subject: file, message: `${file}:${n}: a bare "${m[0]}"; name whose (the Naive platform, the Effect platform, a named tool's): ${excerpt(prose, m.index)}` });
    }
  }
  return out;
}

// ---- binding-terms -------------------------------------------------------------------------------------------

const PATH_EXT = /\.(?:ts|tsx|mts|cts|js|mjs|cjs|json|jsonl|tla|cfg|lean|md|ya?ml|sh|py|sql)$/;
/** True when a code span is a file path. Pure. */
export const isPath = (span: string): boolean => /^(?:\.{0,2}\/)?(?:packages|scripts|src)\//.test(span) || (span.includes("/") && PATH_EXT.test(span));
/** The identifier a code span starts with, when the span is that identifier, a member of it or a call. Pure. */
export const headOf = (span: string): string | null => /^([A-Za-z_$][\w$]*)(?:$|[.(<])/.exec(span)?.[1] ?? null;
export const TS_TAGS = new Set(["ts", "typescript", "tsx"]);
/** True for a B or C view id. */
export const isBOrC = (id: string): boolean => /^[BC]/.test(id);

/** Every Effect module name, file path and TypeScript block in one B or C view. `modules` holds Effect's module names. Pure. */
export function bindingFindings(view: { readonly id: string; readonly file: string; readonly text: string }, modules: ReadonlySet<string>): Finding[] {
  const out: Finding[] = [];
  const at = (n: number, what: string): Finding => ({ gate: "binding-terms", subject: view.id, message: `${view.file}:${n}: ${what}; a B or C view names the concept, and a D view binds it` });
  const { lines, fences } = split(view.text);
  for (const { n, text } of lines) for (const span of spansOf(withoutTargets(text))) {
    const head = PATH_EXT.test(span) ? null : headOf(span);
    if (head && modules.has(head)) out.push(at(n, `\`${span}\` names the Effect module ${head}`));
    else if (isPath(span)) out.push(at(n, `\`${span}\` is a file path`));
  }
  for (const f of fences) if (TS_TAGS.has(f.tag)) out.push(at(f.n, `a fenced ${f.tag} block`));
  return out;
}

/** Effect's module names from the names of its source files. `files` are paths under src. Pure. */
export function moduleNames(files: readonly string[]): Set<string> {
  const out = new Set<string>();
  for (const f of files) {
    const parts = f.split("/");
    if (parts.includes("internal") || parts.length > 3 || (parts.length === 3 && parts[0] !== "unstable")) continue;
    const name = /^([A-Za-z_$][\w$]*)\.ts$/.exec(parts.at(-1)!)?.[1];
    if (name && name !== "index") out.add(name);
  }
  return out;
}

// ---- b-concepts-bound ----------------------------------------------------------------------------------------

/** The view ids a piece of text cites: bare ids as whole words, and the folders its links point to. Pure. */
export function citedIds(text: string): Set<string> {
  const out = new Set<string>();
  for (const m of text.matchAll(/\]\(([^)]*)\)/g)) for (const seg of m[1]!.split("/")) { const id = viewId(seg); if (id) out.add(id); }
  for (const m of text.replace(/\]\([^)]*\)/g, "]").matchAll(/(?<![\w.])([A-D]\d+(?:\.\d+)?)(?![\w]|\.[A-Za-z])/g)) out.add(m[1]!);
  return out;
}

/** What one D view's Binds line, or its header row labelled Binds, cites. Pure. */
export function bindsOf(text: string): Set<string> {
  const out = new Set<string>();
  for (const { text: line } of split(text).lines) {
    const row = /^\s*\|\s*Binds\s*\|(.*)$/i.exec(line);
    const bold = /\*\*Binds:?\*\*:?(.*)$/.exec(line);
    const part = row ? row[1]! : bold ? bold[1]!.split(/\*\*[^*]+:\*\*/)[0]! : null;
    if (part !== null) for (const id of citedIds(part)) out.add(id);
  }
  return out;
}

/** What the first column of the first table under D1's "B to D coverage" heading cites. Pure. */
export function coverageOf(text: string): Set<string> {
  const out = new Set<string>();
  const lines = split(text).lines.map((l) => l.text);
  const start = lines.findIndex((l) => /^#{1,6}\s/.test(l) && l.includes(D1_COVERAGE));
  if (start < 0) return out;
  let i = start + 1;
  while (i < lines.length && !lines[i]!.trim().startsWith("|") && !/^#{1,6}\s/.test(lines[i]!)) i++;
  for (i += 2; i < lines.length && lines[i]!.trim().startsWith("|"); i++) {
    const first = lines[i]!.trim().replace(/^\|/, "").split("|")[0] ?? "";
    for (const id of citedIds(first)) out.add(id);
  }
  return out;
}

/** One finding per B view that no D view's Binds names and D1's coverage table does not list. Pure. */
export function unboundFindings(views: readonly { readonly id: string; readonly text: string }[]): Finding[] {
  const bound = new Set<string>();
  for (const v of views) if (v.id.startsWith("D")) for (const id of bindsOf(v.text)) bound.add(id);
  const d1 = views.find((v) => v.id === "D1");
  if (d1) for (const id of coverageOf(d1.text)) bound.add(id);
  return views.filter((v) => v.id.startsWith("B") && !bound.has(v.id)).map((v) => ({
    gate: "b-concepts-bound", subject: v.id,
    message: `${v.id}: no D view's Binds line cites it and D1's "${D1_COVERAGE}" table does not list it; bind it in a D view or name its gap in D1`,
  }));
}

// ---- reading the repository ----------------------------------------------------------------------------------

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });

/** True for a README.md path the platform-word gate reads. Pure. */
export const isScopedReadme = (path: string): boolean => {
  const parts = path.split("/");
  return parts.at(-1) === "README.md" && !path.startsWith("tools/repos/") && !parts.slice(0, -1).some((p) => p.startsWith(".") || p === "node_modules" || p === "dist");
};

/** Every tracked README.md the platform-word gate reads, by repository path. */
export const readmePaths = Effect.fn("readmePaths")(function* () {
  const r = yield* runProcess({ feature: "design-docs text gates", command: "git", args: ["ls-files", "-z", "--", "*README.md"], cwd: root }).pipe(Effect.mapError(cannot("git ls-files")));
  if (r.status !== 0) return yield* new CannotRun({ message: `git ls-files: ${r.stderr.trim()}` });
  return r.stdout.split("\0").filter(isScopedReadme).sort();
});

/** Effect's module names, from the file names of the vendored source. */
export const effectModules = Effect.fn("effectModules")(function* () {
  const fs = yield* Files;
  const files = (yield* fs.listTree(join(root, EFFECT_SRC)).pipe(Effect.mapError(cannot(EFFECT_SRC)))).map((f) => f.split("\\").join("/"));
  const names = moduleNames(files);
  // Another repository need not vendor Effect, and then no module name stands for a platform word there.
  if (INSTALLED && names.size === 0) return names;
  if (!names.size) return yield* new CannotRun({ message: `${EFFECT_SRC}: no module files; is the vendored source there?` });
  return names;
});

/** Every finding of the three text gates over the repository. */
export const textFindings = Effect.fn("textFindings")(function* () {
  const fs = yield* Files;
  const views: View[] = yield* readViews();
  const modules = yield* effectModules();
  const texts = new Map<string, string>(views.map((v) => [v.file, v.text]));
  for (const file of yield* readmePaths()) if (!texts.has(file)) texts.set(file, yield* fs.readText(join(root, file)).pipe(Effect.mapError(cannot(file))));
  const findings: Finding[] = [];
  for (const [file, text] of [...texts].sort(([a], [b]) => a.localeCompare(b))) findings.push(...platformFindings(file, text));
  for (const v of views) if (isBOrC(v.id)) findings.push(...bindingFindings(v, modules));
  findings.push(...unboundFindings(views));
  return findings;
});

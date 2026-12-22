// Holds the three D11 docs gates that tie views to their models: runtime view, bug paths and model pins (EE-346).
// docs/master/D11-build-readiness/README.md, "Rules that were skills", lists them; check-design-docs.ts runs these
// with the text gates and compares the findings with design-docs.json through check-design-docs-baseline.ts.
//
// What it reads: every view's README.md (readViews), every .cfg under a `models/` folder of docs/master, and each
// model folder's README.md. A model is a folder directly under the `models/` folder of a folder of docs/master, so
// the tree says which view a model belongs to; a config's subject is its path below the model's own folder's parent
// ("build/cached.cfg", "plugin-setup/decision/Decision.cfg"), which is the same whichever view holds the model.
//
//   runtime-view  A view with a gap table for a kind (tablesIn, a subject `kind:<id>`) has a heading holding
//                 "Runtime view", at any level and outside fences, or a line that starts `No run:` and gives the
//                 reason. One finding per view without either; subject the view id.
//   bug-paths     A config a view names, on a clause that says it breaks, fails, violates, is a bug or has a
//                 counterexample or error, is a bug config. Each bug config is named inside a Runtime view section
//                 of some view: from a heading holding "Runtime view" ("### 8.8 Runtime views: ..." counts) to the
//                 next heading of the same or a higher level. A config no view names at all is a finding too, since
//                 nobody said whether it holds or breaks. Subject the config's path.
//   model-pins    Every model folder has a README.md with at least one pinned claim on code, a link
//                 `[text](path/to/code.ts#L3-L9)` that doc-pins.ts's findPins reads and that points outside any
//                 model folder. One finding per model without one; subject `models/<model>`.
//
// What counts as a name. A token ending in `.cfg`; or a config's base name without `.cfg` ("vp-noguard",
// "BugAnswerAnyReply") as a whole word, when that name has a hyphen or a capital inside it. Plain words ("stale",
// "Design", "memory") stand for a config only with `.cfg`, since prose uses them for other things, or, when
// lowercase, as the first word of a table row ("| noguard (no entry guard) | ... breaks |"), where a view lists its
// configs; a capitalized first cell ("| Role |", "| Decision |") is a noun of the view, not a config.
//
// How a name resolves to a config. A name with a folder ("metric/MetricBreachStored.cfg",
// "../models/version-pin/vp-design.cfg") is the config at that path. A bare base name is the one config with that
// name; when models share it ("fresh.cfg" is in decision/ and need/), it is the one whose folder the same line
// names as `models/<folder>`, else the one whose folder the view names anywhere, else all of them.
//
// How a clause says a config breaks. Each name gets the text from the last `;`, sentence end or table cell rule
// before it to the next `;` or sentence end after it, never past another config's name. "no error" in it does not
// count. Names joined only by "and", "or" or commas share one clause, so in "noguard.cfg and noreturn.cfg fail"
// both fail.
//
// What it cannot tell apart: a bug said in another sentence than the name ("Bug path, as below: ... cached.cfg"
// is read; "It breaks." on the next line is not); configs with one base name in models the view never names; a
// config named only in a file other than a view's README.md (docs/master/README.md, a model's own report).
// It does not read whether a `No run:` reason is a schema, a catalog or a pure function, or that its worked example
// is there. Stale pins (a pinned line that changed and was not confirmed) stay check-docs-claims.ts's job: this
// check only finds the models that have no pin for it to hold.
//
// Pure rules, so the test breaks each on a copy; one Effect reads the repository.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { VentureFs } from "../../../kernel/src/ports/fs.ts";
import { describe } from "../../../kernel/src/ports/run.ts";
import { MASTER, readViews, root, type Finding, type View } from "./check-design-docs-baseline.ts";
import { tablesIn } from "./check-gap-table.ts";
import { findPins } from "./doc-pins.ts";
import { readAllPartitionViews } from "./check-view-sections.ts";

export const MODEL_GATES = ["runtime-view", "bug-paths", "model-pins"] as const;
/** The folder a model folder sits in, inside its view's folder. */
export const MODELS = "models";

const HEADING = /^(#{1,6})\s+(.*)$/;
const RUNTIME = /runtime view/i;
const FENCE = /^\s*(```|~~~)/;

/** For each line of a view, whether it is outside a fence and, if a heading, its level and text. Pure. */
function headings(text: string): { level: number; title: string; inFence: boolean }[] {
  let fenced = false;
  return text.split("\n").map((line) => {
    if (FENCE.test(line)) { fenced = !fenced; return { level: 0, title: "", inFence: true }; }
    const h = fenced ? null : HEADING.exec(line);
    return { level: h ? h[1]!.length : 0, title: h ? h[2]!.trim() : "", inFence: fenced };
  });
}

/** For each line of a view, true when it lies in a Runtime view section, the heading included. Pure. */
export function runtimeLines(text: string): boolean[] {
  let open = 0; // the open Runtime view section's heading level, 0 when none
  return headings(text).map(({ level, title }) => {
    if (level && open && level <= open) open = 0;
    if (level && RUNTIME.test(title)) open = level;
    return open > 0;
  });
}

/** True when the view has a Runtime view heading or a `No run:` line with its reason, outside fences. Pure. */
export function hasRuntimeView(text: string): boolean {
  const lines = text.split("\n");
  return headings(text).some((h, i) => (h.level > 0 && RUNTIME.test(h.title)) || (!h.inFence && /^No run:\s*\S/.test(lines[i]!.trimStart())));
}

/** runtime-view: the views whose gap tables name a kind and that have neither a Runtime view nor a `No run:` line. Pure. */
export function runtimeViewFindings(views: readonly View[]): Finding[] {
  const out: Finding[] = [];
  for (const v of views) {
    const kinds = tablesIn(v.file, v.id, v.text).filter((t) => t.subject.startsWith("kind:")).map((t) => t.subject.slice(5));
    if (!kinds.length || hasRuntimeView(v.text)) continue;
    out.push({ gate: "runtime-view", subject: v.id, message: `${v.file}: its gap table names the kind${kinds.length === 1 ? "" : "s"} ${kinds.join(", ")}, but it has no Runtime view section and no "No run:" line giving the reason (a schema, a catalog or a pure function) with its worked example` });
  }
  return out;
}

const baseName = (p: string): string => p.slice(p.lastIndexOf("/") + 1);
const dirName = (p: string): string => p.slice(0, Math.max(0, p.lastIndexOf("/")));
const NAME = /[\w./-]*[\w-]\.cfg\b/g;
const FOLDER = /models\/([\w./-]+)/g;
const BUG = /break|fail|violat|bug|counterexample|error/i;
const NO_BUG = /\bno (?:errors?|counterexamples?|violations?)\b/gi;
const LEFT = /;|\||\.\s/g;
const RIGHT = /;|\.\s/;
const JOINS = /^[\s`,()]*(?:and|or)?[\s`,()]*$/i;

const folderNamed = (dir: string, folders: readonly string[]): boolean => folders.some((f) => f === dir || f.startsWith(`${dir}/`) || dir.startsWith(`${f}/`));
const foldersIn = (text: string): string[] => [...text.matchAll(FOLDER)].map((m) => m[1]!.replace(/[.,)]+$/, ""));

/** The configs a name in a view stands for; see the header for the order. `cfgs` are paths under the models folder. Pure. */
export function resolveName(name: string, line: string, viewText: string, cfgs: readonly string[]): string[] {
  const tail = name.replace(/^.*?models\//, "").replace(/^(?:\.\.?\/)+/, "");
  if (tail.includes("/")) {
    const exact = cfgs.filter((c) => c === tail || c.endsWith(`/${tail}`));
    if (exact.length) return exact;
  }
  const same = cfgs.filter((c) => baseName(c) === baseName(tail));
  if (same.length <= 1) return same;
  for (const folders of [foldersIn(line), foldersIn(viewText)]) {
    const kept = same.filter((c) => folderNamed(dirName(c), folders));
    if (kept.length) return kept;
  }
  return same;
}

/** One name of a config in a view: which configs it stands for, its line, and what the line says of it. */
export interface Mention { readonly cfgs: readonly string[]; readonly file: string; readonly line: number; readonly inRuntime: boolean; readonly bug: boolean }

const stemOf = (cfg: string): string => baseName(cfg).replace(/\.cfg$/, "");
/** The base names without `.cfg` that stand for a config as a whole word: those with a hyphen or a capital inside. Pure. */
export function distinctStems(cfgs: readonly string[]): string[] {
  return [...new Set(cfgs.map(stemOf))].filter((s) => /-|[a-z][A-Z]/.test(s)).sort();
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
interface Finder { readonly stems: RegExp | null; readonly all: ReadonlySet<string> }
const finders = new WeakMap<readonly string[], Finder>();
/** A stem as a whole word, not inside a path and not followed by an extension (`.cfg` is NAME's, `.tla` a module). */
function finderOf(cfgs: readonly string[]): Finder {
  let f = finders.get(cfgs);
  if (!f) {
    const stems = distinctStems(cfgs).sort((a, b) => b.length - a.length).map(escape);
    f = { stems: stems.length ? new RegExp(`(?<![\\w./-])(?:${stems.join("|")})(?![\\w/-]|\\.\\w)`, "g") : null, all: new Set(cfgs.map(stemOf)) };
    finders.set(cfgs, f);
  }
  return f;
}

interface Name { readonly name: string; readonly start: number; readonly end: number }
/** The names on one line: `.cfg` tokens, distinct stems, and a table row's first cell when it starts with a lowercase stem. */
function namesIn(line: string, finder: Finder): Name[] {
  const hit = (m: RegExpMatchArray, cfg: string): Name => ({ name: m[0] + cfg, start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  const all = [...[...line.matchAll(NAME)].map((m) => hit(m, "")), ...(finder.stems ? [...line.matchAll(finder.stems)].map((m) => hit(m, ".cfg")) : [])];
  const cell = /^(\s*\|\s*`?\[?)([\w-]+)(?=[`\]\s(|])/.exec(line);
  if (cell && /^[a-z]/.test(cell[2]!) && finder.all.has(cell[2]!) && !all.some((n) => n.start === cell[1]!.length)) all.push({ name: `${cell[2]!}.cfg`, start: cell[1]!.length, end: cell[0].length });
  return all.sort((a, b) => a.start - b.start);
}

/** The clause of each name on one line, as the header says, with "no error" taken out. `cfgs` are paths under the models folder. Pure. */
export function clauses(line: string, cfgs: readonly string[] = []): { name: string; clause: string }[] {
  const names = namesIn(line, finderOf(cfgs));
  // A list of names joined only by "and", "or" or commas shares one clause: the first one's left, the last one's right.
  const joins = names.map((n, i) => i + 1 < names.length && JOINS.test(line.slice(n.end, names[i + 1]!.start)));
  const out: string[] = [];
  for (let i = 0; i < names.length;) {
    let j = i;
    while (joins[j]) j++;
    const before = line.slice(i ? names[i - 1]!.end : 0, names[i]!.start);
    const after = line.slice(names[j]!.end, j + 1 < names.length ? names[j + 1]!.start : line.length);
    const cut = [...before.matchAll(LEFT)].pop();
    const stop = RIGHT.exec(after);
    const clause = (cut ? before.slice((cut.index ?? 0) + cut[0].length) : before) + (stop ? after.slice(0, stop.index) : after);
    for (; i <= j; i++) out.push(clause);
  }
  return names.map((n, i) => ({ name: n.name, clause: out[i]!.replace(NO_BUG, "") }));
}

/** Every name of a config in the views, resolved. Pure. */
export function mentions(views: readonly View[], cfgs: readonly string[]): Mention[] {
  const out: Mention[] = [];
  for (const v of views) {
    const runtime = runtimeLines(v.text);
    v.text.split("\n").forEach((line, i) => {
      for (const { name, clause } of clauses(line, cfgs)) {
        const hit = resolveName(name, line, v.text, cfgs);
        if (hit.length) out.push({ cfgs: hit, file: v.file, line: i + 1, inRuntime: runtime[i]!, bug: BUG.test(clause) });
      }
    });
  }
  return out;
}

/** Where one config sits, for a message: its model's folder when `dirs` names it, else the subject on its own. Pure. */
const where = (cfg: string, dirs: ReadonlyMap<string, string>): string => {
  const model = cfg.slice(0, cfg.indexOf("/"));
  const dir = dirs.get(model);
  return dir === undefined ? `${MODELS}/${cfg}` : `${dir}${cfg.slice(model.length)}`;
};

/**
 * bug-paths: bug configs no Runtime view names, and configs no view names. `cfgs` are paths under a model's own
 * folder's parent (`build/cached.cfg`), and `dirs` says where each model folder sits, for the message. Pure.
 */
export function bugPathFindings(views: readonly View[], cfgs: readonly string[], dirs: ReadonlyMap<string, string> = new Map()): Finding[] {
  const all = mentions(views, cfgs);
  const out: Finding[] = [];
  for (const cfg of [...cfgs].sort()) {
    const of = all.filter((m) => m.cfgs.includes(cfg));
    if (!of.length) {
      out.push({ gate: "bug-paths", subject: cfg, message: `${where(cfg, dirs)}: no view names it, so nobody said whether it holds or breaks; name it in the view it checks` });
      continue;
    }
    const bug = of.find((m) => m.bug);
    if (bug && !of.some((m) => m.inRuntime)) out.push({ gate: "bug-paths", subject: cfg, message: `${where(cfg, dirs)}: a bug config (${bug.file}:${bug.line} says it breaks), but no Runtime view section names it; walk its bug path as a scenario` });
  }
  return out;
}

/** One model folder, where it sits, and its README.md text, null when it has none. */
export interface Model { readonly model: string; readonly dir: string; readonly readme: string | null }

/** model-pins: the model folders whose README.md pins no code lines. A pin into docs/master names design, not code. Pure. */
export function modelPinFindings(models: readonly Model[]): Finding[] {
  const out: Finding[] = [];
  for (const m of models) {
    const doc = `${m.dir}/README.md`;
    const pins = m.readme === null ? [] : findPins(doc, m.readme).filter((p) => !p.target.startsWith(`${MASTER}/`));
    if (pins.length) continue;
    out.push({ gate: "model-pins", subject: `${MODELS}/${m.model}`, message: m.readme === null
      ? `${doc}: missing; write it with a pinned claim for each action, [text](path/to/code.ts#L3-L9), so check-docs-claims holds the code to the model`
      : `${doc}: pins no code lines; add a pinned claim for each action, [text](path/to/code.ts#L3-L9), so check-docs-claims holds the code to the model` });
  }
  return out;
}

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });

/**
 * Every model folder, by repository path: a folder directly under the `models/` folder of a folder of docs/master.
 * The tree is the list, so a model moved from one view to another needs no change here (EE-361).
 */
export const modelFolders = Effect.fn("modelFolders")(function* () {
  const fs = yield* VentureFs;
  const out: string[] = [];
  for (const view of (yield* fs.listEntries(join(root, MASTER)).pipe(Effect.mapError(cannot(MASTER)))).filter((e) => e.isDirectory)) {
    const dir = `${MASTER}/${view.name}/${MODELS}`;
    if (!(yield* fs.exists(join(root, dir)))) continue;
    for (const e of (yield* fs.listEntries(join(root, dir)).pipe(Effect.mapError(cannot(dir)))).filter((e) => e.isDirectory)) out.push(`${dir}/${e.name}`);
  }
  return out.sort();
});

/** The three gates' findings over the repository as it is now. */
export const modelFindings = Effect.fn("modelFindings")(function* () {
  const fs = yield* VentureFs;
  const views = yield* readViews();
  // A partition's view (Daedalus's, the kernel's) names the configs of its own models, so it counts for the bug-path
  // gate; the other gates read the A to D views only.
  const named = [...views, ...(yield* readAllPartitionViews())];
  const cfgs: string[] = [];
  const models: Model[] = [];
  for (const dir of yield* modelFolders()) {
    const model = dir.slice(dir.lastIndexOf("/") + 1);
    for (const p of (yield* fs.listTree(join(root, dir)).pipe(Effect.mapError(cannot(dir)))).filter((p) => p.endsWith(".cfg"))) cfgs.push(`${model}/${p}`);
    const file = `${dir}/README.md`;
    const readme = (yield* fs.exists(join(root, file))) ? yield* fs.readText(join(root, file)).pipe(Effect.mapError(cannot(file))) : null;
    models.push({ model, dir, readme });
  }
  const dirs = new Map(models.map((m) => [m.model, m.dir]));
  return [...runtimeViewFindings(views), ...bugPathFindings(named, cfgs, dirs), ...modelPinFindings(models)];
});

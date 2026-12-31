// Runs Daedalus's design checks on one draft, wherever the file sits, before it is shown or opened as a pull request (EE-527).
// The checks on docs/master read only docs/master, so a draft kept anywhere else was never checked. This command holds
// no rule of its own: it hands the draft's text to the rules those checks already use.
//
//   node packages/daedalus/src/checks/check-draft.ts <file> [--as <view>] [--page] [--json]
//   node packages/daedalus/src/checks/check-draft.ts --all [--findings]
//
//   --all        every design draft in the repository (EE-762): each page of docs/master that differs from the commit
//                this branch left main at. A view's README meets every rule below that its view owes. A page beside it
//                meets those that --page leaves, all but sections and header. A page deeper down, such as a model's own
//                note, or outside a view meets the rules for any text: runtime view, platform word and binding terms.
//                A page main already holds has had its reading, and the checks on docs/master go on holding it.
//                The output says how many pages that was.
//   --as <view>  the view the draft lands in: its id (B9), its folder of docs/master, or daedalus/<folder>. A new
//                view's folder name works too. Links are read from there. Without it, links are not checked, and the
//                output says so.
//   --page       the draft is one page beside a view's README, not a whole view, so it owes the page's rules only.
//
// A draft is a design, so it links the running code it describes: a *.design.ts module whose groundwork is there
// (check-groundwork.ts). A file main already holds, word for word, is not a new design and is excused, and the
// output says so; change one word of it and it is one. The eight aspect tests a design does not have yet are named, not failed.
//
// Rules, by the check each comes from: running code (check-groundwork.ts), sections (check-view-sections.ts), header (check-view-header.ts), gap table
// (check-gap-table.ts), runtime view (check-design-docs-models.ts), platform word and binding terms
// (check-design-docs-text.ts). An open row in a gap table needs an owner in the not-built ledger once it lands; a
// draft's open rows are counted, not failed.
//
// Findings exit 1; a file or a view that cannot be read exits 2.
//
// What it does not prove: that an answer is right or whole. It finds a section with no text, never a wrong one.

import { join, relative, resolve } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { Process } from "../../../effect-base/src/process.ts";
import { FINDINGS_FLAG, findingsLine, type Found } from "../../../effect-base/src/findings.ts";
import { describe, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { checkDesign, designsIn, loadDesign } from "./check-groundwork.ts";
import { PARTITIONS } from "../manifest.ts";
import { ASKS } from "../standard/aspects.ts";
import { ASPECTS } from "../standard/shape.ts";
import { MASTER, readViews, root, viewId, type View } from "./check-design-docs-baseline.ts";
import { runtimeViewFindings } from "./check-design-docs-models.ts";
import { bindingFindings, effectModules, isBOrC, platformFindings } from "./check-design-docs-text.ts";
import { pageErrors, sharedNow, tableErrors } from "./check-gap-table.ts";
import type { OwnRow } from "./shared-gap-rows.ts";
import { anchorOf, entryId } from "./check-not-built.ts";
import { driversIn, headerOf, linkTargets, resolveFrom, viewFindings } from "./check-view-header.ts";
import { bindingPath, bindingRefs, readAllPartitionViews, sectionMisses } from "./check-view-sections.ts";
import { pageOf, tablesIn, type Table } from "./gap-tables.ts";
import { mainRef } from "../../../effect-base/src/main-ref.ts";

export const RULES = ["running code", "sections", "header", "gap table", "runtime view", "platform word", "binding terms"] as const;
export type Rule = (typeof RULES)[number];

/** A draft's text, the view it lands in (null when nobody said), and whether it is one page of that view. A `note` is a page deeper in a view's folder or outside every view: it owes no design, section, header or gap table of its own. */
export interface Draft { readonly file: string; readonly text: string; readonly lands: { readonly id: string; readonly folder: string } | null; readonly page: boolean; readonly note?: boolean }

/** What the repository holds that the rules read. `present` has the repository paths that exist among those the draft names. */
export interface Ground {
  readonly drivers: ReadonlySet<string>;
  readonly modules: ReadonlySet<string>;
  readonly folders: ReadonlyMap<string, string>;
  readonly viewsWithTable: ReadonlySet<string>;
  /** For each record type the shared gap table answers for, the rows its own table still answers (EE-603). Any other kind answers all 12. */
  readonly own?: ReadonlyMap<string, readonly OwnRow[]>;
  readonly present: ReadonlySet<string>;
  /** What each design module the draft links lacks, by its path. */
  readonly designs: ReadonlyMap<string, { readonly lacks: readonly string[]; readonly untested: readonly string[] }>;
  /** Whether main already holds this file, word for word. */
  readonly older: boolean;
}

export interface DraftFinding { readonly rule: Rule; readonly message: string }
export interface DraftReport { readonly checked: readonly Rule[]; readonly findings: readonly DraftFinding[]; readonly openRows: number; readonly linksChecked: boolean; readonly untested: readonly string[]; readonly older: boolean }

const isPartition = (folder: string): boolean => PARTITIONS.some((p) => folder.startsWith(`${p}/`));

/** The draft as the view it becomes: its landing path when it has one, so links resolve as they will there. Pure. */
export function viewOf(draft: Draft): View {
  const { lands } = draft;
  if (lands === null) return { id: "draft", folder: "draft", file: draft.file, text: draft.text };
  return { id: lands.id, folder: lands.folder, file: `${MASTER}/${lands.folder}/README.md`, text: draft.text };
}

/** The repository paths the rules ask about for one draft: its bindings and its Evidence links. Pure. */
export function pathsAsked(draft: Draft, folders: ReadonlyMap<string, string>): string[] {
  const view = viewOf(draft);
  const evidence = headerOf(draft.text)?.rows.find((r) => r.label.toLowerCase().startsWith("evidence"));
  const bindings = bindingRefs(draft.text).map((r) => bindingPath(view, folders, r.ref, r.kind)).filter((p) => p !== null);
  return [...new Set([...bindings, ...(evidence ? linkTargets(evidence.value) : []).map((t) => resolveFrom(view.folder, t))])];
}

/** A rule's message without the draft's own path, which the report's first line gives. Pure. */
export function inDraft(message: string, files: readonly string[]): string {
  let out = message;
  for (const file of files) {
    if (out.startsWith(`${file}: `)) out = out.slice(file.length + 2);
    else if (out.startsWith(`${file}:`)) out = `line ${out.slice(file.length + 1)}`;
    else if (out.startsWith(`${file} `)) out = out.slice(file.length + 1);
  }
  return out;
}

/** Every rule a draft breaks. Pure. */
export function draftReport(draft: Draft, ground: Ground): DraftReport {
  const landed = viewOf(draft);
  const linksChecked = draft.lands !== null;
  const tables = tablesIn(draft.file, landed.id, draft.text);
  const open = tables.flatMap((t) => t.rows.filter((r) => r.state === "open").map((r) => entryId({ file: t.file, anchor: anchorOf(r.line) })));
  const owned = new Set(open);
  const found: Array<readonly [Rule, readonly string[]]> = [];
  const designs = [...ground.designs], older = ground.older && designs.length === 0, note = draft.note === true;
  if (!note) found.push(["running code", designs.length === 0 && !older
    ? ["it links no *.design.ts module that exists, so nothing that runs shows what it says: write the shape in code first (packages/daedalus/skills/daedalus/SKILL.md)"]
    : designs.flatMap(([file, d]) => d.lacks.map((x) => `${file}: ${x}`))]);

  if (!draft.page && !note) {
    found.push(["sections", sectionMisses(landed, (ref, kind) => {
      if (!linksChecked) return true;
      const path = bindingPath(landed, ground.folders, ref, kind);
      return path !== null && ground.present.has(path);
    }).map((m) => m.message)]);
    if (!isPartition(landed.folder) && headerOf(draft.text)) {
      const exists = linksChecked ? ground.present : new Set(pathsAsked(draft, ground.folders));
      found.push(["header", viewFindings(landed, ground.drivers, exists).map((f) => f.message)]);
    }
  }
  if (!note) found.push(["gap table", draft.page ? pageMessages(draft, landed.id, tables, ground, owned) : tables.flatMap((t) => tableErrors(t, owned, t.subject.startsWith("kind:") ? ground.own?.get(t.subject.slice(5)) ?? null : null))]);
  found.push(["runtime view", runtimeViewFindings([landed]).map((f) => f.message)]);
  found.push(["platform word", platformFindings(draft.file, draft.text).map((f) => f.message)]);
  if (isBOrC(landed.id)) found.push(["binding terms", bindingFindings(landed, ground.modules).map((f) => f.message)]);

  return {
    checked: found.map(([rule]) => rule),
    findings: found.flatMap(([rule, messages]) => messages.map((message) => ({ rule, message: inDraft(message, [draft.file, landed.file]) }))),
    openRows: open.length,
    linksChecked,
    untested: designs.flatMap(([, d]) => d.untested),
    older,
  };
}

/** What a draft page breaks of the page rule (EE-485), and of the tables of the kinds it names. Pure. */
function pageMessages(draft: Draft, view: string, tables: readonly Table[], ground: Ground, owned: ReadonlySet<string>): string[] {
  const page = pageOf(draft.file, view, draft.text);
  const kinds = tables.filter((t) => t.subject.startsWith("kind:")).flatMap((t) => tableErrors(t, owned));
  if (page.tables.length === 0 && page.covering === null) return [`${draft.file}: no gap table of its own, and no line saying its view's gap table covers it`, ...kinds];
  const withTable = draft.lands === null ? new Set([view]) : ground.viewsWithTable;
  return [...pageErrors([page], withTable, { missing: [] }, owned), ...kinds];
}

/** The report as a person reads it. Pure. */
export function printed(draft: Draft, report: DraftReport): string[] {
  const n = report.findings.length;
  const out = [`draft ${draft.file}, read as ${draft.page ? "one page of " : ""}${draft.lands === null ? "a view with no home named" : draft.lands.id}: ${n} finding${n === 1 ? "" : "s"}`];
  for (const rule of report.checked) {
    const of = report.findings.filter((f) => f.rule === rule);
    out.push(`  ${rule}: ${of.length === 0 ? "none" : of.length}`, ...of.map((f) => `    ${f.message}`));
  }
  if (report.openRows > 0) out.push(`  ${report.openRows} open gap table row${report.openRows === 1 ? "" : "s"}: each needs an owner in docs/debt/not-built/ when the draft lands`);
  if (report.older) out.push("  no running code shows what it says: excused only because main already holds this file, word for word");
  if (report.untested.length > 0) out.push(`  ${report.untested.length} of the eight aspect tests ${report.untested.length === 1 ? "is" : "are"} not there yet:`, ...report.untested.map((u) => `    ${u}`));
  if (!report.linksChecked) out.push("  links and binding terms were not checked: name the view it lands in with --as <view>");
  out.push("  not proved: that any answer is right or whole; this finds missing text, never a wrong answer");
  return out;
}

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });

/** The view `as` names: an id or a folder on main, or the folder name a new view will take. Pure. */
export function landingOf(as: string, folders: ReadonlyMap<string, string>): Draft["lands"] {
  const name = as.replace(/\/(?:README\.md)?$/, "").replace(`${MASTER}/`, "");
  for (const [id, folder] of folders) if (id === name || folder === name) return { id, folder };
  if (isPartition(name)) return { id: name, folder: name };
  const id = viewId(name);
  return id === null ? null : { id, folder: name };
}

/** Reads one draft and what the rules need of the repository, and reports. */
export const checkDraft = Effect.fn("checkDraft")(function* (file: string, options: { readonly as?: string | undefined; readonly page?: boolean; readonly note?: boolean } = {}) {
  const fs = yield* Files;
  const text = yield* fs.readText(resolve(file)).pipe(Effect.mapError(cannot(file)));
  const views = yield* readViews();
  const all = [...views, ...(yield* readAllPartitionViews())];
  const folders = new Map(all.map((v) => [v.id, v.folder] as const));
  const lands = options.as === undefined ? null : landingOf(options.as, folders);
  if (options.as !== undefined && lands === null) return yield* new CannotRun({ message: `--as ${options.as}: no view has that id or folder, and it is not a view's folder name (B9-some-name, or daedalus/some-name)` });
  const draft: Draft = { file, text, lands, page: options.page === true, note: options.note === true };
  const present = new Set<string>();
  for (const path of pathsAsked(draft, folders)) if (yield* fs.exists(join(root, path))) present.add(path);
  const designs = new Map<string, { readonly lacks: readonly string[]; readonly untested: readonly string[] }>();
  // A draft kept anywhere names its design from the repository's root; one that knows its home links it from there.
  for (const path of [...designsIn(".", text), ...designsIn(`${MASTER}/${lands?.folder ?? "draft"}`, text)]) {
    if (designs.has(path) || !(yield* fs.exists(join(root, path)))) continue;
    const module = join(root, path), { aspectTests } = yield* loadDesign(module);
    designs.set(path, {
      lacks: (yield* checkDesign(module)).map((f) => `${f.rule}: ${f.message}`),
      untested: ASPECTS.flatMap((a) => { const proof = aspectTests[a]; return "missing" in proof ? [`${a}: ${ASKS[a].test} Why not yet: ${proof.missing}`] : []; }),
    });
  }
  const p = yield* Process;
  const onMain = yield* p.run({ feature: "draft", command: "git", args: ["-C", root, "show", `${yield* mainRef(root)}:${relative(root, resolve(file))}`] }).pipe(Effect.orElseSucceed(() => ({ status: 1, stdout: "" })));
  const ground: Ground = {
    drivers: driversIn(views.find((v) => v.id === "A0")?.text ?? ""),
    modules: yield* effectModules(),
    folders,
    viewsWithTable: new Set(all.filter((v) => tablesIn(v.file, v.id, v.text).some((t) => t.subject.startsWith("view:"))).map((v) => v.id)),
    own: (yield* sharedNow).own,
    present, designs,
    older: onMain.status === 0 && onMain.stdout === text,
  };
  return { draft, report: draftReport(draft, ground) };
});

/** Where a page of docs/master lands: its view, and whether it is a page beside that view's README. Null for a file that is no page of a view. Pure. */
export function pageAt(path: string, folders: readonly string[]): { readonly as: string; readonly page: boolean } | null {
  const inside = path.startsWith(`${MASTER}/`) && path.endsWith(".md") ? path.slice(MASTER.length + 1) : null;
  const as = inside === null ? undefined : folders.find((f) => inside.startsWith(`${f}/`));
  if (inside === null || as === undefined) return null;
  const file = inside.slice(as.length + 1);
  // A page sits right beside its view's README. What lies deeper is a model's or a build's own note.
  return file.includes("/") ? null : { as, page: file !== "README.md" };
}

/** What a page of docs/master that `pageAt` places nowhere is read as: a note, in the view whose folder it lies in, if any. Null for a file that is no page. Pure. */
export function noteAt(path: string, folders: readonly string[]): { readonly as: string | undefined; readonly note: true } | null {
  if (!path.startsWith(`${MASTER}/`) || !path.endsWith(".md")) return null;
  return { as: folders.find((f) => path.startsWith(`${MASTER}/${f}/`)), note: true };
}

/** Every design draft in the repository, checked: the pages of docs/master this branch writes. */
export const checkEveryDraft = Effect.fn("checkEveryDraft")(function* () {
  const p = yield* Process;
  const git = (...args: string[]) => p.run({ feature: "draft", command: "git", args: ["-C", root, ...args] }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.fail(new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}, so which pages are drafts cannot be told` })))));
  const left = yield* git("merge-base", "origin/main", "HEAD");
  const names = `${yield* git("diff", "--name-only", "--diff-filter=d", left, "--", MASTER)}\n${yield* git("ls-files", "--others", "--exclude-standard", "--", MASTER)}`;
  const folders = [...yield* readViews(), ...yield* readAllPartitionViews()].map((v) => v.folder);
  const findings: Found[] = [];
  let drafts = 0;
  for (const path of [...new Set(names.split("\n"))].filter((n) => n !== "").sort()) {
    const at = pageAt(path, folders) ?? noteAt(path, folders);
    if (at === null) continue;
    drafts++;
    const { report } = yield* checkDraft(join(root, path), at);
    findings.push(...report.findings.map((f) => ({ message: `${f.rule}: ${inDraft(f.message, [join(root, path)])}`, file: path })));
  }
  return { drafts, findings };
});

const USAGE = "usage: node packages/daedalus/src/checks/check-draft.ts <file> [--as <view>] [--page] [--json], or --all [--findings]";

/** The command line as options, or null when it is not one this command takes. Pure. */
export function parseArgs(argv: readonly string[]): { readonly file: string; readonly as: string | undefined; readonly page: boolean; readonly json: boolean } | null {
  let file: string | undefined, as: string | undefined, page = false, json = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--page") page = true;
    else if (arg === "--json") json = true;
    else if (arg === "--as") { as = argv[++i]; if (as === undefined || as.startsWith("--")) return null; }
    else if (arg.startsWith("--") || file !== undefined) return null;
    else file = arg;
  }
  return file === undefined ? null : { file, as, page, json };
}

if (import.meta.url === startedAs()) {
  const all = Effect.gen(function* () {
    const { drafts, findings } = yield* checkEveryDraft();
    const says = `${drafts} design draft${drafts === 1 ? "" : "s"} checked: the pages of ${MASTER} that differ from main`;
    if (process.argv.includes(FINDINGS_FLAG)) console.log(findingsLine(findings, says));
    else for (const line of [...findings.map((f) => `${f.file}: ${f.message}`), says]) console.log(line);
    process.exitCode = findings.length ? 1 : 0;
  });
  await runMain(process.argv.slice(2).every((a) => a === "--all" || a === FINDINGS_FLAG) && process.argv.includes("--all") ? all : Effect.gen(function* () {
    const args = parseArgs(process.argv.slice(2));
    if (args === null) return yield* new CannotRun({ message: USAGE });
    const { draft, report } = yield* checkDraft(args.file, args);
    if (args.json) console.log(JSON.stringify({ file: draft.file, ...report }, null, 2));
    else for (const line of printed(draft, report)) console.log(line);
    process.exitCode = report.findings.length ? 1 : 0;
  }));
}

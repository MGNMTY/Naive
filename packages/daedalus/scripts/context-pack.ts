// The context pack per build (EE-415, D11 "Context budget"): what a builder reads, derived from its build record and stored
// nowhere. The pack is the record, its frozen and acceptance tests, the skeleton commit's files, the black box and white
// box of each view it realizes (by heading, never the whole README), the kind contracts it names, the vendored Effect
// files it cites (one export when the citation carries `#<export>`), and the AGENTS.md sections a builder needs. Its size
// is bytes over 4, in tokens. A build whose pack misses an entry or passes BUDGET is not claimable (`packGaps`).
//
//   node packages/daedalus/scripts/context-pack.ts <build> [--ref <git ref>] [--json]
//
// It cannot judge whether the pack is enough to build from; the frozen tests and the spec-complete gate do that.
import { Effect } from "effect";
import { join } from "node:path";
import { partitionViewOf } from "../src/manifest.ts";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { Process } from "../../effect-base/src/process.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";

/** The most a pack may hold, in tokens, to start (EE-415). */
export const BUDGET = 40_000;

/** The faces of a realized view a builder reads. */
export const VIEW_SECTIONS: readonly string[] = ["Black box", "White box"];

/** The AGENTS.md sections every builder reads. */
export const AGENT_SECTIONS: readonly string[] = ["Pick up a build", "Effect is the foundation", "Commits", "Pull requests and the verifier"];

/** Files a skeleton touches only to register its build (the test list, the roadmap, generated locks): never read. Pure. */
export const isGlue = (path: string): boolean =>
  path === "test.ts" || path.startsWith("docs/master/roadmap/") || path === "doc-claims.lock.json" || path.startsWith("docs/reference/");

/** One thing to read: a file, or one section or export of it. */
export interface PackEntry { readonly path: string; readonly anchor: string | null; readonly bytes: number }

/** A build's context pack: what to read, what did not resolve, and its size in tokens. */
export interface Pack { readonly entries: readonly PackEntry[]; readonly missing: readonly string[]; readonly tokens: number }

/** The parts of a build record the pack reads. */
export interface PackRecord {
  readonly id: string;
  readonly realizes: readonly string[];
  readonly spec?: {
    readonly kinds: readonly { readonly kind: string }[];
    readonly effect: readonly string[];
    readonly acceptance: readonly string[];
    readonly frozen: readonly string[];
  };
}

/** What the pack reads from: a file's text by repository path, the view folders by id, the contract path by kind. */
export interface PackSources {
  readonly read: (path: string) => string | undefined;
  readonly folders: ReadonlyMap<string, string>;
  readonly contracts: ReadonlyMap<string, string>;
}

/** The view folders by id and the contract paths by kind, from the paths under docs/master/. Pure. */
export function designOf(tree: readonly string[]): Pick<PackSources, "folders" | "contracts"> {
  const folders = new Map<string, string>(), contracts = new Map<string, string>();
  for (const f of tree) {
    const folder = f.slice(0, -"/README.md".length);
    const at = partitionViewOf(f);
    const view = /^([A-D]\d+(?:-\d+)?)-[^/]*\/README\.md$/.exec(f)?.[1]?.replace("-", ".") ?? (at?.rest.join("/") === "README.md" ? at.view : undefined);
    if (view) folders.set(view, `docs/master/${folder}`);
    const kind = /^(?:[^/]+\/){1,2}kinds\/([^/]+)\.json$/.exec(f);
    if (kind) contracts.set(kind[1]!, `docs/master/${f}`);
  }
  return { folders, contracts };
}

/** The text of the level 2 or 3 section titled `heading` (after an optional number), to the next heading of its level or above, outside fences; null when none. Pure. */
export function sectionOf(markdown: string, heading: string): string | null {
  const lines = markdown.split("\n");
  let fenced = false, start = -1, level = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const m = /^(#{1,6})\s+(.*?)\s*$/.exec(line);
    if (!m) continue;
    const depth = m[1]!.length;
    if (start >= 0 && depth <= level) return lines.slice(start, i).join("\n");
    if (start < 0 && (depth === 2 || depth === 3) && titled(m[2]!, heading)) { start = i; level = depth; }
  }
  return start >= 0 ? lines.slice(start).join("\n") : null;
}

/** The heading text a section's heading line carries, after an optional number such as "4.", "5.2" or "a.". Pure. */
const titleOf = (line: string): string => line.replace(/^#{1,6}\s+/, "").replace(/^(?:\d+(?:\.\d+)*\.?|[a-z]\.)\s+/i, "").trim();

/** True when a heading's text is `heading`, in any case, alone or followed by ":" or " (". Pure. */
const titled = (text: string, heading: string): boolean => {
  const t = titleOf(text).toLowerCase(), h = heading.toLowerCase();
  return t === h || t.startsWith(`${h}:`) || t.startsWith(`${h} (`);
};

/** GitHub's anchor for a heading. Pure. */
export function slug(heading: string): string {
  return heading.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
}

/** Tokens, estimated as bytes over four, rounded up. Pure. */
export function tokensOf(text: string): number {
  return Math.ceil(Buffer.byteLength(text, "utf8") / 4);
}

/** Where a spec's vendored Effect citation lives in the repository, and the export it names, if any. Pure. */
export function effectPath(cited: string): { readonly path: string; readonly anchor: string | null } {
  const [file, anchor] = cited.split("#", 2) as [string, string | undefined];
  return { path: file.startsWith("repos/") ? `tools/${file}` : file, anchor: anchor ?? null };
}

/** One export of a TypeScript file with the doc comment above it, up to the next top-level statement; the value's definition before a namespace or type of the same name; null when the file has none by that name. Pure. */
export function exportOf(source: string, name: string): string | null {
  const lines = source.split("\n");
  const find = (kinds: string) => lines.findIndex((l) => new RegExp(`^export\\s+(?:declare\\s+)?(?:${kinds})\\s+${name}\\b`).test(l));
  const value = find("const|let|function\\*?|class");
  const at = value >= 0 ? value : find("interface|type|namespace");
  if (at < 0) return null;
  let start = at;
  while (start > 0 && /^(\/\*\*|\s+\*)/.test(lines[start - 1]!)) start--;
  let end = at + 1;
  while (end < lines.length && !/^[^\s})\]]/.test(lines[end]!)) end++;
  return lines.slice(start, end).join("\n");
}

/** A build's context pack. Pure. */
export function contextPack(record: PackRecord, skeletonFiles: readonly string[], sources: PackSources): Pack {
  const entries: PackEntry[] = [], missing: string[] = [], seen = new Set<string>();
  const add = (path: string, anchor: string | null, text: string) => {
    const key = anchor ? `${path}#${anchor}` : path;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({ path, anchor, bytes: Buffer.byteLength(text, "utf8") });
  };
  const file = (path: string, why: string) => {
    const text = sources.read(path);
    if (text === undefined) missing.push(`${why} ${path} does not exist`);
    else add(path, null, text);
  };
  const section = (path: string, heading: string, why: string) => {
    const text = sources.read(path);
    const found = text === undefined ? null : sectionOf(text, heading);
    if (found === null) missing.push(`${why}: no "${heading}" section in ${path}`);
    else add(path, slug(found.split("\n", 1)[0]!.replace(/^#{1,6}\s+/, "")), found);
  };
  file(`docs/master/builds/${record.id}.json`, "the build record");
  const spec = record.spec;
  for (const t of [...(spec?.frozen ?? []), ...(spec?.acceptance ?? [])]) file(t, "a test");
  for (const f of skeletonFiles) if (!isGlue(f)) file(f, "a skeleton file");
  for (const v of record.realizes) {
    const folder = sources.folders.get(v);
    if (!folder) { missing.push(`view ${v} is not a view folder under docs/master`); continue; }
    for (const h of VIEW_SECTIONS) section(`${folder}/README.md`, h, `view ${v}`);
  }
  for (const k of spec?.kinds ?? []) {
    const path = sources.contracts.get(k.kind);
    if (!path) missing.push(`kind ${k.kind} has no contract`);
    else file(path, `the ${k.kind} contract`);
  }
  for (const cited of spec?.effect ?? []) {
    const { path, anchor } = effectPath(cited);
    const text = sources.read(path);
    if (text === undefined) { missing.push(`the cited Effect file ${cited} does not exist`); continue; }
    if (anchor === null) { add(path, null, text); continue; }
    const found = exportOf(text, anchor);
    if (found === null) missing.push(`the cited Effect file ${path} has no export #${anchor}`);
    else add(path, anchor, found);
  }
  for (const h of AGENT_SECTIONS) section("AGENTS.md", h, "AGENTS.md");
  return { entries, missing, tokens: Math.ceil(entries.reduce((n, e) => n + e.bytes, 0) / 4) };
}

/** Why a pack keeps its build from being claimed: missing entries, or a size over BUDGET. Pure. */
export function packGaps(pack: Pack): string[] {
  const out = pack.missing.map((m) => `the context pack does not resolve: ${m}`);
  if (pack.tokens > BUDGET) out.push(`the context pack holds ${pack.tokens} tokens, over its budget of ${BUDGET}; cite narrower sections or exports, or split the build`);
  return out;
}

/**
 * The pack of one build, read from the working tree, or from a git ref (such as `origin/<branch>`, already fetched) when
 * `ref` is given: the builder queue reads each open build on its own branch.
 */
export const buildPack = Effect.fn("context-pack")(function* (root: string, build: string, ref?: string): Effect.fn.Return<Pack, CannotRun, "kernel/Files" | "kernel/Process"> {
  const fs = yield* Files, proc = yield* Process;
  const git = (args: readonly string[]) => proc.run({ feature: "context-pack", command: "git", args, cwd: root }).pipe(
    Effect.mapError((e) => new CannotRun({ message: `git ${args.join(" ")}: ${e.message}` })));
  const readOr = (path: string): Effect.Effect<string | undefined, CannotRun> => ref
    ? git(["show", `${ref}:${path}`]).pipe(Effect.map((r) => (r.status === 0 ? r.stdout : undefined)))
    : fs.readText(join(root, path)).pipe(Effect.option, Effect.map((o) => (o._tag === "Some" ? o.value : undefined)));
  const recordText = yield* readOr(`docs/master/builds/${build}.json`);
  if (recordText === undefined) return yield* Effect.fail(new CannotRun({ message: `no build record docs/master/builds/${build}.json${ref ? ` on ${ref}` : ""}` }));
  const record = JSON.parse(recordText) as PackRecord & { readonly spec?: { readonly skeleton?: string } };
  const skeleton = record.spec?.skeleton ?? "";
  const shown = skeleton ? yield* git(["show", "--name-only", "--format=", skeleton]) : null;
  const skeletonFiles = shown && shown.status === 0 ? shown.stdout.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("docs/master/builds/")) : [];
  const tree = ref
    ? (yield* git(["ls-tree", "-r", "--name-only", ref, "docs/master"])).stdout.split("\n").filter(Boolean).map((f) => f.slice("docs/master/".length))
    : yield* fs.listTree(join(root, "docs/master")).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
  const { folders, contracts } = designOf(tree);
  const spec = record.spec;
  const wanted = new Set<string>([`docs/master/builds/${build}.json`, "AGENTS.md", ...skeletonFiles, ...(spec?.frozen ?? []), ...(spec?.acceptance ?? []),
    ...record.realizes.flatMap((v) => { const f = folders.get(v); return f ? [`${f}/README.md`] : []; }),
    ...(spec?.kinds ?? []).flatMap((k) => { const c = contracts.get(k.kind); return c ? [c] : []; }),
    ...(spec?.effect ?? []).map((c) => effectPath(c).path)]);
  const texts = new Map<string, string>();
  for (const path of wanted) {
    // Vendored Effect source is the same on every branch: read it from the working tree.
    const text = path.startsWith("tools/") ? yield* fs.readText(join(root, path)).pipe(Effect.option, Effect.map((o) => (o._tag === "Some" ? o.value : undefined))) : yield* readOr(path);
    if (text !== undefined) texts.set(path, text);
  }
  return contextPack(record, skeletonFiles, { read: (p) => texts.get(p), folders, contracts });
});

if (import.meta.url === startedAs()) {
  const build = process.argv[2];
  await runMain(Effect.gen(function* () {
    if (!build || build.startsWith("--")) return yield* Effect.fail(new CannotRun({ message: "usage: context-pack.ts <build> [--ref <git ref>] [--json]" }));
    const at = process.argv.indexOf("--ref");
    const pack = yield* buildPack(process.cwd(), build, at > 0 ? process.argv[at + 1] : undefined);
    if (process.argv.includes("--json")) { console.log(JSON.stringify(pack, null, 2)); return; }
    console.log(`context pack for ${build}: ${pack.tokens} tokens of ${BUDGET} (${pack.entries.length} entries)`);
    for (const e of pack.entries) console.log(`  ${e.anchor ? `${e.path}#${e.anchor}` : e.path}  ${Math.ceil(e.bytes / 4)} tokens`);
    for (const g of packGaps(pack)) console.log(`  gap: ${g}`);
  }));
}

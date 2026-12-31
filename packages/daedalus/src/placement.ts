// The placement check (EE-354, C2.8 section 10.1, D14 "a pull request adds a folder no view declares"). It walks every
// folder of the repository, never a hand-kept list: docs/master/daedalus/models/arch-graph/registry.cfg shows a list misses a
// folder created without updating it, in 2 steps. It derives each module's state from its manifest, the views on main
// and where its folder sits, and fails on an orphan or a misplaced module that placement.json does not list. That list
// holds today's modules and may only shrink; roadmap step 8 (the migration into the three zones) drains it.
//
//   node packages/daedalus/src/placement.ts [--root <dir>] [--json] [--fix]
//
// A module is a folder that holds a README.md or a module.json, and every top-level folder is one. The repository root
// is the graph itself, not a module. Every other folder is part of the nearest module above it. A module whose
// manifest says `vendored` is another project's source, so every folder below it is part of it whatever that tree
// holds: one manifest covers a vendored copy, and none is written inside it.
// --root names the repository to check (default: the working folder), so a released kit can check another checkout.
// --fix lowers placement.json to what is still failing; it never adds a line.

import { join, posix } from "node:path";
import { Effect, Result, Schema } from "effect";
import { MANIFEST, ModuleManifest, partitionViewOf, ZONE_ROOT } from "./manifest.ts";
import { moduleState, type ModuleFacts, type ModuleState } from "./kinds.ts";
import { outsideGraph, ROOT_LIST, RootList, rootErrors } from "./root.ts";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { readJson, Files, writeJson } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { describe, handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { listAt } from "./where.ts";

/** The baseline beside this file. */
export const LIST = listAt("packages/daedalus/src/placement.json");

/** What a module folder's manifest came to: decoded, absent, or present but not decoding (with why). */
export type Manifest =
  | { readonly kind: "ok"; readonly value: ModuleManifest }
  | { readonly kind: "none" }
  | { readonly kind: "invalid"; readonly why: string };

/** What the walk read: every file path (repository-relative, `/`-separated), each module's manifest, the view ids on main. */
export interface Repository {
  readonly files: readonly string[];
  readonly manifests: ReadonlyMap<string, Manifest>;
  readonly views: ReadonlySet<string>;
}

/** One module, placed. */
export interface Placement {
  readonly path: string;
  readonly manifest: Manifest;
  readonly facts: ModuleFacts;
  readonly state: ModuleState;
  /** Why it is in its state, in one sentence. */
  readonly why: string;
}

const README = "README.md";
const MASTER = "docs/master";
const NONE: Manifest = { kind: "none" };
const MODULE_ORDER = ["built", "scaffolded", "declared", "orphan", "misplaced"] as const;
const decode = Schema.decodeUnknownResult(ModuleManifest);
const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

/** A manifest's text, decoded. Pure. */
export function decodeManifest(text: string): Manifest {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch (e) { return { kind: "invalid", why: `not JSON: ${(e as Error).message}` }; }
  const r = decode(raw);
  return Result.isSuccess(r) ? { kind: "ok", value: r.success } : { kind: "invalid", why: r.failure.message };
}

/** The view id of a docs/master folder, or null: `C2-8-it-apqc-8-0` is `C2.8`. The views name themselves this way. Pure. */
export function viewId(folder: string): string | null {
  const m = /^([A-D]\d+(?:-\d+)?)-/.exec(folder);
  return m ? m[1]!.replace("-", ".") : null;
}

/** The states the check fails on. */
export const FAILS: ReadonlySet<ModuleState> = new Set(["orphan", "misplaced"]);

/** The baseline: each module listed with the state it fails in today. */
export interface Listed {
  readonly says: string;
  readonly failing: Readonly<Record<string, "orphan" | "misplaced">>;
}

/** The modules whose manifest marks them vendored, each owning every folder below it. Pure. */
export function vendoredRoots(manifests: ReadonlyMap<string, Manifest>): string[] {
  return [...manifests].filter(([, m]) => m.kind === "ok" && m.value.vendored === true).map(([path]) => path).sort();
}

/** True when a folder sits below a vendored module, so it is part of that module and no module of its own. Pure. */
export function insideVendored(folder: string, vendored: readonly string[]): boolean {
  return vendored.some((v) => folder.startsWith(`${v}/`));
}

/** Every module folder of a file list: a folder with a README.md or a module.json, and every top-level folder, less the folders the root list keeps outside the graph and the folders a vendored module owns. Pure. */
export function moduleFolders(files: readonly string[], root?: RootList, vendored: readonly string[] = []): string[] {
  const out = new Set<string>();
  for (const f of files) {
    const dir = posix.dirname(f);
    if (dir === ".") continue;
    out.add(dir.split("/")[0]!);
    const name = posix.basename(f);
    if (name === README || name === MANIFEST) out.add(dir);
  }
  return [...out].filter((m) => (root === undefined || !outsideGraph(m, root)) && !insideVendored(m, vendored)).sort();
}

/** Each module's facts and state. Pure. */
export function place(repo: Repository, root?: RootList): Placement[] {
  const vendored = vendoredRoots(repo.manifests);
  return moduleFolders(repo.files, root, vendored).map((path) => {
    const manifest = repo.manifests.get(path) ?? NONE;
    const inside = repo.files.filter((f) => f.startsWith(`${path}/`));
    const code = inside.some((f) => f !== `${path}/${README}` && f !== `${path}/${MANIFEST}`);
    const zoneRoot = manifest.kind === "ok" ? ZONE_ROOT[manifest.value.zone] : null;
    const inZone = zoneRoot === null || path === zoneRoot || path.startsWith(`${zoneRoot}/`);
    const facts: ModuleFacts = {
      declared: manifest.kind === "ok" && manifest.value.realizes.some((v) => repo.views.has(v)),
      here: inZone,
      away: !inZone,
      code,
    };
    const state = moduleState(facts);
    return { path, manifest, facts, state, why: whyOf(state, manifest, zoneRoot) };
  });
}

const whyOf = (state: ModuleState, m: Manifest, zoneRoot: string | null): string => {
  if (m.kind === "none") return `no ${MANIFEST}: add one naming the views it realizes and its zone, or delete the folder`;
  if (m.kind === "invalid") return `${MANIFEST} does not decode: ${m.why}`;
  if (state === "orphan") return `no view it names (${m.value.realizes.join(", ")}) is on main`;
  if (state === "misplaced") return `its zone is ${m.value.zone}, whose folder is ${zoneRoot}/`;
  return `realizes ${m.value.realizes.join(", ")} in the ${m.value.zone} zone`;
};

/** The failing modules the list does not name, and the list's lines that no longer fail as listed. Pure. */
export function compare(placements: readonly Placement[], listed: Listed): string[] {
  const failing = new Map(placements.filter((p) => FAILS.has(p.state)).map((p) => [p.path, p]));
  const out: string[] = [];
  for (const path of [...new Set([...failing.keys(), ...Object.keys(listed.failing)])].sort()) {
    const now = failing.get(path), was = listed.failing[path];
    if (now?.state === was) continue;
    if (was === undefined) out.push(`${path}: ${now!.state}, not listed in ${LIST}: ${now!.why}`);
    else if (now === undefined) out.push(`${path}: listed in ${LIST} as ${was} but no longer fails; lower the list (it only shrinks, --fix does it)`);
    else out.push(`${path}: listed in ${LIST} as ${was} but is now ${now.state}: ${now.why}`);
  }
  return out;
}

/** The list with every line that no longer fails as listed removed; never a line added. Pure. */
export function lowerList(placements: readonly Placement[], listed: Listed): Listed {
  const now = new Map(placements.map((p) => [p.path, p.state]));
  const failing: Record<string, "orphan" | "misplaced"> = {};
  for (const path of Object.keys(listed.failing).sort()) {
    if (now.get(path) === listed.failing[path]) failing[path] = listed.failing[path]!;
  }
  return { ...listed, failing };
}

/** The repository at `root` as the walk reads it: git's file list (tracked and untracked, less what git ignores), the manifests through Files, the views of docs/master. */
export const readRepository = Effect.fn("daedalus.readRepository")(function* (root: string): Effect.fn.Return<Repository, CannotRun, "kernel/Files" | "kernel/Process"> {
  const fs = yield* Files;
  const git = yield* runProcess({ feature: "daedalus placement", command: "git", args: ["ls-files", "--cached", "--others", "--exclude-standard"], cwd: root }).pipe(Effect.mapError(cannot("git ls-files")));
  if (git.status !== 0) return yield* new CannotRun({ message: `git ls-files at ${root}: ${git.stderr.trim()}` });
  const files = [...new Set(git.stdout.split("\n").filter(Boolean))].sort();
  const manifests = new Map<string, Manifest>();
  for (const f of files) {
    if (posix.basename(f) !== MANIFEST) continue;
    const text = yield* fs.readText(join(root, f)).pipe(Effect.option);
    manifests.set(posix.dirname(f), text._tag === "None" ? NONE : decodeManifest(text.value));
  }
  const entries = yield* fs.listEntries(join(root, MASTER)).pipe(Effect.mapError(cannot(MASTER)));
  const views = new Set(entries.filter((e) => e.isDirectory).map((e) => viewId(e.name)).filter((v): v is string => v !== null));
  for (const f of files) {
    const at = f.startsWith(`${MASTER}/`) ? partitionViewOf(f.slice(MASTER.length + 1)) : null;
    if (at?.rest.join("/") === "README.md") views.add(at.view);
  }
  return { files, manifests, views };
});

/** The check at `root`: every placement and the errors against the list and the root's fixed list. A checkout with no root list (one that predates it) gets no root rule. */
export const checkPlacement = Effect.fn("daedalus.checkPlacement")(function* (root: string): Effect.fn.Return<{ readonly placements: readonly Placement[]; readonly listed: Listed; readonly errors: readonly string[] }, CannotRun, "kernel/Files" | "kernel/Process"> {
  const repo = yield* readRepository(root);
  const fs = yield* Files;
  const text = yield* fs.readText(join(root, ROOT_LIST)).pipe(Effect.option);
  const rootList = text._tag === "None" ? undefined : yield* Schema.decodeUnknownEffect(Schema.fromJsonString(RootList))(text.value).pipe(Effect.mapError((e) => new CannotRun({ message: `${ROOT_LIST}: ${e.message}`, cause: e })));
  const placements = place(repo, rootList);
  const listed = (yield* readJson(join(root, LIST)).pipe(Effect.mapError(cannot(LIST)))) as Listed;
  return { placements, listed, errors: [...(rootList ? rootErrors(repo.files, rootList) : []), ...compare(placements, listed)] };
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const r = yield* checkPlacement(root);
    if (args.includes("--fix")) {
      yield* writeJson(join(root, LIST), lowerList(r.placements, r.listed)).pipe(Effect.mapError(cannot(LIST)));
      console.log(`placement: --fix lowered ${LIST} to what still fails; it never adds a line`);
      return;
    }
    if (handOver(r.errors, `${r.placements.length} modules`)) return;
    const counts = Object.fromEntries(MODULE_ORDER.map((s) => [s, r.placements.filter((p) => p.state === s).length]));
    if (args.includes("--json")) console.log(JSON.stringify({ modules: r.placements.length, counts, errors: r.errors }, null, 2));
    else {
      console.log(`placement: ${r.placements.length} modules (${MODULE_ORDER.map((s) => `${counts[s]} ${s}`).join(", ")}); ${r.errors.length ? "new or stale lines below" : `every failing one listed in ${LIST}`}`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    process.exitCode = r.errors.length ? 1 : 0;
  }));
}

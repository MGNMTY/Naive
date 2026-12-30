#!/usr/bin/env node
// The code placement check (EE-523): code lives at the lowest folder that contains everything using it.
//
//   node packages/daedalus/scripts/code-placement.ts [--root <dir>]            check, exit 1 on a new or stale line
//   node packages/daedalus/scripts/code-placement.ts --report                  every misplaced file, listed ones too
//   node packages/daedalus/scripts/code-placement.ts --json                    the verdict on every source file
//   node packages/daedalus/scripts/code-placement.ts --fix                     lower the list; it never adds a line
//
// The rule. Take every file that uses a source file and find the lowest folder that contains them all: its home. The
// file sits in its home, or below it in a folder its users reach into. It fails in two ways:
//
//   too high        the file sits above its home (a function's shared folder holds what one process alone uses)
//   off to one side the file sits in another branch than its home (the engine holds what one function alone uses)
//
// code-placement.json lists the files that break the rule today. It may only shrink.
//
// What counts as a use. An import of any kind, a type-only one too, because a type's one reader decides its home as
// much as a function's does. Not counted: a test, a demo, and a file in a `checks/` or `scripts/` folder, because each
// of them reads what it judges and says nothing about where that lives.
//
// A registration is a file's path written as a string, or an import by the command line's table of commands. It widens
// the home when something else uses the file, and it never places a file alone: a table names every command, wherever
// it lives.
//
// What the rule leaves alone, each a reason --json prints:
//
//   unused          nobody imports it: an entry point, a script, a generator, a module found by its folder's name
//   registered      only registrations use it, so nothing says where it belongs
//   command         a file in `checks/` or `scripts/`, found by its folder
//   generated       its header says a generator writes it, so the generator holds its path (record types are these)
//   door            the way into a folder: an index, the module named like the folder beside it, or the only code of a
//                   folder that holds other files. It moves with its folder. A file used only from below it is no door
//   collector       it imports the index of three folders or more, so it sits above them
//   package-surface another package imports it. The rule holds inside one package
//   offered         a file of a documented unit inside a unit, built on that unit's own files and used from outside it:
//                   the unit's public door. Moving it would only turn its imports around
//   routed          a function's file that only the router and the interfaces use. A route reaches down into a function,
//                   so a route beside one function's use does not widen the home either
//   other-layer     its home has another layer in layers.json. The record store's code stays in the record store
//
// A home is never a folder the users cannot reach. Every user sits inside it, and they import the file's unit already,
// so in an acyclic graph (dependency-rules.ts) whatever the file imports is still below its new unit. The functions
// folder is a group and not a level: code two functions use belongs to the business, above them (EE-523), so any unit
// of the package's src will do.
//
// What it does not prove: that a file few things use today is general in meaning, that a file sits low enough when it is
// reached from outside (`private` in dependency-rules.json holds a folder closed), or where data belongs. It reads
// packages/ only, because the site imports by alias.

import { basename, dirname, join, normalize } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { readJson, Files, writeJson } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { describe, handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { allSpecifiers, CODE, unitOf } from "./dependency-rules.ts";
import { labelOf, parseLayers, type LayerMap } from "./layer-rules.ts";
import { listAt, repository } from "../src/where.ts";

export const LIST = listAt("packages/daedalus/scripts/code-placement.json");
const LAYERS = listAt("packages/daedalus/scripts/layers.json");

/** Tests, fixtures and demos: they run the code and do not hold it in place. */
const TEST = /-(?:test|for-tests)\.(mjs|cjs|js|ts|tsx)$|\/(tests|fixtures|demo)\/|(^|\/)test\.ts$|^packages\/naive\/test\//;
/** Folders whose files are commands found by the folder, which judge the code they import. */
const COMMANDS = /^packages\/[^/]+\/(src\/checks|scripts)\//;
/** The command line's table of commands. */
const CLI = "packages/naive/src/interfaces/cli";
/** The units that deliver a function's work to a caller. */
export const DELIVERY: readonly string[] = ["packages/naive/src/router", "packages/naive/src/interfaces"];
/** The folder of the 13 functions: a group of modules, and no level of its own. */
export const FUNCTIONS = "packages/naive/src/functions";
/** A header that says a generator writes the file. */
const GENERATED = /(generated|written) by[\s\S]*(never edit|do not edit)/i;
/** A path in a string literal: at least one folder, then a code file. */
const PATH_LITERAL = /["']((?:[\w.@()-]+\/)+[\w.@()-]+\.(?:mjs|cjs|js|tsx?))["']/g;

/** The repository as the rule reads it: every file and folder, the text of each code file under packages/, and the
 *  layer map. */
export interface Tree {
  readonly files: ReadonlySet<string>;
  readonly folders: ReadonlySet<string>;
  readonly code: ReadonlyMap<string, string>;
  readonly layers: LayerMap;
}
/** The files that use one file: by an import, and by a registration alone. */
export interface Users { readonly imports: readonly string[]; readonly registrations: readonly string[] }

export type Reason = "at-home" | "below-home" | "unused" | "registered" | "command" | "generated" | "door" | "collector" | "package-surface" | "offered" | "routed" | "other-layer";
export type Verdict =
  | { readonly _tag: "placed"; readonly reason: Reason }
  | { readonly _tag: "misplaced"; readonly how: "too high" | "off to one side"; readonly home: string; readonly users: readonly string[] };
export interface Misplaced { readonly file: string; readonly how: "too high" | "off to one side"; readonly home: string; readonly users: readonly string[] }

/** code-placement.json. */
export const Listed = Schema.Struct({ says: Schema.String, files: Schema.Array(Schema.String) });
export type Listed = typeof Listed.Type;

/** The tree over every tracked path. Pure. */
export function treeOf(paths: readonly string[], code: ReadonlyMap<string, string>, layers: LayerMap): Tree {
  const folders = new Set<string>();
  for (const path of paths) for (let at = dirname(path); at !== "." && !folders.has(at); at = dirname(at)) folders.add(at);
  return { files: new Set(paths), folders, code, layers };
}

const within = (path: string, folder: string): boolean => path === folder || path.startsWith(`${folder}/`);
const delivers = (path: string): boolean => DELIVERY.some((d) => within(path, d));
const packageOf = (path: string): string => path.split("/").slice(0, 2).join("/");
/** A text without its whole-line comments, so an import shown in one is not a use. */
const uncommented = (text: string): string => text.replace(/^\s*(\/\/|\/\*|\*).*$/gm, "");

/** The lowest folder that contains every one of `folders`. Pure. */
export function lowestCommon(folders: readonly string[]): string {
  const [first = "", ...rest] = folders;
  let parts = first.split("/");
  for (const folder of rest) {
    const other = folder.split("/");
    const at = parts.findIndex((p, i) => p !== other[i]);
    if (at >= 0) parts = parts.slice(0, at);
  }
  return parts.join("/");
}

/** The code files a file imports, type-only imports included. Pure. */
export function importsOf(tree: Tree, file: string): string[] {
  const out = new Set<string>();
  for (const m of allSpecifiers(uncommented(tree.code.get(file) ?? ""))) {
    const to = normalize(join(dirname(file), m[1]!));
    if (to !== file && tree.code.has(to)) out.add(to);
  }
  return [...out];
}

/** The code files a file names in a string, read against its own folder, the repository, its package and the package's src. Pure. */
function namedBy(tree: Tree, file: string): string[] {
  const own = packageOf(file);
  const out = new Set<string>();
  for (const m of uncommented(tree.code.get(file) ?? "").matchAll(PATH_LITERAL)) {
    const to = [normalize(join(dirname(file), m[1]!)), m[1]!, `${own}/${m[1]}`, `${own}/src/${m[1]}`].find((p) => tree.code.has(p));
    if (to !== undefined && to !== file) out.add(to);
  }
  return [...out];
}

/** Who uses each file. Tests, demos and commands are left out. Pure. */
export function usersOf(tree: Tree): Map<string, Users> {
  const imports = new Map<string, Set<string>>();
  const registrations = new Map<string, Set<string>>();
  const put = (into: Map<string, Set<string>>, to: string, by: string) => into.set(to, (into.get(to) ?? new Set()).add(by));
  for (const file of tree.code.keys()) {
    if (TEST.test(file) || COMMANDS.test(file)) continue;
    const imported = importsOf(tree, file);
    for (const to of imported) put(within(file, CLI) ? registrations : imports, to, file);
    for (const to of namedBy(tree, file)) if (!imported.includes(to)) put(registrations, to, file);
  }
  const files = new Set([...imports.keys(), ...registrations.keys()]);
  return new Map([...files].map((f) => [f, { imports: [...(imports.get(f) ?? [])].sort(), registrations: [...(registrations.get(f) ?? [])].sort() }]));
}

const documented = (tree: Tree, folder: string): boolean => tree.files.has(`${folder}/README.md`) || tree.files.has(`${folder}/module.json`);

/** True when the file is the way into a folder: its index, the module named like the folder beside it, or its only
 *  code beside other files. Pure. */
function isDoor(tree: Tree, file: string): boolean {
  const folder = dirname(file);
  const name = basename(file).replace(/(\.d)?\.[a-z]+$/, "");
  if (name === "index" || tree.folders.has(`${folder}/${name}`)) return true;
  const beside = [...tree.files].filter((f) => f !== file && dirname(f) === folder && !TEST.test(f));
  return beside.length > 0 && beside.every((f) => !CODE.test(f));
}

/** The nearest documented folder that holds the file, inside its unit and not the unit itself, or null. Pure. */
function innerUnit(tree: Tree, file: string): string | null {
  const unit = unitOf(file);
  for (let at = dirname(file); at !== unit && within(at, unit); at = dirname(at)) if (documented(tree, at)) return at;
  return null;
}

/** The verdict on one source file. Pure. */
export function verdictOf(tree: Tree, users: ReadonlyMap<string, Users>, file: string): Verdict {
  const placed = (reason: Reason): Verdict => ({ _tag: "placed", reason });
  const folder = dirname(file);
  const { imports = [], registrations = [] } = users.get(file) ?? {};
  if (COMMANDS.test(file)) return placed("command");
  if (GENERATED.test((tree.code.get(file) ?? "").split("\n").slice(0, 6).join(" "))) return placed("generated");
  if (!imports.length) return placed(registrations.length ? "registered" : "unused");
  if (importsOf(tree, file).filter((to) => /\/index\.[a-z]+$/.test(to)).length >= 3) return placed("collector");

  let by = [...imports, ...registrations];
  if (by.some((u) => packageOf(u) !== packageOf(file))) return placed("package-surface");
  const undelivered = by.filter((u) => !delivers(u));
  if (within(file, FUNCTIONS) && !undelivered.length) return placed("routed");
  if (undelivered.length && (within(file, FUNCTIONS) || undelivered.every((u) => within(u, FUNCTIONS)))) by = undelivered;

  const lowest = lowestCommon(by.map(dirname));
  if (within(folder, lowest)) return placed(folder === lowest ? "at-home" : "below-home");
  const home = lowest === FUNCTIONS ? dirname(FUNCTIONS) : lowest;
  if (within(folder, home)) return placed("below-home");
  if (within(home, folder)) return labelled(tree, file, home, { _tag: "misplaced", how: "too high", home, users: by });

  if (isDoor(tree, file)) return placed("door");
  const inner = innerUnit(tree, file);
  if (inner !== null && importsOf(tree, file).some((to) => within(to, inner))) return placed("offered");
  return labelled(tree, file, home, { _tag: "misplaced", how: "off to one side", home, users: by });
}

/** The verdict, unless layers.json gives the home another layer than the file. Pure. */
function labelled(tree: Tree, file: string, home: string, verdict: Verdict): Verdict {
  const none = /(?!)/;
  return labelOf(tree.layers, none, file) === labelOf(tree.layers, none, home) ? verdict : { _tag: "placed", reason: "other-layer" };
}

/** The verdict on every source file, by path. Pure. */
export function verdicts(tree: Tree): Map<string, Verdict> {
  const users = usersOf(tree);
  return new Map([...tree.code.keys()].filter((f) => !TEST.test(f)).sort().map((f) => [f, verdictOf(tree, users, f)]));
}

/** The files that break the rule, by path. Pure. */
export function misplaced(tree: Tree): Misplaced[] {
  return [...verdicts(tree)].flatMap(([file, v]) => v._tag === "misplaced" ? [{ file, how: v.how, home: v.home, users: v.users }] : []);
}

/** The finding in one sentence: where the file belongs and who uses it. Pure. */
export function messageOf(m: Misplaced): string {
  const names = m.users.slice(0, 3).join(", ") + (m.users.length > 3 ? ` and ${m.users.length - 3} more` : "");
  const routed = delivers(m.home) && !delivers(m.file) ? ` (or, when it serves one function, in that function's folder under ${FUNCTIONS}, which a route may reach into)` : "";
  return `${m.file} is ${m.how}: it belongs in ${m.home}${routed}, because ${m.users.length === 1 ? "its only user is" : `all ${m.users.length} files that use it are there:`} ${names}`;
}

/** What fails: a misplaced file the list lacks, and a listed file that is no longer misplaced. Pure. */
export function compare(found: readonly Misplaced[], listed: Listed): string[] {
  const known = new Set(listed.files);
  const now = new Set(found.map((m) => m.file));
  return [
    ...found.filter((m) => !known.has(m.file)).map(messageOf),
    ...listed.files.filter((f) => !now.has(f)).map((f) => `${f} is listed in ${LIST} and is no longer misplaced; run --fix to lower the list (it only shrinks)`),
  ];
}

/** The list without the files that are no longer misplaced. It never adds one. Pure. */
export function lowerList(found: readonly Misplaced[], listed: Listed): Listed {
  const now = new Set(found.map((m) => m.file));
  return { ...listed, files: listed.files.filter((f) => now.has(f)) };
}

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

/** Reads the tree at `root`: what git tracks and what it does not ignore, so a new file is judged before it is added. */
export const readTree = Effect.fn("codePlacement.readTree")(function* (root: string) {
  const fs = yield* Files;
  const git = yield* runProcess({ feature: "code placement", command: "git", args: ["ls-files", "--cached", "--others", "--exclude-standard"], cwd: root });
  if (git.status !== 0) return yield* new CannotRun({ message: `git ls-files at ${root}: ${git.stderr.trim()}` });
  const paths = [...new Set(git.stdout.split("\n").filter(Boolean))];
  const code = new Map<string, string>();
  for (const path of paths) {
    if (!path.startsWith("packages/") || !CODE.test(path) || !(yield* fs.exists(join(root, path)))) continue;
    code.set(path, yield* fs.readText(join(root, path)).pipe(Effect.mapError(cannot(path))));
  }
  const text = yield* fs.readText(join(root, LAYERS)).pipe(Effect.mapError(cannot(LAYERS)));
  const layers = yield* Effect.try({ try: () => parseLayers(text), catch: (e) => new CannotRun({ message: String(e), cause: e }) });
  return treeOf(paths, code, layers);
});

/** Judges the tree at `root` against its list. */
export const checkCodePlacement = Effect.fn("checkCodePlacement")(function* (root: string) {
  const tree = yield* readTree(root);
  const raw = yield* readJson(join(root, LIST)).pipe(Effect.mapError(cannot(LIST)));
  const listed = yield* Schema.decodeUnknownEffect(Listed)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `${LIST}: ${e.message}`, cause: e })));
  const found = misplaced(tree);
  return { tree, found, listed, errors: compare(found, listed) };
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : repository();
  await runMain(Effect.gen(function* () {
    const { tree, found, listed, errors } = yield* checkCodePlacement(root);
    if (args.includes("--fix")) {
      const lower = lowerList(found, listed);
      yield* writeJson(join(root, LIST), lower);
      console.log(`code placement: --fix took ${listed.files.length - lower.files.length} line(s) off ${LIST}; it never adds one`);
      return;
    }
    if (handOver(errors, `${found.length} file(s) sit away from everything that uses them, ${listed.files.length} listed in ${LIST}`)) return;
    if (args.includes("--json")) console.log(JSON.stringify({ errors, verdicts: Object.fromEntries(verdicts(tree)) }, null, 2));
    else {
      if (args.includes("--report")) for (const m of found) console.log(`  ${messageOf(m)}`);
      for (const e of errors) console.log(`FAIL  ${e}`);
      console.log(`${errors.length ? "FAIL" : "pass"}  code placement: ${found.length} file(s) sit away from everything that uses them, ${listed.files.length} listed in ${LIST}`);
    }
    if (errors.length) process.exitCode = 1;
  }));
}

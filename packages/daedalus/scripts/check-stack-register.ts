// The stack register check (EE-355): every technology a tracked package.json or pin file names is in packages/daedalus/scripts/stack-register.json at the version it pins.
//
//   node packages/daedalus/scripts/check-stack-register.ts [--json]
//
// The register (C2.8 section 10.2) names every language, runtime, library and tool Naive uses, with its version, what
// it is for, the master design view whose text names it, its standards catalog id, its status and its decision. This
// check holds it to two kinds of source. The manifests are every package.json git tracks, tools/repos/ left out as vendored
// source: each name in dependencies, devDependencies, peerDependencies, optionalDependencies and engines, except a
// package of this repository that another names (naive-framework in company/site/). The pin files are the ones PINS lists:
// the Lean toolchain, the Lean libraries lakefile.toml requires, the tla2tools jar packages/daedalus/scripts/tla.ts pins, the scanners src/scan/scanners.ts pins,
// and Postgres twice: the version the database tests accept and the image the site job of test.yml starts.
//
// Its rules, each pure so a test breaks it on a copy:
//   unlisted   a name a manifest or pin file holds is not in the register
//   version    a manifest or pin file holds another version than the register's (each manifest on its own)
//   stale      a register entry no manifest or pin file names
//   view       an entry's view is neither a docs/master view id nor "none"
//   standard   an entry's standard is not null and not a catalog id in packages/naive/src/terms/standards/
//   duplicate  the register lists a name twice
// A register that does not have the entry shape, a manifest that is not JSON, and git that cannot list the tracked
// files fail with CannotRun and exit 2.
//
// What it does not prove: that an entry's purpose or view is right, only that the view exists. An entry whose view is
// "none" passes, and the count of them is printed so it can only be seen going down.

import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { describe, handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { viewId } from "../src/checks/check-design-docs-baseline.ts";
import { listAt, repository } from "../src/where.ts";

export const REGISTER = listAt("packages/daedalus/scripts/stack-register.json");
export const MASTER = "docs/master";
export const STANDARDS = "packages/naive/src/terms/standards";
/** The manifest fields whose names the register must hold. */
export const FIELDS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies", "engines"] as const;

export const Entry = Schema.Struct({
  name: Schema.String,
  kind: Schema.Literals(["language", "runtime", "library", "tool"]),
  version: Schema.String,
  purpose: Schema.String,
  view: Schema.String,
  standard: Schema.NullOr(Schema.String),
  status: Schema.Literals(["adopted", "trial", "retired"]),
  decision: Schema.NullOr(Schema.String),
});
export type Entry = typeof Entry.Type;
export const Register = Schema.Struct({ says: Schema.String, entries: Schema.Array(Entry) });
export type Register = typeof Register.Type;

/** One place a manifest or pin file names a technology: the name, the version it holds, and the file and field. */
export interface Named { readonly name: string; readonly version: string; readonly where: string }

/** A file outside the manifests that pins a technology, and how its text gives each name and version. */
export interface Pin { readonly path: string; readonly read: (text: string) => readonly { name: string; version: string }[] }

export const PINS: readonly Pin[] = [
  // "leanprover/lean4:v4.35.0": the toolchain's name and its tag.
  { path: "packages/naive/lean/lean-toolchain", read: (text) => {
    const m = /^[^/\s]+\/([^:\s]+):(\S+)$/.exec(text.trim());
    return m ? [{ name: m[1]!, version: m[2]! }] : [];
  } },
  // Each [[require]] table: its name and the rev it pins.
  { path: "packages/naive/lean/lakefile.toml", read: (text) => text.split(/^\[\[/m).filter((t) => t.startsWith("require]]")).flatMap((t) => {
    const name = /^name\s*=\s*"([^"]+)"/m.exec(t)?.[1], rev = /^rev\s*=\s*"([^"]+)"/m.exec(t)?.[1];
    return name && rev ? [{ name, version: rev }] : [];
  }) },
  // TLA2TOOLS_PIN's version: the TLC jar every TLA+ model is checked with.
  { path: "packages/daedalus/scripts/tla.ts", read: (text) => {
    const version = /TLA2TOOLS_PIN\s*=\s*\{[^}]*?\bversion:\s*"([^"]+)"/.exec(text)?.[1];
    return version ? [{ name: "tla+", version }] : [];
  } },
  // Each scanner of the code we build: its name and its version (EE-729).
  { path: "packages/daedalus/src/scan/scanners.ts", read: (text) => [...text.matchAll(/^ {2}name: "([^"]+)",\n {2}version: "([^"]+)"/gm)].map((m) => ({ name: m[1]!, version: m[2]! })) },
  // POSTGRES_VERSION: the one major version the database tests run on.
  { path: "packages/naive/src/store/postgres/postgres-for-tests.ts", read: (text) => {
    const version = /\bPOSTGRES_VERSION\s*=\s*"([^"]+)"/.exec(text)?.[1];
    return version ? [{ name: "postgres", version }] : [];
  } },
  // "image: postgres:18": the server the site job starts, by its tag.
  { path: ".github/workflows/test.yml", read: (text) => [...text.matchAll(/^\s*image:\s*["']?postgres:([^\s"']+)/gm)].map((m) => ({ name: "postgres", version: m[1]! })) },
];

/** What the check knows exists: the view ids of docs/master and the standards catalog ids. */
export interface Known { readonly views: ReadonlySet<string>; readonly standards: ReadonlySet<string> }

/** Every name the manifests and pin files hold, a package of this repository left out. Pure. */
export function namedIn(manifests: readonly { path: string; json: unknown }[], pins: readonly { path: string; text: string }[]): Named[] {
  const record = (v: unknown): Record<string, unknown> => (v !== null && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {});
  const ours = new Set(manifests.map((m) => record(m.json).name).filter((n): n is string => typeof n === "string"));
  const fromManifests = manifests.flatMap(({ path, json }) => FIELDS.flatMap((field) =>
    Object.entries(record(record(json)[field])).filter(([name]) => !ours.has(name))
      .map(([name, version]) => ({ name, version: String(version), where: `${path} ${field}` }))));
  const fromPins = pins.flatMap(({ path, text }) => (PINS.find((p) => p.path === path)?.read(text) ?? []).map((n) => ({ ...n, where: path })));
  return [...fromManifests, ...fromPins];
}

/** What is wrong, one line per problem, each starting with its rule and the name. Pure. */
export function problems(register: Register, named: readonly Named[], known: Known): string[] {
  const byName = new Map<string, Entry>();
  const out: string[] = [];
  for (const e of register.entries) byName.set(e.name, e);
  for (const [name, n] of counts(register.entries.map((e) => e.name))) if (n > 1) out.push(`duplicate ${name} is listed ${n} times in ${REGISTER}`);
  for (const n of named) {
    const e = byName.get(n.name);
    if (!e) out.push(`unlisted ${n.name} ${n.version} in ${n.where} is not in ${REGISTER}`);
    else if (e.version !== n.version) out.push(`version ${n.name} ${n.version} in ${n.where}, the register holds ${e.version}`);
  }
  const seen = new Set(named.map((n) => n.name));
  for (const e of byName.values()) {
    if (!seen.has(e.name)) out.push(`stale ${e.name} is in ${REGISTER}, but no manifest or pin file names it`);
    if (e.view !== "none" && !known.views.has(e.view)) out.push(`view ${e.name} names ${e.view}, which is neither a ${MASTER} view id nor none`);
    if (e.standard !== null && !known.standards.has(e.standard)) out.push(`standard ${e.name} names ${e.standard}, which is not a catalog id in ${STANDARDS}/`);
  }
  return out;
}

const counts = (names: readonly string[]): Map<string, number> => {
  const m = new Map<string, number>();
  for (const n of names) m.set(n, (m.get(n) ?? 0) + 1);
  return m;
};

/** One run: how many entries, the manifests read, the names whose view is none, and the problems. */
export interface Result { readonly entries: number; readonly manifests: readonly string[]; readonly none: readonly string[]; readonly problems: readonly string[] }

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `check-stack-register: ${what}: ${describe(e)}`, cause: e });

const parse = (path: string, text: string) => Effect.try({ try: () => JSON.parse(text) as unknown, catch: (cause) => new CannotRun({ message: `check-stack-register: ${path} is not valid JSON`, cause }) });

export const checkStackRegister = Effect.fn("check-stack-register")(function* (root: string): Effect.fn.Return<Result, CannotRun, "kernel/Files" | "kernel/Process"> {
  const fs = yield* Files;
  const at = (path: string) => `${root}/${path}`;
  const register = yield* Schema.decodeUnknownEffect(Register)(yield* parse(REGISTER, yield* fs.readText(at(REGISTER)).pipe(Effect.mapError(cannot(REGISTER))))).pipe(
    Effect.mapError((cause) => new CannotRun({ message: `check-stack-register: ${REGISTER} does not have the register's shape: ${cause.message}`, cause })));
  const git = yield* runProcess({ feature: "check-stack-register", command: "git", args: ["ls-files", "--", "package.json", "*/package.json"], cwd: root }).pipe(Effect.mapError(cannot("git ls-files")));
  if (git.status !== 0) return yield* new CannotRun({ message: `check-stack-register: git ls-files: ${git.stderr.trim()}` });
  const paths = git.stdout.split("\n").filter((f) => (f === "package.json" || f.endsWith("/package.json")) && !f.startsWith("tools/repos/")).sort();
  const manifests: { path: string; json: unknown }[] = [];
  for (const path of paths) manifests.push({ path, json: yield* parse(path, yield* fs.readText(at(path)).pipe(Effect.mapError(cannot(path)))) });
  const pins: { path: string; text: string }[] = [];
  for (const { path } of PINS) if (yield* fs.exists(at(path))) pins.push({ path, text: yield* fs.readText(at(path)).pipe(Effect.mapError(cannot(path))) });
  const folders = yield* fs.listEntries(at(MASTER)).pipe(Effect.mapError(cannot(MASTER)));
  const views = new Set(folders.filter((e) => e.isDirectory).map((e) => viewId(e.name)).filter((id): id is string => id !== null));
  const standards = new Set((yield* fs.list(at(STANDARDS)).pipe(Effect.mapError(cannot(STANDARDS)))).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -".json".length)));
  return {
    entries: register.entries.length,
    manifests: paths,
    none: register.entries.filter((e) => e.view === "none").map((e) => e.name),
    problems: problems(register, namedIn(manifests, pins), { views, standards }),
  };
});

/** The lines a person reads: each problem, then a pass or FAIL line. Pure. */
export function report(r: Result): string[] {
  const summary = `${r.entries} entries over ${r.manifests.length} manifests and ${PINS.length} pin files; ${r.none.length} name no view (${r.none.join(", ")})`;
  return [...r.problems.map((p) => `  ${p}`), r.problems.length ? `FAIL  stack register: ${r.problems.length} problem${r.problems.length === 1 ? "" : "s"}, ${summary}` : `pass  stack register: ${summary}`];
}

if (import.meta.url === startedAs()) {
  const root = repository().replace(/\/$/, "");
  await runMain(Effect.gen(function* () {
    const r = yield* checkStackRegister(root);
    if (handOver(r.problems, `${r.entries} entries over ${r.manifests.length} manifests`)) return;
    if (process.argv.includes("--json")) console.log(JSON.stringify(r, null, 2));
    else for (const line of report(r)) console.log(line);
    if (r.problems.length) process.exitCode = 1;
  }));
}

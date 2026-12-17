// The stack register check (EE-355): every technology a tracked package.json or pin file names is in scripts/stack-register.json at the version it pins.
//
//   node scripts/check-stack-register.ts [--json]
//
// The register (C2.8 section 10.2) names every language, runtime, library and tool Naive uses, with its version, what
// it is for, the master design view whose text names it, its standards catalog id, its status and its decision. This
// check holds it to two kinds of source. The manifests are every package.json git tracks, repos/ left out as vendored
// source: each name in dependencies, devDependencies, peerDependencies, optionalDependencies and engines, except a
// package of this repository that another names (naive-framework in site/). The pin files are the ones PINS lists:
// the Lean toolchain, the Lean libraries lakefile.toml requires and the tla2tools jar scripts/tla.ts pins.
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
import { CannotRun } from "../packages/naive/src/core/effect/errors.ts";
import { VentureFs } from "../packages/naive/src/core/effect/fs.ts";
import { runProcess } from "../packages/naive/src/core/effect/process.ts";
import { runMain } from "../packages/naive/src/core/effect/run.ts";

export const REGISTER = "scripts/stack-register.json";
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

export const PINS: readonly Pin[] = [];

/** What the check knows exists: the view ids of docs/master and the standards catalog ids. */
export interface Known { readonly views: ReadonlySet<string>; readonly standards: ReadonlySet<string> }

/** Every name the manifests and pin files hold, a package of this repository left out. Pure. */
export function namedIn(_manifests: readonly { path: string; json: unknown }[], _pins: readonly { path: string; text: string }[]): Named[] {
  return [];
}

/** What is wrong, one line per problem, each starting with its rule and the name. Pure. */
export function problems(_register: Register, _named: readonly Named[], _known: Known): string[] {
  return [];
}

/** One run: how many entries, the manifests read, the names whose view is none, and the problems. */
export interface Result { readonly entries: number; readonly manifests: readonly string[]; readonly none: readonly string[]; readonly problems: readonly string[] }

export const checkStackRegister = Effect.fn("check-stack-register")(function* (_root: string): Effect.fn.Return<Result, CannotRun, "naive/VentureFs" | "naive/NaiveProcess"> {
  yield* VentureFs;
  yield* runProcess({ feature: "check-stack-register", command: "git", args: ["ls-files"] }).pipe(Effect.mapError((e) => new CannotRun({ message: String(e), cause: e })));
  return yield* new CannotRun({ message: "check-stack-register: skeleton" });
});

/** The lines a person reads: each problem, then a pass or FAIL line. Pure. */
export function report(_r: Result): string[] {
  return [];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
  await runMain(Effect.gen(function* () {
    const r = yield* checkStackRegister(root);
    if (process.argv.includes("--json")) console.log(JSON.stringify(r, null, 2));
    else for (const line of report(r)) console.log(line);
    if (r.problems.length) process.exitCode = 1;
  }));
}

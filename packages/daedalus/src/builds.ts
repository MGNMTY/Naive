// Where a build record lives (D11, EE-361). A build record is one pull request to this repository, `<id>.json`, and it
// sits in one of two folders: the product's builds in docs/master/builds/, and the build method's own, whose
// `realizes` names only the build method's views, beside the Daedalus part of the master design in
// docs/master/daedalus/builds/. A build is keyed by its id, never by its path: an id is unique across both folders, and
// every reader finds a record in either one. The preflight, the claim command, the roadmap's derived state, the
// deletions check and the build contract gates read these rules.
//
//   node packages/daedalus/src/builds.ts [--root <dir>]
//
// It fails on an id that is in both folders, and on a record in the other folder than its `realizes` names.

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";

/** The product's build records. */
export const BUILDS = "docs/master/builds";
/** The build method's own build records, beside its part of the master design. */
export const DAEDALUS_BUILDS = "docs/master/daedalus/builds";
/** Both folders a build record lives in, the product's first. */
export const BUILD_DIRS: readonly string[] = [BUILDS, DAEDALUS_BUILDS];

/** The build method's own views: build readiness, roadmap state and the build method in Effect. */
export const BUILD_METHOD_VIEWS: ReadonlySet<string> = new Set(["D11", "D12", "D14"]);

/** The id of the build record at `path`, or undefined when the path is not a build record. Pure. */
export function buildIdOf(path: string): string | undefined {
  for (const dir of BUILD_DIRS) {
    if (!path.startsWith(`${dir}/`) || !path.endsWith(".json")) continue;
    const id = path.slice(dir.length + 1, -".json".length);
    if (id !== "" && !id.includes("/")) return id;
  }
  return undefined;
}

/** The folder a record that realizes these views belongs in. A record that names no view is the product's. Pure. */
export function folderFor(realizes: readonly string[]): string {
  return realizes.length > 0 && realizes.every((v) => BUILD_METHOD_VIEWS.has(v)) ? DAEDALUS_BUILDS : BUILDS;
}

/**
 * The builds a change adds: the ids of the records it added, less the ids the base already holds in either folder, so
 * a record moved from one build folder to the other is not a new build. Pure.
 */
export function addedBuilds(atBase: Iterable<string>, addedPaths: readonly string[]): string[] {
  const was = new Set(atBase);
  const out: string[] = [];
  for (const p of addedPaths) {
    const id = buildIdOf(p);
    if (id !== undefined && !was.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

/** A build record as this check reads it: its id, the folder it sits in and the views it realizes. */
export interface Placed {
  readonly id: string;
  readonly dir: string;
  readonly realizes: readonly string[];
}

/** The ids that are in both folders, and the records in the other folder than their `realizes` names. Pure. */
export function buildErrors(placed: readonly Placed[]): string[] {
  const out: string[] = [];
  const homes = new Map<string, string[]>();
  for (const p of placed) homes.set(p.id, [...(homes.get(p.id) ?? []), p.dir]);
  for (const [id, dirs] of [...homes].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    if (dirs.length > 1) out.push(`${id}: a build id in ${dirs.join(" and ")}; an id names one build, so it is in one folder`);
  }
  for (const p of placed) {
    const home = folderFor(p.realizes);
    if (p.dir !== home) out.push(`${p.dir}/${p.id}.json: realizes ${p.realizes.join(", ") || "no view"}, so it belongs in ${home}/`);
  }
  return out;
}

/** One build record on disk: its id, its folder and its repository path. */
export interface Found {
  readonly id: string;
  readonly dir: string;
  readonly path: string;
}

/** Every build record under `root`, the product's folder first and each folder by name. A folder that is not there holds none. */
export const buildRecords = Effect.fn("daedalus.buildRecords")(function* (root: string): Effect.fn.Return<readonly Found[], CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const out: Found[] = [];
  for (const dir of BUILD_DIRS) {
    const entries = yield* fs.listEntries(join(root, dir)).pipe(Effect.mapError(cannot(dir)));
    for (const e of entries) {
      if (e.isDirectory || !e.name.endsWith(".json")) continue;
      out.push({ id: e.name.slice(0, -".json".length), dir, path: `${dir}/${e.name}` });
    }
  }
  return out;
});

/** Every build record's placement, with the views it realizes read from the file. */
export const placedOnDisk = Effect.fn("daedalus.placedBuilds")(function* (root: string): Effect.fn.Return<readonly Placed[], CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const out: Placed[] = [];
  for (const r of yield* buildRecords(root)) {
    const text = yield* fs.readText(join(root, r.path)).pipe(Effect.mapError(cannot(r.path)));
    const record = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Realizes))(text).pipe(
      Effect.mapError((e) => new CannotRun({ message: `${r.path}: ${e.message}`, cause: e })),
    );
    out.push({ id: r.id, dir: r.dir, realizes: record.realizes ?? [] });
  }
  return out;
});

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

/** The part of a build record this check reads: the views it realizes. */
export const Realizes = Schema.Struct({ realizes: Schema.optionalKey(Schema.Array(Schema.String)) });

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const errors = buildErrors(yield* placedOnDisk(root));
    if (handOver(errors)) return;
    for (const line of errors.length
      ? errors.map((e) => `FAIL  build records: ${e}`)
      : [`pass  build records: every id is in one of ${BUILD_DIRS.join(" and ")}, where its realizes names (D11, EE-361)`]) console.log(line);
    process.exitCode = errors.length ? 1 : 0;
  }));
}

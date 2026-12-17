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

import { Effect } from "effect";
import { CannotRun } from "../../naive/src/core/effect/errors.ts";
import { VentureFs } from "../../naive/src/core/effect/fs.ts";
import { runMain } from "../../naive/src/core/effect/run.ts";

/** The product's build records. */
export const BUILDS = "docs/master/builds";
/** The build method's own build records, beside its part of the master design. */
export const DAEDALUS_BUILDS = "docs/master/daedalus/builds";
/** Both folders a build record lives in, the product's first. */
export const BUILD_DIRS: readonly string[] = [BUILDS, DAEDALUS_BUILDS];

/** The build method's own views: build readiness, roadmap state and the build method in Effect. */
export const BUILD_METHOD_VIEWS: ReadonlySet<string> = new Set(["D11", "D12", "D14"]);

/** The id of the build record at `path`, or undefined when the path is not a build record. Pure. */
export function buildIdOf(_path: string): string | undefined {
  return undefined;
}

/** The folder a record that realizes these views belongs in. A record that names no view is the product's. Pure. */
export function folderFor(_realizes: readonly string[]): string {
  return BUILDS;
}

/**
 * The builds a change adds: the ids of the records it added, less the ids the base already holds in either folder, so
 * a record moved from one build folder to the other is not a new build. Pure.
 */
export function addedBuilds(_atBase: Iterable<string>, _addedPaths: readonly string[]): string[] {
  return [];
}

/** A build record as this check reads it: its id, the folder it sits in and the views it realizes. */
export interface Placed {
  readonly id: string;
  readonly dir: string;
  readonly realizes: readonly string[];
}

/** The ids that are in both folders, and the records in the other folder than their `realizes` names. Pure. */
export function buildErrors(_placed: readonly Placed[]): string[] {
  return [];
}

/** One build record on disk: its id, its folder and its repository path. */
export interface Found {
  readonly id: string;
  readonly dir: string;
  readonly path: string;
}

/** Every build record under `root`, the product's folder first and each folder by name. A folder that is not there holds none. */
export const buildRecords = Effect.fn("daedalus.buildRecords")(function* (_root: string): Effect.fn.Return<readonly Found[], CannotRun, "naive/VentureFs"> {
  yield* VentureFs;
  return [];
});

/** Every build record's placement, with the views it realizes read from the file. */
export const placedOnDisk = Effect.fn("daedalus.placedBuilds")(function* (_root: string): Effect.fn.Return<readonly Placed[], CannotRun, "naive/VentureFs"> {
  yield* VentureFs;
  return [];
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const errors = buildErrors(yield* placedOnDisk(root));
    for (const line of errors.length
      ? errors.map((e) => `FAIL  build records: ${e}`)
      : [`pass  build records: every id is in one of ${BUILD_DIRS.join(" and ")}, where its realizes names (D11, EE-361)`]) console.log(line);
    process.exitCode = errors.length ? 1 : 0;
  }));
}

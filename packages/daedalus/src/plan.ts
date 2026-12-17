// plan and scaffold (EE-354, C2.8 section 10.1, D14). The plan is the difference between the desired and the actual
// state: every module not built, failing ones first. Scaffold makes a declared module's folder: its README.md from the
// readme template and its module.json, in its zone's folder. Running it twice changes nothing; a path outside the
// zone's folder is refused, since it would be misplaced.
//
//   node packages/daedalus/src/plan.ts [--root <dir>] [--json]

import { Effect } from "effect";
import type { ModuleManifest } from "./manifest.ts";
import type { Placement } from "./placement.ts";
import type { IoError, Refused } from "../../naive/src/core/effect/errors.ts";

/** One line of the plan. */
export interface Step {
  readonly path: string;
  readonly state: Placement["state"];
  /** What to do, in one sentence. */
  readonly todo: string;
}

/** Every module not built, orphans and misplaced modules first, then by path. Pure. */
export function plan(placements: readonly Placement[]): Step[] {
  void placements;
  throw new Error("not built");
}

/** What scaffold wrote: the files it made, empty when the module was there already. */
export interface Scaffolded { readonly wrote: readonly string[] }

/** Make the module at `path` (repository-relative) under `root`. */
export const scaffold = Effect.fn("daedalus.scaffold")(function* (root: string, path: string, manifest: ModuleManifest): Effect.fn.Return<Scaffolded, IoError | Refused, "naive/VentureFs"> {
  void root; void path; void manifest;
  return yield* Effect.die("not built");
});

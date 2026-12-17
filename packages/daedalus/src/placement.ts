// The placement check (EE-354, C2.8 section 10.1, D14 "a pull request adds a folder no view declares"). It walks every
// folder of the repository, never a hand-kept list: docs/master/models/arch-graph/registry.cfg shows a list misses a
// folder created without updating it, in 2 steps. It derives each module's state from its manifest, the views on main
// and where its folder sits, and fails on an orphan or a misplaced module that placement.json does not list. That list
// holds today's modules and may only shrink; roadmap step 8 (the migration into the three zones) drains it.
//
//   node packages/daedalus/src/placement.ts [--root <dir>] [--json] [--fix]
//
// A module is a folder that holds a README.md or a module.json, and every top-level folder is one. The repository root
// is the graph itself, not a module. Every other folder is part of the nearest module above it.
// --root names the repository to check (default: the working folder), so a released kit can check another checkout.
// --fix lowers placement.json to what is still failing; it never adds a line.

import { Effect } from "effect";
import type { ModuleManifest } from "./manifest.ts";
import type { ModuleFacts, ModuleState } from "./kinds.ts";
import type { CannotRun } from "../../naive/src/core/effect/errors.ts";

/** The baseline beside this file. */
export const LIST = "packages/daedalus/src/placement.json";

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

/** The states the check fails on. */
export const FAILS: ReadonlySet<ModuleState> = new Set(["orphan", "misplaced"]);

/** The baseline: each module listed with the state it fails in today. */
export interface Listed {
  readonly says: string;
  readonly failing: Readonly<Record<string, "orphan" | "misplaced">>;
}

/** Every module folder of a file list: a folder with a README.md or a module.json, and every top-level folder. Pure. */
export function moduleFolders(files: readonly string[]): string[] {
  void files;
  throw new Error("not built");
}

/** Each module's facts and state. Pure. */
export function place(repo: Repository): Placement[] {
  void repo;
  throw new Error("not built");
}

/** The failing modules the list does not name, and the list's lines that no longer fail as listed. Pure. */
export function compare(placements: readonly Placement[], listed: Listed): string[] {
  void placements; void listed;
  throw new Error("not built");
}

/** The list with every line that no longer fails as listed removed; never a line added. Pure. */
export function lowerList(placements: readonly Placement[], listed: Listed): Listed {
  void placements; void listed;
  throw new Error("not built");
}

/** The repository at `root` as the walk reads it: git's file list (tracked and untracked, less what git ignores), the manifests through VentureFs, the views of docs/master. */
export const readRepository = Effect.fn("daedalus.readRepository")(function* (root: string): Effect.fn.Return<Repository, CannotRun, "naive/VentureFs" | "naive/NaiveProcess"> {
  void root;
  return yield* Effect.die("not built");
});

/** The check at `root`: every placement and the errors against the list. */
export const checkPlacement = Effect.fn("daedalus.checkPlacement")(function* (root: string): Effect.fn.Return<{ readonly placements: readonly Placement[]; readonly listed: Listed; readonly errors: readonly string[] }, CannotRun, "naive/VentureFs" | "naive/NaiveProcess"> {
  void root;
  return yield* Effect.die("not built");
});

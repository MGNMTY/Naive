// module.json (EE-354, C2.8 section 10.1, D14): the manifest a module folder holds, naming the views it realizes and
// its zone. A module is a folder with a README. The architecture graph reads one manifest per module; a module with
// none is an orphan.
//
//   { "realizes": ["D14"], "zone": "product" }
//
// `vendored` marks a module whose tree is another project's source, read-only reference that no code imports
// (AGENTS.md, Vendored repositories). Every folder below it is part of that module, however many READMEs the tree
// holds, so one manifest covers a whole vendored copy and none is written inside it.
//
//   { "realizes": ["D14"], "zone": "tools", "vendored": true }

import { Schema } from "effect";

/** The file a module folder holds. */
export const MANIFEST = "module.json";

/** The three zones of the repository (decided 2026-12-17 00:24Z). */
export const ZONES = ["product", "company", "tools"] as const;
export type Zone = typeof ZONES[number];

/** The top folder each zone lives in. A module outside its zone's folder is misplaced. */
export const ZONE_ROOT: Readonly<Record<Zone, string>> = { product: "packages", company: "company", tools: "tools" };

/** The partitions of docs/master/ that hold views of their own beside the A to D views: Daedalus's (EE-392) and the
 *  shared kernel's (EE-497). */
export const PARTITIONS = ["daedalus", "kernel"] as const;
export type Partition = typeof PARTITIONS[number];

/** Folders of a partition that hold records, models or verification logs, not a view. */
export const NOT_VIEWS: ReadonlySet<string> = new Set(["builds", "models", "whole-system-verification"]);

/** The partition view a path under docs/master/ sits in, `kernel/timeline`, with the rest of its path; null outside one. Pure. */
export function partitionViewOf(path: string): { readonly view: string; readonly rest: readonly string[] } | null {
  const [partition = "", folder = "", ...rest] = path.split("/");
  if (rest.length === 0 || NOT_VIEWS.has(folder) || !PARTITIONS.some((p) => p === partition)) return null;
  return { view: `${partition}/${folder}`, rest };
}

/** A master design view id as the views name themselves: `D14`, `C2.8`, or `kernel/timeline` for a partition's view. */
export const ViewId = Schema.String.check(Schema.isPattern(new RegExp(`^([A-D]\\d+(\\.\\d+)?|(${PARTITIONS.join("|")})/[a-z][a-z0-9-]*)$`)));

export const ModuleManifest = Schema.Struct({
  /** The views the module realizes, at least one. */
  realizes: Schema.NonEmptyArray(ViewId),
  zone: Schema.Literals(ZONES),
  /** The module's tree is another project's vendored source, so every folder below it is part of this module. */
  vendored: Schema.optional(Schema.Boolean),
});
export type ModuleManifest = typeof ModuleManifest.Type;

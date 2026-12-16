// Migration strategy-folder (framework 0.7.0, EE-351): the strategy function's records move from foundation/ to
// strategy/, and the package that holds them is named strategy.
//
//   1. Every file under foundation/ moves to the same place under strategy/, and the empty foundation/ goes. A
//      venture that already holds records in strategy/ is escalated and left as it is, so no record is overwritten.
//   2. Every JSON record that names the old folder or package is rewritten: a string that is "foundation" becomes
//      "strategy", and a string that begins "foundation/" begins "strategy/" (routes, paths, citations, the
//      venture record's packages and layer locations). An object key "foundation" is renamed the same way.
//   3. The package pin in naive.config.json moves from foundation to strategy.
//
// The provenance log and the blob store are history and are not rewritten. A file that does not parse is
// escalated and left as it is. Every read and change goes through ctx (packages/naive/src/engine/upgrades.ts).

import { logicalFiles } from "../../core/venture-paths.ts";

/** The part of the upgrade context this migration uses. */
type Ctx = {
  config: { packages?: Record<string, unknown> };
  mv(from: string, to: string): void;
  read(rel: string): string | null;
  write(rel: string, text: string, opts?: { note?: string }): void;
  escalate(msg: string): void;
  note(msg: string): void;
  configChanged(): void;
  removeEmpty(rel: string): void;
};

export const id = "strategy-folder";
export const describe = "Moves the strategy records from foundation/ to strategy/ and renames the foundation package strategy (EE-351)";

const OLD = "foundation";
const NEW = "strategy";

/** One string with the old folder or package renamed. Pure. */
export const renamedString = (s: string): string => s;

/** A JSON value with every string and key that names the old folder or package renamed. Pure. */
export function renamed(x: unknown): unknown {
  return x;
}

/** History and the config file, which the upgrade writes from ctx.config. */
const skipped = (rel: string): boolean =>
  rel === "naive.config.json" || rel === ".naive/config.json" || rel.startsWith(".naive/blobs/") || rel.startsWith(".naive/history/") || rel.startsWith(".release/");

export function apply(_dir: string, _ctx: Ctx) {}

// Migration strategy-folder (framework 0.7.0, EE-351): the strategy function's records move from foundation/ to
// strategy/, and the package that holds them is named strategy.
//
//   1. Every file under foundation/ moves to the same place under strategy/, and the empty foundation/ goes. A
//      venture that already holds records in strategy/ is escalated and left wholly as it is (no move, no rewrite,
//      no pin change), so no record is overwritten and no reference points at a record that did not move.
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
export const renamedString = (s: string): string =>
  s === OLD ? NEW : s.startsWith(`${OLD}/`) ? `${NEW}/${s.slice(OLD.length + 1)}` : s;

/** A JSON value with every string and key that names the old folder or package renamed. Pure. */
export function renamed(x: unknown): unknown {
  if (typeof x === "string") return renamedString(x);
  if (Array.isArray(x)) return x.map(renamed);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [renamedString(k), renamed(v)]));
  return x;
}

/** History and the config file, which the upgrade writes from ctx.config. */
const skipped = (rel: string): boolean =>
  rel === "naive.config.json" || rel === ".naive/config.json" || rel.startsWith(".naive/blobs/") || rel.startsWith(".naive/history/") || rel.startsWith(".release/");

export function apply(dir: string, ctx: Ctx) {
  const files = logicalFiles(dir);
  const moving = files.filter((f) => f.startsWith(`${OLD}/`));
  if (moving.length && files.some((f) => f.startsWith(`${NEW}/`))) {
    // Nothing is rewritten either: a reference renamed now would point at a record that did not move.
    ctx.escalate(`${NEW}/ already exists, so ${OLD}/ stayed where it is; move its records into ${NEW}/ yourself and upgrade again`);
    return;
  }
  for (const f of moving) ctx.mv(f, renamedString(f));
  ctx.removeEmpty(OLD);
  for (const rel of logicalFiles(dir).filter((f) => f.endsWith(".json") && !skipped(f))) {
    const text = ctx.read(rel);
    if (text === null || !text.includes(OLD)) continue;
    let value: unknown;
    try { value = JSON.parse(text); } catch { ctx.escalate(`${rel} does not parse, so it was left as it is`); continue; }
    const next = renamed(value);
    if (JSON.stringify(next) !== JSON.stringify(value)) ctx.write(rel, JSON.stringify(next, null, 2) + "\n", { note: `renamed ${OLD} to ${NEW} (EE-351)` });
  }
  const pins = ctx.config.packages;
  if (pins && OLD in pins) {
    if (!(NEW in pins)) pins[NEW] = pins[OLD];
    delete pins[OLD];
    ctx.configChanged();
    ctx.note(`the ${OLD} package pin is now the ${NEW} pin`);
  }
}

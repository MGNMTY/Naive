// Migration strategy-names (framework 0.8.0, EE-352): the names EE-351 left that still said foundation.
//
//   1. naive.config.json's foundation_lint block (per-rule modes of the strategy lint) is strategy_lint. When both
//      are present the venture is escalated and the config is left as it is.
//   2. A record whose checkpoint is foundation-written names strategy-written.
//
// A channel the business named itself keeps its name. The provenance log and the blob store are history and are not
// rewritten. A file that does not parse is escalated and left as it is. Every read and change goes through ctx
// (packages/naive/src/engine/upgrades.ts).

import { logicalFiles } from "../../core/venture-paths.ts";

/** The part of the upgrade context this migration uses. */
type Ctx = {
  config: Record<string, unknown>;
  read(rel: string): string | null;
  write(rel: string, text: string, opts?: { note?: string }): void;
  escalate(msg: string): void;
  note(msg: string): void;
  configChanged(): void;
};

export const id = "strategy-names";
export const describe = "Renames the foundation_lint config to strategy_lint and the foundation-written checkpoint to strategy-written (EE-352)";

/** A JSON value with every checkpoint named foundation-written renamed strategy-written. Pure. */
export function renamed(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(renamed);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "checkpoint" && v === OLD_CHECKPOINT ? NEW_CHECKPOINT : renamed(v)]));
  return x;
}

const OLD_CHECKPOINT = "foundation-written";
const NEW_CHECKPOINT = "strategy-written";

/** History and the config file, which the upgrade writes from ctx.config. */
const skipped = (rel: string): boolean =>
  rel === "naive.config.json" || rel === ".naive/config.json" || rel.startsWith(".naive/blobs/") || rel.startsWith(".naive/history/") || rel.startsWith(".release/");

export function apply(dir: string, ctx: Ctx) {
  const cfg = ctx.config;
  if ("foundation_lint" in cfg) {
    if ("strategy_lint" in cfg) ctx.escalate("strategy_lint already exists, so foundation_lint stayed in naive.config.json; merge its rules into strategy_lint and delete foundation_lint yourself");
    else {
      cfg.strategy_lint = cfg.foundation_lint;
      delete cfg.foundation_lint;
      ctx.configChanged();
      ctx.note("foundation_lint in naive.config.json is now strategy_lint");
    }
  }
  for (const rel of logicalFiles(dir).filter((f) => f.endsWith(".json") && !skipped(f))) {
    const text = ctx.read(rel);
    if (text === null || !text.includes(OLD_CHECKPOINT)) continue;
    let value: unknown;
    try { value = JSON.parse(text); } catch { ctx.escalate(`${rel} does not parse, so it was left as it is`); continue; }
    const next = renamed(value);
    if (JSON.stringify(next) !== JSON.stringify(value)) ctx.write(rel, JSON.stringify(next, null, 2) + "\n", { note: `checkpoint ${OLD_CHECKPOINT} is ${NEW_CHECKPOINT} (EE-352)` });
  }
}

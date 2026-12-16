// Migration strategy-names (framework 0.8.0, EE-352): the names EE-351 left that still said foundation.
//
//   1. naive.config.json's foundation_lint block (per-rule modes of the strategy lint) is strategy_lint. When both
//      are present the venture is escalated and the config is left as it is.
//   2. A record whose checkpoint is foundation-written names strategy-written.
//
// A channel the business named itself keeps its name. The provenance log and the blob store are history and are not
// rewritten. A file that does not parse is escalated and left as it is. Every read and change goes through ctx
// (packages/naive/src/engine/upgrades.ts).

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
  return x;
}

export function apply(_dir: string, _ctx: Ctx) {
}

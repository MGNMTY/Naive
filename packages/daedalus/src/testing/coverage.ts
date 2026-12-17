// What the corpus must cover, derived from the tree on every run (EE-359). Every check entry needs a known-good case
// (so a check that fails on main is never counted as firing, HealthRun.tla nobaseline.cfg) and a known-bad case. Every
// check file and every model config in the tree is in the corpus or in the baseline, and the baseline may only shrink.
import { Schema } from "effect";
import type { Case, CheckEntry } from "./case.ts";

/** The checks and models not in the corpus yet. Step 8 and later passes drain it; a line may only go. */
export const Baseline = Schema.Struct({
  about: Schema.String,
  checks: Schema.Array(Schema.String),
  models: Schema.Array(Schema.String),
});
export type Baseline = typeof Baseline.Type;

/** What the tree holds: the check files (`check-*.ts` under checks/ and platform/) and each model's configs. */
export type Tree = {
  readonly checkFiles: readonly string[];
  readonly models: ReadonlyMap<string, readonly string[]>;
};

/** One thing the corpus does not cover, or covers wrongly. */
export type Gap = { readonly about: string; readonly problem: string };

/** Every gap between the corpus, the baseline and the tree. Empty when the corpus is whole. Pure. */
export function coverage(tree: Tree, entries: readonly CheckEntry[], cases: readonly Case[], baseline: Baseline): Gap[] {
  return [{ about: "coverage", problem: "not built" }];
}

// What the corpus must cover, derived from the tree on every run (EE-359). Every check entry needs a known-good case
// (so a check that fails on main is never counted as firing, HealthRun.tla nobaseline.cfg) and a known-bad case. Every
// check file and every model config in the tree is in the corpus or in the baseline, and the baseline may only shrink.
import { Schema } from "effect";
import type { Rule } from "../rules/schema.ts";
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
  const gaps: Gap[] = [];
  const ids = new Set<string>();
  for (const e of entries) {
    if (ids.has(e.id)) gaps.push({ about: e.id, problem: "two check entries have this id" });
    ids.add(e.id);
  }
  const seen = new Set<string>();
  for (const c of cases) {
    if (seen.has(c.id)) gaps.push({ about: c.id, problem: "two cases have this id" });
    seen.add(c.id);
    if (!ids.has(c.check)) gaps.push({ about: c.id, problem: `names ${c.check}, which no check entry has` });
    if (c.source._tag === "model" && !(tree.models.get(c.source.model) ?? []).includes(c.source.cfg)) {
      gaps.push({ about: c.id, problem: `names ${c.source.model}/${c.source.cfg}, which the tree does not hold` });
    }
  }
  for (const e of entries) {
    const mine = cases.filter((c) => c.check === e.id);
    if (!mine.some((c) => c.expect === "pass")) gaps.push({ about: e.id, problem: "has no known-good case, so a check that fails on main would count as firing" });
    if (!mine.some((c) => c.expect === "fail")) gaps.push({ about: e.id, problem: "has no known-bad case, so nothing shows it still fires" });
  }
  const files = new Set(entries.map((e) => e.file));
  for (const f of tree.checkFiles) {
    if (!files.has(f) && !baseline.checks.includes(f)) gaps.push({ about: f, problem: "is a check in neither the corpus nor the baseline: give it a check entry with a known-good and a known-bad case" });
  }
  for (const f of baseline.checks) {
    if (files.has(f) || !tree.checkFiles.includes(f)) gaps.push({ about: f, problem: "is covered or gone: remove it from the baseline" });
  }
  const covered = (model: string, cfgs: readonly string[]) =>
    cfgs.length > 0 && cfgs.every((cfg) => cases.some((c) => c.source._tag === "model" && c.source.model === model && c.source.cfg === cfg));
  for (const [model, cfgs] of tree.models) {
    if (cfgs.length === 0) continue;
    if (!covered(model, cfgs) && !baseline.models.includes(model)) gaps.push({ about: model, problem: "is a model whose configs are in neither the corpus nor the baseline: add a case per config" });
  }
  for (const m of baseline.models) {
    const cfgs = tree.models.get(m);
    if (cfgs === undefined || cfgs.length === 0 || covered(m, cfgs)) gaps.push({ about: m, problem: "is covered or gone: remove it from the baseline" });
  }
  return gaps;
}

/** Every rule in force whose check is written and that the corpus gives no check entry, so nothing shows its check still refuses a fault. Pure. */
export function rulesUnproven(rules: readonly Rule[], entries: readonly CheckEntry[]): Gap[] {
  const proven = new Set<string>(entries.map((e) => e.id));
  return rules
    .filter((r) => r.retired === undefined && r.run._tag === "command" && r.run.argv.length > 0 && !proven.has(r.id))
    .map((r) => ({ about: r.id, problem: "is a rule with no check entry in the corpus: give it one, with a known-good case and a case it must refuse" }));
}

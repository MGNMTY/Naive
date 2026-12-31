// Every model of the repository, checked in one run (EE-762). A model config says nothing by itself about whether TLC
// should find it holding or breaking, so the corpus says it: one case per config, with the rule a bug config breaks.
// A config that misses its verdict, that no case speaks for, or that TLC cannot run is a finding naming the config.
import { Effect } from "effect";
import { join } from "node:path";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import type { InProcessResult } from "../rules/dispatch.ts";
import type { Case } from "./case.ts";
import type { Gap } from "./coverage.ts";
import { CORPUS, loadCorpus, runCorpus, type Result } from "./runner.ts";

/** The rule, and the corpus's check entry, that runs TLC. */
export const TLC = "daedalus:tlc";

/** One config of one model: the folder that holds both, as a path inside the repository, and the config's file name. */
export interface ModelConfig { readonly folder: string; readonly cfg: string }

/** Folders that hold no model of this repository: installed and built code, and at the top the vendored repositories. */
const SKIPPED = new Set(["node_modules", "dist"]);
const skipped = (folder: string, name: string): boolean => SKIPPED.has(name) || name.startsWith(".") || (folder === "" && name === "tools");

const pathOf = (m: ModelConfig): string => `${m.folder}/${m.cfg}`;

/** Every config beside a TLA+ module in the checkout at `root`, wherever its folder is, in the order of its path. */
export const modelConfigs = Effect.fn("daedalus.modelConfigs")(function* (root: string): Effect.fn.Return<readonly ModelConfig[], CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const found: ModelConfig[] = [];
  const left = [""];
  for (let folder = left.pop(); folder !== undefined; folder = left.pop()) {
    const at = folder;
    const entries = yield* fs.listEntries(join(root, at)).pipe(Effect.mapError((e) => new CannotRun({ message: `cannot list ${at}: ${e.message}` })));
    if (entries.some((e) => !e.isDirectory && e.name.endsWith(".tla"))) {
      for (const e of entries) if (!e.isDirectory && e.name.endsWith(".cfg")) found.push({ folder: at, cfg: e.name });
    }
    for (const e of entries) if (e.isDirectory && !skipped(at, e.name)) left.push(at === "" ? e.name : `${at}/${e.name}`);
  }
  return found.sort((a, b) => (pathOf(a) < pathOf(b) ? -1 : 1));
});

/** The config a TLC case runs, or undefined when the case runs another check. Pure. */
const ranBy = (c: Case): string | undefined => (c.check === TLC && c.args?.[0] !== undefined && c.args[1] !== undefined ? `${c.args[0]}/${c.args[1]}` : undefined);

/** Every config no case speaks for. Pure. */
export function unspoken(configs: readonly ModelConfig[], cases: readonly Case[]): readonly Gap[] {
  const spoken = new Set(cases.map(ranBy));
  return configs.filter((m) => !spoken.has(pathOf(m))).map((m) => ({ about: pathOf(m), problem: "is a model config no case speaks for: add a case that says whether it holds, or which rule it breaks" }));
}

/** What a missed verdict is, said about the config. Pure. */
export function missOf(r: Result): string {
  const wanted = r.case.expect === "pass" ? "should hold" : `should print "${r.case.says}"`;
  return r.outcome === "cannot-run" ? `could not be checked: ${r.observed.text.slice(0, 400)}` : `${wanted}, and TLC says it ${r.observed.text}`;
}

/** Runs TLC on every config of every model in the checkout at `root`. */
export const checkEveryModel = Effect.fn("daedalus.checkEveryModel")(function* (root: string): Effect.fn.Return<InProcessResult, CannotRun, "kernel/Files" | "kernel/Process"> {
  const fs = yield* Files;
  const configs = yield* modelConfigs(root);
  if (configs.length === 0) return yield* new CannotRun({ message: `${root} holds no model, so there is nothing for TLC to check` });
  const corpus = (yield* fs.exists(join(root, CORPUS, "checks.json"))) ? yield* loadCorpus(root) : undefined;
  const cases = (corpus?.cases ?? []).filter((c) => ranBy(c) !== undefined);
  const results = corpus === undefined ? [] : yield* runCorpus(root, { ...corpus, cases });
  const missed = results.filter((r) => r.outcome !== "ok");
  if (results.length > 0 && results.every((r) => r.outcome === "cannot-run")) return yield* new CannotRun({ message: `TLC could check none of the ${results.length} model configs: ${missed[0]!.observed.text.slice(0, 400)}` });
  const findings = [
    ...missed.map((r) => ({ file: ranBy(r.case)!, message: missOf(r) })),
    ...unspoken(configs, cases).map((g) => ({ file: g.about, message: g.problem })),
  ].sort((a, b) => (a.file < b.file ? -1 : 1));
  return {
    ok: findings.length === 0,
    findingsCount: findings.length,
    summary: `${findings.length === 0 ? "OK" : "FAIL"}  ${TLC}: ${results.length - missed.length} of ${configs.length} model configs reach the verdict their case gives`,
    output: findings.map((f) => `FAIL  ${f.file} ${f.message}`).join("\n"),
    findings,
  };
});

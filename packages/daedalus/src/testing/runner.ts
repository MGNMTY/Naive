// Runs the corpus (EE-359): the canary on the branch under test, the health run on main. Each case with edits runs in
// its own git worktree under node_modules/.cache/daedalus/, so the checkout under test is never written and node finds
// the checkout's own node_modules. The base edits are committed first and the change on top, so a check that reads
// a pull request (preflight) sees one. Files through VentureFs, processes through NaiveProcess (EE-125).
import { Effect, Schema } from "effect";
import { join } from "node:path";
import { CannotRun, type IoError, type NotFound, type Refused } from "../../../naive/src/core/effect/errors.ts";
import { VentureFs } from "../../../naive/src/core/effect/fs.ts";
import { runProcess } from "../../../naive/src/core/effect/process.ts";
import { tlaJar } from "../../../../scripts/tla.ts";
import { Case, CheckEntry, type Edit, type Observed, type Outcome } from "./case.ts";
import { Baseline, type Tree } from "./coverage.ts";

/** The corpus beside this folder: the check registry, one file per case, and the baseline. */
export const CORPUS = "packages/daedalus/corpus";

export type Corpus = { readonly entries: readonly CheckEntry[]; readonly cases: readonly Case[]; readonly baseline: Baseline };

/** One case's result. */
export type Result = { readonly case: Case; readonly observed: Observed; readonly outcome: Outcome };

/** Reads and decodes the corpus of the kit at `kit` (a checkout holding packages/daedalus). */
export const loadCorpus = Effect.fn("daedalus.loadCorpus")(function* (kit: string): Effect.fn.Return<Corpus, CannotRun, "naive/VentureFs"> {
  return yield* new CannotRun({ message: "loadCorpus: not built" });
});

/** The check files and model configs in the checkout at `root`, for coverage. */
export const readTree = Effect.fn("daedalus.readTree")(function* (root: string): Effect.fn.Return<Tree, CannotRun, "naive/VentureFs"> {
  return yield* new CannotRun({ message: "readTree: not built" });
});

/** Applies one edit to the checkout at `dir`. */
export const applyEdit = Effect.fn("daedalus.applyEdit")(function* (dir: string, edit: Edit): Effect.fn.Return<void, CannotRun, "naive/VentureFs"> {
  return yield* new CannotRun({ message: "applyEdit: not built" });
});

/** Runs one case against the checkout at `root` and judges it. A check that cannot run is an outcome, never a failure of the run. */
export const runCase = Effect.fn("daedalus.runCase")(function* (root: string, entry: CheckEntry, c: Case): Effect.fn.Return<Result, never, "naive/VentureFs" | "naive/NaiveProcess"> {
  return { case: c, observed: { verdict: "cannot-run", text: "runCase: not built" }, outcome: "cannot-run" };
});

/** Runs every case of the corpus against the checkout at `root`, one at a time (each case's worktree is its own). */
export const runCorpus = Effect.fn("daedalus.runCorpus")(function* (root: string, corpus: Corpus): Effect.fn.Return<readonly Result[], never, "naive/VentureFs" | "naive/NaiveProcess"> {
  return [];
});

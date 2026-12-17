// The health run's reads and writes on GitHub, through `gh api` (the CLI the workflow is given a token for), as
// Effect programs. Which issue to open, comment on or close is decided by issuePlan in health.ts; this only carries it.
import { Effect } from "effect";
import { CannotRun } from "../../../naive/src/core/effect/errors.ts";
import { type Action, type OpenIssue } from "./health.ts";

/** The open health issues of `repo` (owner/name). */
export const openIssues = Effect.fn("daedalus.openIssues")(function* (repo: string): Effect.fn.Return<readonly OpenIssue[], CannotRun, "naive/NaiveProcess"> {
  return yield* new CannotRun({ message: "openIssues: not built" });
});

/** Carries out each action on `repo`. */
export const carryOut = Effect.fn("daedalus.carryOut")(function* (repo: string, actions: readonly Action[]): Effect.fn.Return<void, CannotRun, "naive/NaiveProcess"> {
  return yield* new CannotRun({ message: "carryOut: not built" });
});

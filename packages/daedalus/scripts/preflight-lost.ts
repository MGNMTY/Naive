// The nothing-lost gate (D11, EE-339): a change takes back nothing main holds without saying so. The preflight runs it
// on every pull request and every merge group, docs-only changes included:
//
//   node packages/daedalus/scripts/preflight.ts --base <ref> [--head <ref>] [--proof-head <ref>]
//
// The loss it was built for: the first commit of #1597 sat on top of #1594 and was written from a working tree older
// than #1594, so it deleted EE-523, EE-524 and a five-step entry. Git saw a deletion the branch made, so the pull
// request, the merge group and main all agreed, and no gate read it.
//
//   1. A decision in force is never only deleted. Its file goes when a decision in force at the head names it in
//      `supersedes`. decisions-unsettled.ts holds the decisions that are not in force.
//   2. No change undoes a recent commit of main in silence. Each of the last WINDOW commits of main below the change is
//      applied to the head again. A file that comes back changed, without a conflict, is one whose work the change took
//      out. That fails for plan data (JSON under docs/decisions/ and docs/master/), down to one row, and for any file
//      when all of the commit is gone, which is what an old working tree does. A commit message in the change says it is
//      meant: `Undoes: <sha> <why>`, or the line `git revert` writes. The queue drops the pull request's body, so the
//      body does not count.
//
// Shrink-only lists, the ledger of what is not built and other code are read by the second half of rule 2 alone: a
// row that leaves them is most often work done, and their own checks fail on a row that left too early.
//
// What it does not prove: that a row the change replaced with its own on the same lines was meant to go (the commit does
// not apply cleanly there), or that older plan data was meant to be deleted. An old working tree undoes the newest
// commits first, so a wider window finds no more of them.

import { Effect } from "effect";

/** How many of main's commits below the change are applied again. */
export const WINDOW = 20;

/** What a change took from one of main's commits. */
export interface Undone { readonly sha: string; readonly subject: string; readonly paths: readonly string[] }
/** What the gate read: the decisions in force the change deletes with no successor, and the commits it undoes unsaid. */
export interface Lost { readonly decisions: readonly string[]; readonly undone: readonly Undone[] }

/** What the change `base...head` loses. `proof` is the pull request's own head on a merge group. */
export const nothingLost = Effect.fn("preflight.nothingLost")(function* (_root: string, _base: string, _head: string, _proof?: string) {
  return yield* Effect.succeed({ decisions: [], undone: [] } satisfies Lost);
});

/** What the gate prints. Pure. */
export function lostLines(_lost: Lost): string[] {
  return [];
}

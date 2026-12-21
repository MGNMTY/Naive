// The branch sweep's rules (EE-333: short-lived branches off main). A branch is done when its pull request merged or
// was closed. GitHub deletes a merged pull request's branch itself, but not a closed one's, and not one whose merge
// went another way, so finished branches pile up. This file decides, per branch, whether to delete it, report it or
// leave it. It is pure: .github/workflows/daedalus-branch-sweep.yml gathers the facts and applies the verdicts.
//
// Nothing is lost by a delete: GitHub keeps every pull request's commits under refs/pull/<number>/head, and a branch
// is deleted only when its tip is exactly the head its newest pull request closed at. A branch with commits no pull
// request holds is never deleted, only reported.

/** A closed, unmerged pull request's branch is kept this long, so a re-cut can still reopen it. */
export const CLOSED_GRACE_MS = 7 * 24 * 60 * 60 * 1000;
/** A branch with no pull request is reported once it has had no commit for this long. */
export const STALE_MS = 14 * 24 * 60 * 60 * 1000;

export interface PullOfBranch { readonly number: number; readonly state: "open" | "closed"; readonly merged: boolean; readonly head: string; readonly closedAt: number | null }
export interface BranchFacts {
  readonly name: string;
  /** The commit the branch points at. */
  readonly tip: string;
  readonly protected: boolean;
  /** When its tip was committed, in milliseconds. */
  readonly committedAt: number;
  /** Every pull request of this repository opened from the branch, in any state. */
  readonly pulls: readonly PullOfBranch[];
}
export type Verdict =
  | { readonly branch: string; readonly action: "keep" }
  | { readonly branch: string; readonly action: "delete"; readonly why: string }
  | { readonly branch: string; readonly action: "report"; readonly why: string };

const QUEUE = "gh-readonly-queue/";

/** One verdict per branch, in name order. Pure. */
export function sweep(branches: readonly BranchFacts[], defaultBranch: string, now: number): Verdict[] {
  return [...branches].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)).map((b): Verdict => {
    const keep: Verdict = { branch: b.name, action: "keep" };
    if (b.name === defaultBranch || b.protected || b.name.startsWith(QUEUE)) return keep;
    if (b.pulls.some((p) => p.state === "open")) return keep;
    if (b.pulls.length === 0) {
      return now - b.committedAt > STALE_MS ? { branch: b.name, action: "report", why: `no pull request and no commit for ${STALE_MS / 86_400_000} days` } : keep;
    }
    const last = [...b.pulls].sort((x, y) => (y.closedAt ?? 0) - (x.closedAt ?? 0))[0]!;
    if (last.head !== b.tip) return { branch: b.name, action: "report", why: `commits after pull request ${last.number} closed` };
    if (last.merged) return { branch: b.name, action: "delete", why: `pull request ${last.number} merged` };
    return now - (last.closedAt ?? now) > CLOSED_GRACE_MS ? { branch: b.name, action: "delete", why: `pull request ${last.number} closed` } : keep;
  });
}

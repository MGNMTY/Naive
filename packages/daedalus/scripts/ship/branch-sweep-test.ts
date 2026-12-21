// Tests the branch sweep's rules (branch-sweep.ts): one case per reason a branch is deleted, and one for each it is kept.
//   node packages/daedalus/scripts/ship/branch-sweep-test.ts
import assert from "node:assert/strict";
import { CLOSED_GRACE_MS, STALE_MS, sweep, type BranchFacts } from "./branch-sweep.ts";

const now = Date.parse("2026-12-21T14:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const merged: BranchFacts = {
  name: "claude/done", tip: "aaa", protected: false, committedAt: now - 9 * DAY,
  pulls: [{ number: 7, state: "closed", merged: true, head: "aaa", closedAt: now - 1000 }],
};
const closed: BranchFacts = { ...merged, name: "claude/closed", pulls: [{ number: 8, state: "closed", merged: false, head: "aaa", closedAt: now - CLOSED_GRACE_MS - 1 }] };
const verdict = (b: BranchFacts) => { const v = sweep([b], "main", now)[0]!; return `${v.action}${"why" in v ? `: ${v.why}` : ""}`; };
let n = 0;
const ok = (name: string, got: unknown, want: unknown) => { assert.deepEqual(got, want, name); n++; console.log(`ok ${name}`); };

ok("a branch whose pull request merged is deleted at once", verdict(merged), "delete: pull request 7 merged");
ok("a branch whose pull request was closed unmerged is deleted after the grace", verdict(closed), "delete: pull request 8 closed");
ok("a branch whose pull request was closed inside the grace is kept, so a re-cut can still reopen it",
  verdict({ ...closed, pulls: [{ ...closed.pulls[0]!, closedAt: now - CLOSED_GRACE_MS + 1000 }] }), "keep");
ok("a branch with an open pull request is kept, even when an older one merged",
  verdict({ ...merged, pulls: [...merged.pulls, { number: 9, state: "open", merged: false, head: "aaa", closedAt: null }] }), "keep");
ok("a branch that moved after its pull request closed holds commits no pull request keeps, so it is reported, not deleted",
  verdict({ ...merged, tip: "bbb" }), "report: commits after pull request 7 closed");
ok("the newest pull request decides: closed long ago, then merged", verdict({ ...merged, pulls: [closed.pulls[0]!, merged.pulls[0]!] }), "delete: pull request 7 merged");
ok("the default branch is never touched", verdict({ ...merged, name: "main" }), "keep");
ok("a protected branch is never touched", verdict({ ...merged, protected: true }), "keep");
ok("the merge queue's own branches are never touched", verdict({ ...merged, name: "gh-readonly-queue/main/pr-7-abc" }), "keep");
ok("a branch with no pull request is never deleted: a fresh one is kept", verdict({ ...merged, pulls: [], committedAt: now - STALE_MS + 1000 }), "keep");
ok("a branch with no pull request and no commit for a long time is reported for a person or its owner to settle",
  verdict({ ...merged, pulls: [], committedAt: now - STALE_MS - 1 }), "report: no pull request and no commit for 14 days");
ok("every branch gets one verdict, in name order", sweep([closed, merged], "main", now).map((v) => v.branch), ["claude/closed", "claude/done"]);
console.log(`\n${n} passed`);

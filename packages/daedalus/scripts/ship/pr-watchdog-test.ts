// Tests the PR watchdog's rules (pr-watchdog.ts): one case per finding, and one case each rule must not fire.
//   node packages/daedalus/scripts/ship/pr-watchdog-test.ts
import assert from "node:assert/strict";
import { diagnose, GRACE_MS, HUNG_MS, marker, message, queueRunsOf, waitingOn, type PullFacts, type Run } from "./pr-watchdog.ts";

const now = Date.parse("2026-12-16T06:30:00Z");
const green: PullFacts = {
  number: 1, draft: false, labels: [], head: "abcdef1234567", pushedAt: now - 2 * GRACE_MS, autoMerge: true,
  checks: [{ name: "test", status: "completed", conclusion: "success" }, { name: "docs-required", status: "completed", conclusion: "success" }],
  statuses: [{ context: "verifier", state: "success" }],
  runs: [{ id: 7, name: "test", status: "completed", conclusion: "cancelled" }, { id: 8, name: "verifier-agent", status: "completed", conclusion: "failure" }],
  queueRuns: [],
};
const kinds = (pr: PullFacts) => diagnose(pr, now).map((f) => `${f.kind}${"check" in f ? ` ${f.check}` : ""}`);
let n = 0;
const ok = (name: string, got: string[], want: string[]) => { assert.deepEqual(got, want, name); n++; console.log(`ok ${name}`); };

ok("green with auto-merge on is quiet", kinds(green), []);
ok("a draft is never flagged", kinds({ ...green, draft: true, checks: [] }), []);
ok("a pull request labelled hold is never flagged", kinds({ ...green, labels: ["hold"], checks: [] }), []);
ok("green, clean and auto-merge on past the grace is merged", kinds({ ...green, mergeable: "clean" }), ["stuck-auto-merge"]);
ok("green and clean inside the grace is left to auto-merge", kinds({ ...green, mergeable: "clean", pushedAt: now - GRACE_MS / 2 }), []);
ok("green but blocked is not merged", kinds({ ...green, mergeable: "blocked" }), []);
ok("green with auto-merge off is flagged", kinds({ ...green, autoMerge: false }), ["no-auto-merge"]);
ok("a test that never started is flagged after the grace", kinds({ ...green, checks: green.checks.slice(1) }), ["never-started test"]);
ok("a missing check inside the grace is quiet", kinds({ ...green, pushedAt: now - GRACE_MS / 2, checks: green.checks.slice(1) }), []);
ok("no verifier status is flagged", kinds({ ...green, statuses: [] }), ["never-started verifier"]);
ok("a cancelled test names its run to re-run",
  diagnose({ ...green, checks: [{ name: "test", status: "completed", conclusion: "cancelled" }, green.checks[1]!] }, now).map((f) => JSON.stringify(f)),
  [JSON.stringify({ kind: "stopped", check: "test", rerun: 7 })]);
ok("a run already re-run to the cap is not re-run again",
  diagnose({ ...green, runs: [{ id: 7, name: "test", status: "completed", conclusion: "cancelled", run_attempt: 3 }], checks: [{ name: "test", status: "completed", conclusion: "cancelled" }, green.checks[1]!] }, now).map((f) => JSON.stringify(f)),
  [JSON.stringify({ kind: "stopped", check: "test", rerun: null })]);
ok("a verifier with no verdict names its run", kinds({ ...green, statuses: [{ context: "verifier", state: "error" }] }), ["stopped verifier"]);
const redTest: PullFacts = { ...green, checks: [{ name: "test", status: "completed", conclusion: "failure" }, { name: "test shard 3", status: "completed", conclusion: "failure" }, green.checks[1]!] };
ok("a red test tells the owner which job failed", diagnose(redTest, now).map((f) => JSON.stringify(f)), [JSON.stringify({ kind: "red", check: "test", failing: ["test shard 3"] })]);
ok("the red notice names the failing job", [String(message(redTest.head, diagnose(redTest, now)[0]!).includes("`test shard 3` failed"))], ["true"]);
ok("a test that failed only by cancelled shards is re-run",
  diagnose({ ...green, runs: [{ id: 9, name: "test", status: "completed", conclusion: "failure", cancelled_only: true }], checks: [{ name: "test", status: "completed", conclusion: "failure" }, green.checks[1]!] }, now).map((f) => JSON.stringify(f)),
  [JSON.stringify({ kind: "stopped", check: "test", rerun: 9 })]);
ok("a red docs-required names no unrelated jobs", diagnose({ ...redTest, checks: [green.checks[0]!, { name: "docs-required", status: "completed", conclusion: "failure" }, { name: "test shard 3", status: "completed", conclusion: "failure" }] }, now).map((f) => JSON.stringify(f)), [JSON.stringify({ kind: "red", check: "docs-required", failing: [] })]);
ok("a FAIL verdict tells the owner", kinds({ ...green, statuses: [{ context: "verifier", state: "failure" }] }), ["red verifier"]);
ok("a check running too long is hung", kinds({ ...green, checks: [{ name: "test", status: "in_progress", conclusion: null, started_at: new Date(now - HUNG_MS - 1).toISOString() }, green.checks[1]!] }), ["hung test"]);
ok("a check running a short while is quiet", kinds({ ...green, checks: [{ name: "test", status: "in_progress", conclusion: null, started_at: new Date(now - 60000).toISOString() }, green.checks[1]!] }), []);
ok("the newest result wins", kinds({ ...green, checks: [green.checks[0]!, { name: "test", status: "completed", conclusion: "cancelled" }, green.checks[1]!] }), []);
const f = { kind: "never-started", check: "test" } as const;
ok("the comment carries its marker", [message(green.head, f).split("\n")[0]!], [marker(green.head, f)]);
const w = (pr: PullFacts) => [String(waitingOn(pr))];
ok("green with auto-merge on waits on merge", w(green), ["waiting: merge"]);
ok("green with auto-merge off waits on the author", w({ ...green, autoMerge: false }), ["waiting: author"]);
ok("a red check waits on the author", w(redTest), ["waiting: author"]);
ok("a FAIL verdict waits on the author", w({ ...green, statuses: [{ context: "verifier", state: "failure" }] }), ["waiting: author"]);
ok("a conflict with main waits on the author", w({ ...green, mergeable: "dirty" }), ["waiting: author"]);
ok("a running test waits on ci", w({ ...green, checks: [{ name: "test", status: "in_progress", conclusion: null }, green.checks[1]!] }), ["waiting: ci"]);
ok("a cancelled test waits on ci", w({ ...green, checks: [{ name: "test", status: "completed", conclusion: "cancelled" }, green.checks[1]!] }), ["waiting: ci"]);
ok("checks green and no verdict waits on the verifier", w({ ...green, statuses: [] }), ["waiting: verifier"]);
ok("a draft or hold has no waiting label", [...w({ ...green, draft: true }), ...w({ ...green, labels: ["hold"] })], ["null", "null"]);

// 2026-12-21, stall 1: two runs of one required check on the head, the newer one cancelled. Auto-merge was on and every
// result the watchdog read was green, and GitHub kept the pull request blocked for four hours.
const passed: Run = { id: 20, name: "test", status: "completed", conclusion: "success" };
const cancelled: Run = { id: 21, name: "test", status: "completed", conclusion: "cancelled", run_attempt: 1 };
const blocked: PullFacts = { ...green, mergeable: "blocked", runs: [cancelled, passed] };
const found = (pr: PullFacts) => diagnose(pr, now).map((x) => JSON.stringify(x));
const duplicate = (check: string, rerun: number | null) => [JSON.stringify({ kind: "cancelled-duplicate", check, run: 21, rerun })];
ok("a cancelled newer duplicate of a passed check is named and re-run", found(blocked), duplicate("test", 21));
ok("the newer duplicate is the higher run id, whatever order the runs are listed in", found({ ...blocked, runs: [passed, cancelled] }), duplicate("test", 21));
ok("a cancelled newer duplicate of preflight is re-run too",
  found({ ...blocked, runs: [{ ...cancelled, name: "preflight" }, { ...passed, name: "preflight" }] }), duplicate("preflight", 21));
const again: PullFacts = { ...blocked, runs: [{ ...cancelled, run_attempt: 2 }, passed] };
ok("a duplicate cancelled again after its one re-run is not re-run a second time", found(again), duplicate("test", null));
ok("the notice on it names the run", [String(message(again.head, { kind: "cancelled-duplicate", check: "test", run: 21, rerun: null }).includes("gh run rerun 21"))], ["true"]);
ok("a cancelled older duplicate is quiet", found({ ...blocked, runs: [{ ...passed, id: 22 }, cancelled] }), []);
ok("a cancelled newer duplicate on a held pull request is quiet", found({ ...blocked, labels: ["hold"] }), []);
ok("a cancelled newer duplicate on a draft is quiet", found({ ...blocked, draft: true }), []);
ok("a duplicate whose re-run is in progress is quiet", found({ ...blocked, runs: [{ ...cancelled, status: "in_progress", conclusion: null, run_attempt: 2 }, passed] }), []);
ok("a cancelled newer duplicate GitHub does not block on is quiet", found({ ...blocked, mergeable: "unknown" }), []);
ok("a cancelled run with no passed run beside it is not a duplicate", found({ ...blocked, runs: [cancelled] }), []);
ok("a check already read as stopped is reported once",
  found({ ...blocked, checks: [{ name: "test", status: "completed", conclusion: "cancelled" }, green.checks[1]!] }),
  [JSON.stringify({ kind: "stopped", check: "test", rerun: 21 })]);

// 2026-12-21, stall 2: every rule met, auto-merge cleared and no merge queue run. Two pull requests waited two hours.
const at = (ago: number) => new Date(now - ago).toISOString();
const cleared: PullFacts = {
  ...green, number: 12, autoMerge: false, mergeable: "clean", pushedAt: now - 10 * GRACE_MS,
  checks: green.checks.map((c) => ({ ...c, completed_at: at(GRACE_MS + 1) })),
  statuses: [{ context: "verifier", state: "success", updated_at: at(GRACE_MS + 1) }],
};
ok("a clean pull request with auto-merge cleared and no queue run is named", found(cleared), [JSON.stringify({ kind: "auto-merge-cleared", pull: 12 })]);
ok("the notice says to set auto-merge again", [String(message(cleared.head, { kind: "auto-merge-cleared", pull: 12 }).includes("gh pr merge 12 --auto --squash"))], ["true"]);
ok("the wait starts at the last required result, not at the push",
  kinds({ ...cleared, statuses: [{ context: "verifier", state: "success", updated_at: at(GRACE_MS - 1) }] }), ["no-auto-merge"]);
ok("a cleared pull request labelled hold is quiet", kinds({ ...cleared, labels: ["hold"] }), []);
ok("a cleared draft is quiet", kinds({ ...cleared, draft: true }), []);
ok("a pull request the queue is testing is quiet", kinds({ ...cleared, queueRuns: [{ id: 30, name: "test", status: "in_progress", conclusion: null }] }), []);
ok("a pull request the queue tested and let go is not told to queue again as if nothing ran",
  kinds({ ...cleared, queueRuns: [{ id: 30, name: "test", status: "completed", conclusion: "failure" }] }), ["no-auto-merge"]);
ok("a cleared pull request GitHub still blocks is not told it is ready", kinds({ ...cleared, mergeable: "blocked" }), ["no-auto-merge"]);
ok("a cleared pull request with no verdict yet is quiet", kinds({ ...cleared, statuses: [{ context: "verifier", state: "pending", updated_at: at(60000) }] }), []);
ok("a cleared pull request with a red check is only told about the check",
  kinds({ ...cleared, checks: [cleared.checks[0]!, { name: "docs-required", status: "completed", conclusion: "failure" }] }), ["red docs-required"]);
const queued = (id: number, branch: string | null, ago: number) => ({ id, name: "test", status: "completed", conclusion: "success", head_branch: branch, created_at: at(ago) });
ok("a queue run belongs to the pull request its branch names, since the push",
  queueRunsOf(12, now - 1000, [
    queued(1, "gh-readonly-queue/main/pr-12-abc123", 500), queued(2, "gh-readonly-queue/main/pr-121-abc123", 500),
    queued(3, "gh-readonly-queue/main/pr-2-abc123", 500), queued(4, "gh-readonly-queue/main/pr-12-def456", 2000), queued(5, null, 500),
  ]).map((r) => String(r.id)), ["1"]);
console.log(`${n} passed`);

// Tests the PR watchdog's rules (pr-watchdog.ts): one case per finding, and one case each rule must not fire.
//   node packages/daedalus/scripts/ship/pr-watchdog-test.ts
import assert from "node:assert/strict";
import { diagnose, GRACE_MS, HUNG_MS, marker, message, waitingOn, type PullFacts } from "./pr-watchdog.ts";

const now = Date.parse("2026-12-16T06:30:00Z");
const green: PullFacts = {
  number: 1, draft: false, labels: [], head: "abcdef1234567", pushedAt: now - 2 * GRACE_MS, autoMerge: true,
  checks: [{ name: "test", status: "completed", conclusion: "success" }, { name: "docs-required", status: "completed", conclusion: "success" }],
  statuses: [{ context: "verifier", state: "success" }],
  runs: [{ id: 7, name: "test", status: "completed", conclusion: "cancelled" }, { id: 8, name: "verifier-agent", status: "completed", conclusion: "failure" }],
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
console.log(`${n} passed`);

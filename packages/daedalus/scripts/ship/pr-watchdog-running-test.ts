// A required check whose workflow is still at work has not failed to start. The check `test` exists only once every shard
// has ended, so on a slow round the watchdog asked for a new push, which would have thrown a whole test run away.
import assert from "node:assert/strict";
import { test } from "node:test";
import { diagnose, GRACE_MS, HUNG_MS, type PullFacts, type Run } from "./pr-watchdog.ts";

const now = Date.parse("2026-12-28T18:44:00Z");
const run = (id: number, name: string, status: string, conclusion: string | null = null): Run => ({ id, name, status, conclusion });
const waiting: PullFacts = {
  number: 1, draft: false, labels: [], head: "abcdef1234567", pushedAt: now - 2 * GRACE_MS, autoMerge: true,
  checks: [{ name: "docs-required", status: "completed", conclusion: "success" }, { name: "test shard 2", status: "in_progress", conclusion: null }],
  statuses: [{ context: "verifier", state: "success" }],
  runs: [run(7, "test", "in_progress")],
  queueRuns: [],
};
const kinds = (pr: PullFacts) => diagnose(pr, now).map((f) => `${f.kind}${"check" in f ? ` ${f.check}` : ""}`);

test("a test whose shards are running is not called never started", () => assert.deepEqual(kinds(waiting), []));

test("a test whose shards wait for a machine is not called never started", () => {
  assert.deepEqual(kinds({ ...waiting, runs: [run(7, "test", "queued")] }), []);
});

test("a verifier at work is not called never started", () => {
  assert.deepEqual(kinds({ ...waiting, statuses: [], runs: [run(7, "test", "in_progress"), run(8, "verifier-agent", "in_progress")] }), []);
});

test("a run at work for longer than the limit is hung, so it is still told", () => {
  assert.deepEqual(kinds({ ...waiting, pushedAt: now - HUNG_MS - 1 }), ["hung test"]);
});

test("with no run at all, or a run that ended without the check, it is still called never started", () => {
  assert.deepEqual(kinds({ ...waiting, runs: [] }), ["never-started test"]);
  assert.deepEqual(kinds({ ...waiting, runs: [run(7, "test", "completed", "cancelled")] }), ["never-started test"]);
});

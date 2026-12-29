// A step of the suite that dies or hangs says so (EE-359), and a hung machine doesn't hold up the merge queue (EE-515).
// On December 28 a step died in the queue and its log named no cause, and a job sat for over 20 minutes fetching the code.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { run, STEP_LIMIT_MINUTES, whyLines, type Step } from "../../../test.ts";

const step = (script: string): Step => ["a step", process.execPath, ["-e", script]];

test("a step that a signal ended fails, and its first line names the signal", async () => {
  const result = await run(step("console.log('FAIL  one thing'); process.kill(process.pid, 'SIGKILL'); setInterval(() => {}, 1000)"));
  assert.equal(result.ok, false);
  assert.match(whyLines(result)[0] ?? "", /SIGKILL ended it/);
});

test("a step that dies without a word still says its exit code", async () => {
  const result = await run(step("process.exit(7)"));
  assert.equal(result.ok, false);
  assert.match(whyLines(result)[0] ?? "", /it ended with exit code 7 and printed nothing/);
});

test("a step that fails in its own words keeps them, after the line on how it ended", async () => {
  const lines = whyLines(await run(step("console.log('ok one'); console.log('FAIL  the second thing'); process.exit(1)")));
  assert.match(lines[0] ?? "", /exit code 1/);
  assert.match(lines[1] ?? "", /FAIL {2}the second thing/);
});

test("a step that never ends is stopped at its limit, even when a program it started holds its output open", async () => {
  const started = Date.now();
  const result = await run(step("require('node:child_process').spawn(process.execPath, ['-e', 'setTimeout(() => {}, 8000)'], { stdio: 'inherit' }); setInterval(() => {}, 1000)"), undefined, undefined, 700);
  assert.ok(Date.now() - started < 5000);
  assert.equal(result.ok, false);
  assert.match(whyLines(result)[0] ?? "", /it was stopped at its limit/);
});

test("a step that passes carries no such line", async () => {
  const result = await run(step("console.log('ok')"));
  assert.equal(result.ok, true);
  assert.equal(result.ended, undefined);
});

const workflow = readFileSync(new URL("../../../.github/workflows/test.yml", import.meta.url), "utf8");
const jobs = workflow.slice(workflow.indexOf("\njobs:\n")).split(/\n(?= {2}[a-z][\w-]*:\n)/).slice(1);
const limitOf = (job: string) => Number(/^ {4}timeout-minutes: (\d+)$/m.exec(job)?.[1]);

test("every job of the test workflow that runs on a machine has a time limit", () => {
  const onMachine = jobs.filter((job) => /^ {4}runs-on:/m.test(job));
  assert.ok(onMachine.length >= 6);
  for (const job of onMachine) assert.ok(limitOf(job) >= 5 && limitOf(job) <= 60, job.split("\n")[0]);
});

test("a shard's limit leaves room for a step to reach its own, so the log says which step hung", () => {
  const shard = jobs.find((job) => job.startsWith("  shard:"));
  assert.ok(shard);
  assert.ok(limitOf(shard) - STEP_LIMIT_MINUTES >= 10);
});

test("a shard whose code fetch hangs gives up within minutes and fetches once more, and a second failure fails it", () => {
  const shard = jobs.find((job) => job.startsWith("  shard:")) ?? "";
  const fetches = shard.split(/\n(?= {6}- )/).filter((part) => part.includes("uses: actions/checkout@"));
  assert.equal(fetches.length, 2);
  const [first = "", second = ""] = fetches;
  assert.match(first, /id: fetch\b/);
  assert.match(first, /continue-on-error: true/);
  assert.match(second, /if: steps\.fetch\.outcome == 'failure'/);
  assert.doesNotMatch(second, /continue-on-error/);
  for (const part of fetches) {
    assert.ok(Number(/timeout-minutes: (\d+)/.exec(part)?.[1]) <= 5);
    assert.match(part, /fetch-depth: 0/);
  }
});

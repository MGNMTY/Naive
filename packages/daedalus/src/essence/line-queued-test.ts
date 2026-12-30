/**
 * The merge queue in the waiting line (EE-744): a pull request the queue is testing has a branch
 * gh-readonly-queue/<base>/pr-<number>-<sha>, and the line says it is in the queue so nobody takes a turn for it.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { rankViews } from "../../scripts/claims.ts";
import { linesOfLine, queuedIn, queuedLine } from "./line.ts";

test("the numbers in the queue are read from its branch names, and anything else there is passed over", () => {
  assert.deepEqual([...queuedIn(["refs/heads/gh-readonly-queue/main/pr-1742-b0ffe2", "refs/heads/gh-readonly-queue/main/pr-7-aa", "refs/heads/gh-readonly-queue/main/other", "refs/heads/main"])], [1742, 7]);
  assert.deepEqual([...queuedIn([])], []);
});

const ok = (stdout: string): Scripted => ({ status: 0, stdout, stderr: "" });
const no = (stderr: string): Scripted => ({ status: 1, stdout: "", stderr });
const record = (id: string) => JSON.stringify({ content: Buffer.from(JSON.stringify({ id, realizes: ["D1"], five_step: "p1", decisions: [], no_design: "x" })).toString("base64") });
const pull = (number: number) => ({ number, title: `pull ${number}`, draft: false, head: { sha: `s${number}` }, base: { ref: "main" }, labels: [] });
const GREEN = { check_runs: ["test", "preflight", "docs-required"].map((name) => ({ name, conclusion: "success", started_at: "1" })) };
/** 10 and 11 are green, verified and free; the queue is testing 11. */
const github = (queue: Scripted) => (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (asked.includes("/git/matching-refs/heads/gh-readonly-queue")) return queue;
  if (asked.endsWith("repos/o/n")) return ok(JSON.stringify({ default_branch: "main" }));
  if (asked.includes("/pulls?state=open&per_page=100&page=1")) return ok(JSON.stringify([pull(11), pull(10)]));
  for (const n of [10, 11]) {
    if (asked.includes(`/pulls/${n}/files`)) return ok(JSON.stringify([{ filename: `docs/master/builds/b${n}.json` }]));
    if (asked.includes(`/contents/docs/master/builds/b${n}.json?ref=s${n}`)) return ok(record(`b${n}`));
    if (asked.includes(`/commits/s${n}/check-runs`)) return ok(JSON.stringify(GREEN));
    if (asked.includes(`/commits/s${n}/status`)) return ok(JSON.stringify({ statuses: [{ context: "verifier", state: "success" }] }));
    if (asked.endsWith(`/pulls/${n}`)) return ok(JSON.stringify({ mergeable_state: "clean", auto_merge: null }));
  }
  if (asked.includes("/contents/docs/master/five-step/p1.json?ref=main")) return ok(JSON.stringify({ content: "" }));
  return no(`not scripted: ${asked}`);
};
const read = (queue: Scripted) => Effect.runPromise(queuedLine("/repo", "o/n", rankViews([])).pipe(Effect.provide(ProcessFake(github(queue)))));

test("a pull request the queue is testing says so, and one that is free says nothing", async () => {
  assert.deepEqual(linesOfLine(await read(ok(JSON.stringify([{ ref: "refs/heads/gh-readonly-queue/main/pr-11-abc" }])))), ["1. #10 rank 0: b10, realizes D1", "2. #11 rank 0: b11, realizes D1, in the merge queue"]);
});

test("an empty queue changes nothing, and a read of the queue that fails gives no line", async () => {
  assert.deepEqual((await read(ok("[]"))).waiting.map((w) => [w.pr, w.note]), [[10, undefined], [11, undefined]]);
  await assert.rejects(read(no("HTTP 502")));
});

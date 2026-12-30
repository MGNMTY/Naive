/**
 * What else keeps a green pull request out of main (EE-744): a `hold` label, which waits for whoever set it, and a
 * merge conflict with main. A pull request that waits on nothing and is already in the merge queue says so.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { rankViews } from "../../scripts/claims.ts";
import { heldLine, linesOfLine } from "./line.ts";

const ok = (stdout: string): Scripted => ({ status: 0, stdout, stderr: "" });
const no = (stderr: string): Scripted => ({ status: 1, stdout: "", stderr });
const record = (id: string) => JSON.stringify({ content: Buffer.from(JSON.stringify({ id, realizes: ["D1"], five_step: "p1", decisions: [], no_design: "x" })).toString("base64") });
const pull = (number: number, labels: readonly string[] = [], base = "main") => ({ number, title: `pull ${number}`, draft: false, head: { sha: `s${number}` }, base: { ref: base }, labels: labels.map((name) => ({ name })) });
const GREEN = { check_runs: ["test", "preflight", "docs-required"].map((name) => ({ name, conclusion: "success", started_at: "1" })) };
/** All four are green and verified. 10 is free, 11 is held, 12 clashes with main, 13 is in the merge queue, 14 is held and stacked. */
const github = (down?: string) => (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (down !== undefined && asked.endsWith(down)) return no("HTTP 502");
  if (asked.endsWith("repos/o/n")) return ok(JSON.stringify({ default_branch: "main" }));
  if (asked.includes("/pulls?state=open&per_page=100&page=1")) return ok(JSON.stringify([pull(14, ["hold"], "claude/other"), pull(13), pull(12), pull(11, ["code", "hold"]), pull(10)]));
  for (const n of [10, 11, 12, 13, 14]) {
    if (asked.includes(`/pulls/${n}/files`)) return ok(JSON.stringify([{ filename: `docs/master/builds/b${n}.json` }]));
    if (asked.includes(`/contents/docs/master/builds/b${n}.json?ref=s${n}`)) return ok(record(`b${n}`));
    if (asked.includes(`/commits/s${n}/check-runs`)) return ok(JSON.stringify(GREEN));
    if (asked.includes(`/commits/s${n}/status`)) return ok(JSON.stringify({ statuses: [{ context: "verifier", state: "success" }] }));
    if (asked.endsWith(`/pulls/${n}`)) return ok(JSON.stringify({ mergeable_state: n === 12 ? "dirty" : "clean", auto_merge: n === 13 ? { merge_method: "squash" } : null }));
  }
  if (asked.includes("/contents/docs/master/five-step/p1.json?ref=main")) return ok(JSON.stringify({ content: "" }));
  return no(`not scripted: ${asked}`);
};
const read = (down?: string) => Effect.runPromise(heldLine("/repo", "o/n", rankViews([])).pipe(Effect.provide(ProcessFake(github(down)))));

test("a held pull request waits on its hold label, and one that clashes with main waits on the conflict", async () => {
  const waits = new Map((await read()).waiting.map((w) => [w.pr, w.waits]));
  assert.deepEqual(waits.get(11), ["its hold label"]);
  assert.deepEqual(waits.get(12), ["a merge conflict with main"]);
  assert.deepEqual(waits.get(14), ["its hold label", "its base claude/other"]);
});

test("what waits on nothing comes first, and one already queued to merge says so", async () => {
  const line = await read();
  assert.deepEqual(line.waiting.map((w) => w.pr), [10, 13, 11, 12, 14]);
  assert.deepEqual(linesOfLine(line).slice(0, 2), ["1. #10 rank 0: b10, realizes D1", "2. #13 rank 0: b13, realizes D1, set to merge by itself"]);
});

test("a read of a pull request's own state that fails gives no line", async () => {
  await assert.rejects(read("/pulls/12"));
});

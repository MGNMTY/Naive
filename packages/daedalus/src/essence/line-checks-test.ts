/**
 * Ready means ready to merge (EE-744): beside its decisions, plan lines and base, a pull request waits on each required
 * check that has not passed on its pushed head, on the verifier's verdict, and on being a draft.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { rankViews } from "../../scripts/claims.ts";
import { checksWaited, mergeLine } from "./line.ts";

const run = (name: string, conclusion: string | null, started_at: string) => ({ name, conclusion, started_at });
const GREEN = [run("test", "success", "1"), run("preflight", "success", "1"), run("docs-required", "success", "1")];

test("a head with every required check passed, the verifier's pass, and not a draft waits on nothing", () => {
  assert.deepEqual(checksWaited({ draft: false, runs: GREEN, verifier: "success" }), []);
});

test("it waits on each required check that failed or never ran, by name, and on the verifier when it has not passed", () => {
  assert.deepEqual(checksWaited({ draft: false, runs: [run("test", "failure", "1"), run("preflight", "success", "1")], verifier: null }), ["its check test", "its check docs-required", "the verifier"]);
  assert.deepEqual(checksWaited({ draft: false, runs: GREEN, verifier: "failure" }), ["the verifier"]);
});

test("the last run of a check counts, and a draft waits on being marked ready", () => {
  assert.deepEqual(checksWaited({ draft: false, runs: [...GREEN, run("test", "failure", "2")], verifier: "success" }), ["its check test"]);
  assert.deepEqual(checksWaited({ draft: false, runs: [run("test", "failure", "1"), ...GREEN.map((r) => ({ ...r, started_at: "2" }))], verifier: "success" }), []);
  assert.deepEqual(checksWaited({ draft: true, runs: GREEN, verifier: "success" }), ["being marked ready"]);
});

const ok = (stdout: string): Scripted => ({ status: 0, stdout, stderr: "" });
const no = (stderr: string): Scripted => ({ status: 1, stdout: "", stderr });
const record = (id: string) => JSON.stringify({ content: Buffer.from(JSON.stringify({ id, realizes: ["D1"], five_step: "p1", decisions: [], no_design: "x" })).toString("base64") });
const pull = (number: number, base = "main") => ({ number, title: `pull ${number}`, draft: false, head: { sha: `s${number}` }, base: { ref: base } });
/** 10 is green and verified; 11 has a failed test; 12 is stacked, so its checks are never asked for. */
const github = (down?: string) => (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (down !== undefined && asked.includes(down)) return no("HTTP 502");
  if (asked.endsWith("repos/o/n")) return ok(JSON.stringify({ default_branch: "main" }));
  if (asked.includes("/pulls?state=open&per_page=100&page=1")) return ok(JSON.stringify([pull(11), pull(12, "claude/other"), pull(10)]));
  for (const n of [10, 11, 12]) {
    if (asked.includes(`/pulls/${n}/files`)) return ok(JSON.stringify([{ filename: `docs/master/builds/b${n}.json` }]));
    if (asked.includes(`/contents/docs/master/builds/b${n}.json?ref=s${n}`)) return ok(record(`b${n}`));
  }
  if (asked.includes("/contents/docs/master/five-step/p1.json?ref=main")) return ok(JSON.stringify({ content: "" }));
  if (asked.includes("/commits/s10/check-runs")) return ok(JSON.stringify({ check_runs: GREEN }));
  if (asked.includes("/commits/s10/status")) return ok(JSON.stringify({ statuses: [{ context: "verifier", state: "success" }] }));
  if (asked.includes("/commits/s11/check-runs")) return ok(JSON.stringify({ check_runs: [run("test", "failure", "1"), ...GREEN.slice(1)] }));
  if (asked.includes("/commits/s11/status")) return ok(JSON.stringify({ statuses: [{ context: "verifier", state: "success" }] }));
  return no(`not scripted: ${asked}`);
};
const read = (down?: string) => Effect.runPromise(mergeLine("/repo", "o/n", rankViews([])).pipe(Effect.provide(ProcessFake(github(down)))));

test("read from GitHub: the one ready to merge is first, and a stacked one is not asked for its checks", async () => {
  assert.deepEqual((await read()).waiting.map((w) => [w.pr, w.waits]), [[10, []], [11, ["its check test"]], [12, ["its base claude/other"]]]);
});

test("a read of the checks that fails gives no line", async () => {
  await assert.rejects(read("/commits/s11/status"));
});

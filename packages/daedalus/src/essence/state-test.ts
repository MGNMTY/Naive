/**
 * What the state command asks GitHub (EE-731): the last run of each required check on the pushed head, the verifier's
 * verdict, whether it landed and whether its claim is held. A read that fails stops the command and gives no fact.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { onGitHub } from "./state.ts";

const ok = (stdout: string): Scripted => ({ status: 0, stdout, stderr: "" });
const no = (stderr: string): Scripted => ({ status: 1, stdout: "", stderr });
/** GitHub as one pull request's head stands, scripted by the path asked for. */
const github = (answers: { readonly merged: boolean; readonly runs: readonly (readonly [string, string | null, string])[]; readonly verifier: string | null; readonly claim: boolean; readonly down?: true }) => (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (spec.command === "git") return answers.claim ? ok("abc\trefs/claims/b\n") : { status: 2, stdout: "", stderr: "" };
  if (answers.down) return no("HTTP 502");
  if (asked.endsWith("/pulls/7")) return ok(JSON.stringify({ merged: answers.merged, head: { sha: "f00" } }));
  if (asked.includes("/commits/f00/check-runs")) return ok(JSON.stringify({ check_runs: answers.runs.map(([name, conclusion, started_at]) => ({ name, conclusion, started_at })) }));
  if (asked.endsWith("/commits/f00/status")) return ok(JSON.stringify({ statuses: answers.verifier === null ? [] : [{ context: "verifier", state: answers.verifier }] }));
  return no(`not scripted: ${asked}`);
};
const ask = (script: (spec: ProcessRun) => Scripted) => Effect.runPromise(onGitHub("/repo", "o/n", 7, "b").pipe(Effect.provide(ProcessFake(script))));

test("the facts are the head's: tests and preflight passed, the verifier passed, it landed, its claim is held", async () => {
  assert.deepEqual(await ask(github({ merged: true, runs: [["test", "success", "2"], ["preflight", "success", "2"]], verifier: "success", claim: true })), { claimed: true, preflight: true, testsPass: true, verifier: "pass", merged: true });
});

test("the last run of a check is the one that counts, and a check that never ran has not passed", async () => {
  const f = await ask(github({ merged: false, runs: [["test", "success", "1"], ["test", "failure", "2"], ["preflight", "cancelled", "1"], ["preflight", "success", "2"]], verifier: null, claim: false }));
  assert.deepEqual(f, { claimed: false, preflight: true, testsPass: false, verifier: null, merged: false });
  assert.equal((await ask(github({ merged: false, runs: [], verifier: "failure", claim: false }))).verifier, "fail");
  assert.equal((await ask(github({ merged: false, runs: [], verifier: "pending", claim: false }))).verifier, null);
  assert.equal((await ask(github({ merged: false, runs: [], verifier: null, claim: false }))).testsPass, false);
});

test("when GitHub cannot be read the command fails and gives no fact", async () => {
  await assert.rejects(ask(github({ merged: false, runs: [], verifier: null, claim: false, down: true })), /gh api repos\/o\/n\/pulls\/7: HTTP 502/);
});

test("an answer that is not what GitHub gives for a pull request is refused, never read as not landed", async () => {
  await assert.rejects(Effect.runPromise(onGitHub("/repo", "o/n", 7, "b").pipe(Effect.provide(ProcessFake(() => ok(JSON.stringify({ message: "Not Found" })))))), /pull request 7/);
});

/**
 * A decision or a plan line may arrive in the pull request that carries its code (EE-777), so the waiting line asks main
 * only for the ones a pull request does not bring. One it deletes is not brought.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { rankViews } from "../../scripts/claims.ts";
import { readyLine } from "./line.ts";

const ok = (stdout: unknown): Scripted => ({ status: 0, stdout: JSON.stringify(stdout), stderr: "" });
const no = (stderr: string): Scripted => ({ status: 1, stdout: "", stderr });
const RECORD = { content: Buffer.from(JSON.stringify({ id: "b", realizes: ["D1"], five_step: "p9", decisions: ["EE-9"], no_design: "x" })).toString("base64") };
const PLAN = "docs/master/five-step/p9.json", DECISION = "docs/decisions/EE-9.json", BUILD = "docs/master/builds/b.json";
/** Main holds neither EE-9 nor p9. The one open pull request changes `files`. */
const github = (files: readonly { readonly filename: string; readonly status?: string }[]) => (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (asked.endsWith("repos/o/n")) return ok({ default_branch: "main" });
  if (asked.includes("/pulls?state=open")) return ok([{ number: 5, title: "five", draft: false, head: { sha: "s5" }, base: { ref: "main" } }]);
  if (asked.includes("/pulls/5/files")) return ok(files);
  if (asked.includes(`/contents/${BUILD}?ref=s5`)) return ok(RECORD);
  return no(asked.includes("?ref=main") ? "gh: Not Found (HTTP 404)" : `not scripted: ${asked}`);
};
const waits = async (files: readonly { readonly filename: string; readonly status?: string }[]) => (await Effect.runPromise(readyLine("/repo", "o/n", rankViews([])).pipe(Effect.provide(ProcessFake(github(files)))))).waiting.map((w) => w.waits);

test("a pull request that brings its own decision and plan line waits on neither", async () => {
  assert.deepEqual(await waits([{ filename: BUILD }, { filename: DECISION, status: "added" }, { filename: PLAN, status: "added" }]), [[]]);
});

test("it waits on the one it does not bring, and on one it deletes", async () => {
  assert.deepEqual(await waits([{ filename: BUILD }, { filename: PLAN, status: "added" }]), [["decision EE-9"]]);
  assert.deepEqual(await waits([{ filename: BUILD }, { filename: DECISION, status: "removed" }, { filename: PLAN }]), [["decision EE-9"]]);
});

test("a build record the pull request deletes is not one of its builds", async () => {
  assert.deepEqual(await waits([{ filename: BUILD, status: "removed" }]), []);
});

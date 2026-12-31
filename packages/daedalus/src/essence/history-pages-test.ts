/**
 * What GitHub kept comes in pages of a hundred (EE-796). A list is read to its end, so the first push of a long pull
 * request is in its history, and a list by date only as far as the days asked about.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { every, keptOnGitHub } from "./history.ts";

test("a list longer than one page is read to its end, so the first push of a long pull request is not lost", async () => {
  const ok = (o: unknown): Scripted => ({ status: 0, stdout: JSON.stringify(o), stderr: "" });
  const later = Array.from({ length: 100 }, () => ({ head_sha: "b", created_at: "50" }));
  const github = (spec: ProcessRun): Scripted => {
    const asked = (spec.args ?? []).join(" ");
    if (asked.endsWith("/pulls/7")) return ok({ created_at: "10", merged_at: "90", closed_at: "90", head: { ref: "claude/x" } });
    if (asked.includes("/actions/runs")) return ok({ workflow_runs: asked.endsWith("page=1") ? later : [{ head_sha: "a", created_at: "11" }] });
    return asked.includes("/check-runs") ? ok({ check_runs: [] }) : ok([]);
  };
  const kept = await Effect.runPromise(keptOnGitHub("/repo", "o/n", 7).pipe(Effect.provide(ProcessFake(github))));
  assert.deepEqual(kept.heads.map((h) => h.sha), ["a", "b"]);
});

test("a list by date is read only until a page ends before the days asked about", async () => {
  const asked: string[] = [];
  const all = await Effect.runPromise(every((page) => Effect.sync(() => { asked.push(page); return Array.from({ length: 100 }, (_, n) => 1000 - asked.length * 100 - n); }), (last) => last < 750));
  assert.deepEqual([all.length, asked], [200, ["per_page=100&page=1", "per_page=100&page=2"]]);
});

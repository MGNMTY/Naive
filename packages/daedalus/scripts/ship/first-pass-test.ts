/**
 * How many merged pull requests were right the first time (EE-505, the quality management view): no push after the first
 * CI run, among the last 50 merged up to a moment.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { firstPassYield, firstRunOf, lastMerged, tellYield, WINDOW, yieldLines, type MergedPull } from "./first-pass.ts";

type Ended = ["preflight" | "test" | "verifier", boolean];
const pull = (number: number, minutes: number, ...heads: Ended[][]): MergedPull => ({ number, openedAt: "2026-12-30T10:00:00Z", mergedAt: `2026-12-30T10:${String(minutes).padStart(2, "0")}:00Z`,
  kept: { mergedAt: null, heads: heads.map((ended, n) => ({ sha: `${number}-${n}`, at: String(n), ended: ended.map(([what, passed]) => ({ what, passed, at: String(n) })) })) } });
const green: Ended[] = [["preflight", true], ["test", true], ["verifier", true]];

test("a pull request with no push after its first CI run was right the first time, and one pushed again was not", () => {
  assert.deepEqual(firstRunOf(pull(1, 5, green)), { number: 1, pushes: 0, failed: [] });
  assert.deepEqual(firstRunOf(pull(2, 5, [["test", false], ["preflight", true], ["verifier", false]], [["test", false]], green)), { number: 2, pushes: 2, failed: ["test", "verifier"] });
  assert.deepEqual(firstRunOf(pull(3, 5, green, green)), { number: 3, pushes: 1, failed: [] }, "a push after a green run is a push all the same");
});

test("the heads of a draft, whose tests were never judged, come before the first CI run", () => {
  assert.deepEqual(firstRunOf(pull(4, 5, [["preflight", false]], [], green)), { number: 4, pushes: 0, failed: [] });
});

test("the yield, the pushes per pull request and the middle time to merged are worked out from the pull requests", () => {
  const y = firstPassYield([pull(1, 10, green), pull(2, 30, [["test", false]], green, green), pull(3, 20, green), pull(4, 50, [])]);
  assert.deepEqual([y.of, y.right, y.minutes, y.unread], [4, 2, 25, [4]]);
  assert.equal(y.pushes, 2 / 3);
  assert.deepEqual(y.again.map((r) => r.number), [2]);
});

test("one whose CI run never came to an end counts in the window and not as right, and is named", () => {
  assert.match(yieldLines([pull(1, 10, green), pull(4, 50, [])], "now").join("\n"), /^1 of the last 2 [\s\S]*no CI run came to an end on #4, which counts as not right/);
});

test("a window short of 50 meets no target and says so", () => {
  const full = Array.from({ length: WINDOW }, (_, n) => pull(n + 1, 5, green));
  assert.match(yieldLines(full.slice(1), "now")[0]!, /^49 of the last 49 .*fewer than 50, so this meets no target/);
  assert.equal(yieldLines(full, "now")[0], "50 of the last 50 merged pull requests needed no push after their first CI run, up to now");
  assert.deepEqual(yieldLines([], "now"), ["no merged pull request with a CI run was found up to now"]);
});

const at = (n: number) => new Date(Date.UTC(2026, 11, 1) + n * 60_000).toISOString();
const row = (number: number, merged: number | null, updated = merged ?? 0) => ({ number, created_at: at(0), updated_at: at(updated), merged_at: merged === null ? null : at(merged) });
const listed = (pages: readonly (readonly ReturnType<typeof row>[])[], asked: string[] = []) => (spec: ProcessRun): Scripted => {
  const path = (spec.args ?? []).join(" "), page = /pulls\?state=closed.*&page=(\d+)$/.exec(path)?.[1];
  asked.push(path);
  if (page !== undefined) return { status: 0, stdout: JSON.stringify(pages[Number(page) - 1] ?? []), stderr: "" };
  if (/\/pulls\/\d+$/.test(path)) return { status: 0, stdout: JSON.stringify({ created_at: at(0), merged_at: at(500), closed_at: at(500), head: { ref: "x" } }), stderr: "" };
  if (path.includes("/actions/runs")) return { status: 0, stdout: JSON.stringify({ workflow_runs: [{ head_sha: "a", created_at: at(1) }] }), stderr: "" };
  if (path.includes("/check-runs")) return { status: 0, stdout: JSON.stringify({ check_runs: [{ name: "test", conclusion: "success", completed_at: at(2) }] }), stderr: "" };
  return { status: 0, stdout: "[]", stderr: "" };
};

test("the last merged ones are found although an older one changed later, and the next page is asked only while it can still matter", async () => {
  // Pull request 900 merged long ago and was touched today, so it stands on the first page and must not take a place.
  const first = [row(900, 1, 999), row(901, null, 998), ...Array.from({ length: 30 }, (_, n) => row(100 + n, 500 - n))], second = Array.from({ length: 40 }, (_, n) => row(200 + n, 400 - n));
  const asked: string[] = [], got = await Effect.runPromise(lastMerged("/r", "o/n", at(600)).pipe(Effect.provide(ProcessFake(listed([first, second], asked)))));
  assert.deepEqual(got.map((p) => p.number), [...first.slice(2), ...second.slice(0, 20)].map((p) => p.number));
  assert.equal(asked.length, 2, "a third page can hold nothing merged later");
});

test("a pull request that comes on two pages counts once, and a page with nothing new is the last one asked for", async () => {
  const asked: string[] = [], page = [row(1, 500), row(2, 480)];
  const got = await Effect.runPromise(lastMerged("/r", "o/n", at(600)).pipe(Effect.provide(ProcessFake(listed([page, page, page, page], asked)))));
  assert.deepEqual([got.map((p) => p.number), asked.length], [[1, 2], 2]);
});

test("asked about a past day, what merged after it does not count", async () => {
  const lines = await Effect.runPromise(tellYield("/r", "o/n", at(490)).pipe(Effect.provide(ProcessFake(listed([[row(1, 500), row(2, 480), row(3, 470)]])))));
  assert.match(lines[0]!, /^2 of the last 2 merged/);
});

test("a day given in another time zone is the same moment, one merged at that very moment counts, and a day nobody can read is refused", async () => {
  const pulls = [{ ...row(1, 500), merged_at: "2026-12-30T10:00:00Z" }, { ...row(2, 480), merged_at: "2026-12-30T10:00:01Z" }];
  const merged = (asOf: string) => Effect.runPromise(lastMerged("/r", "o/n", asOf).pipe(Effect.map((all) => all.map((p) => p.number)), Effect.provide(ProcessFake(listed([pulls])))));
  assert.deepEqual(await merged("2026-12-30T05:00:00-05:00"), [1]);
  assert.deepEqual(await merged("2026-12-30T10:00:00.000Z"), [1]);
  await assert.rejects(merged("yesterday"), /yesterday/);
});

test("when GitHub cannot be read there is no yield, and never a yield of nothing", async () => {
  await assert.rejects(Effect.runPromise(tellYield("/r", "o/n", at(1)).pipe(Effect.provide(ProcessFake(() => ({ status: 1, stdout: "", stderr: "HTTP 502" }))))), /HTTP 502/);
});

test("the command and the health run's telling both print it, and add it to the job's summary", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "first-pass-test-")), summary = join(dir, "summary.md"), root = fileURLToPath(new URL("../../../../", import.meta.url));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const answers = { "/pulls?state=closed": [row(1, 500)], "/pulls/1": { created_at: at(0), merged_at: at(500), closed_at: at(500), head: { ref: "x" } }, "/actions/runs": { workflow_runs: [{ head_sha: "a", created_at: at(1) }] },
    "/check-runs": { check_runs: [{ name: "test", conclusion: "success", completed_at: at(2) }] }, "/statuses": [] };
  writeFileSync(join(dir, "gh"), `#!/usr/bin/env node\nconst all = ${JSON.stringify(answers)}, asked = process.argv.at(-1), key = Object.keys(all).find((k) => asked.includes(k));\nif (key === undefined) process.exit(1);\nconsole.log(JSON.stringify(all[key]));\n`);
  chmodSync(join(dir, "gh"), 0o755);
  for (const [file, ...args] of [["packages/daedalus/scripts/ship/first-pass.ts"], ["packages/daedalus/src/testing/cli.ts", "told"]] as const) {
    const r = spawnSync(process.execPath, [join(root, file), ...args, "--root", root, "--repo", "o/n"], { encoding: "utf8", env: { ...process.env, GITHUB_STEP_SUMMARY: summary, PATH: `${dir}${delimiter}${process.env.PATH}` } });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /How many pull requests were right the first time\n1 of the last 1 merged/, r.stdout);
  }
  assert.equal(readFileSync(summary, "utf8").match(/### How many pull requests were right the first time/g)?.length, 2);
});

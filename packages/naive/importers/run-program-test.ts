// packages/naive/importers/run-program.ts records a finished run in the business's run log under its program key (B15 section 9): the
// line it writes for each way a run ends, and two real runs on a copy of the coaching example, read back by due.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { activity, every, has, process as programFor, task } from "../src/engine/program/program.ts";
import type { RunTrace } from "../src/engine/program/run.ts";
import { runLine } from "../src/engine/program/start.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const AT = "2026-12-15T00:00:00.000Z";
const element = { id: "1.3.6", level: 3, apqc: { name: "Review execution of strategic initiatives" } };
const one = programFor(element, {
  activities: {
    "1.3.6.1": activity({ title: "Review", entry: has("strategy/goals"), exit: every("strategy/goals", "is reviewed", () => null), tasks: { "1.3.6.1.N1": task.hole("Review", "not written") } }),
  },
});
const none = programFor(element, { activities: {} });
const trace = (outcome: RunTrace["outcome"], extra: Partial<RunTrace> = {}): RunTrace =>
  ({ process: "1.3.6", version: "v1", outcome, why: "", lines: [{ activity: "1.3.6.1", state: "met", note: "" }], ...extra });

test("a done run is recorded done under its program key, with the activities it met and the program version", () => {
  assert.deepEqual(runLine(one, trace("done"), AT), { workflow: "strategy/1.3.6", at: AT, outcome: "done", by: "strategy-agent", steps: ["1.3.6.1"], program: { version: "v1" } });
});
test("a run that found its records missing is recorded incomplete, with what it waits for, and never failed", () => {
  const line = runLine(one, trace("waiting", { waitsFor: ["support/policy"] }), AT);
  assert.equal(line?.outcome, "incomplete");
  assert.deepEqual(line?.waits_for, ["support/policy"]);
});
test("a run a person ended, or one that waits on work nobody has written, is recorded failed", () => {
  assert.equal(runLine(one, trace("ended"), AT)?.outcome, "failed");
  assert.equal(runLine(one, trace("waiting"), AT)?.outcome, "failed");
});
test("a run that waits on a person records nothing: it stays open", () => {
  assert.equal(runLine(one, trace("waiting", { waitsOn: "end-or-retry/1.3.6.1/1" }), AT), null);
});
test("a program with no activity written yet did nothing, so its run is recorded failed, never done", () => {
  assert.equal(runLine(none, { ...trace("done"), lines: [] }, AT)?.outcome, "failed");
});

const run = (dir: string, ...args: string[]) => spawnSync(process.execPath, [join(ROOT, "packages/naive/importers/run-program.ts"), dir, ...args], { encoding: "utf8" });
const lines = (dir: string): { workflow: string; outcome: string; steps: string[]; program?: { version: string } }[] =>
  readFileSync(join(dir, ".naive/workflow-runs.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));

test("a run's line says which run it is and when it began, and one closed with its subject is skipped by nobody", () => {
  const line = runLine(one, { ...trace("done"), run: "r1", started: "2026-12-09T00:00:00.000Z" }, AT);
  assert.equal(line?.run, "r1"); assert.equal(line?.started, "2026-12-09T00:00:00.000Z"); assert.equal(line?.subject_ended, undefined);
  const ended = runLine(one, { ...trace("ended"), subjectEnded: true }, AT);
  assert.equal(ended?.outcome, "skipped"); assert.equal(ended?.subject_ended, true);
});

test("real runs on a copy of the coaching example record themselves, and due reads them under the program", () => {
  const dir = join(mkdtempSync(join(tmpdir(), "naive-run-program-")), "steadfast");
  cpSync(join(ROOT, "packages/naive/src/records/examples/coaching/ventures/steadfast"), dir, { recursive: true });

  const empty = run(dir, "1.3.6");
  assert.equal(empty.status, 1, empty.stdout + empty.stderr);
  assert.match(empty.stdout, /has no activity written yet/);
  assert.deepEqual(lines(dir).map((l) => [l.workflow, l.outcome]), [["strategy/1.3.6", "failed"]]);

  const fixtures = join(ROOT, "packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/fixtures/p1-1-1.json");
  // Three of 1.1.1's activities are not written yet, so the run records the ones it met and is recorded failed.
  const t = run(dir, "1.1.1", "--fixtures", fixtures);
  assert.equal(t.status, 4, t.stdout + t.stderr);
  const last = lines(dir).at(-1);
  assert.equal(last?.workflow, "strategy/1.1.1");
  assert.equal(last?.outcome, "failed");
  assert.ok(last?.steps.includes("1.1.1.1") && last.program?.version, JSON.stringify(last));

  const due = spawnSync(process.execPath, [join(ROOT, "packages/naive/src/engine/due.ts"), dir, "--json", "--function", "strategy"], { encoding: "utf8" });
  const entries = (JSON.parse(due.stdout) as { due: { workflow: string; status: string; last_failed: string | null }[] }).due;
  assert.equal(entries.find((e) => e.workflow === "strategy/1.1.1")?.status, "not-due", "a run that did all there is of 1.1.1 so far is not asked for again");
  assert.ok(entries.find((e) => e.workflow === "strategy/1.3.6")?.last_failed, "due reads the failed run under strategy/1.3.6");
});

test("a process that is blocked is refused before anything runs, is asked or is recorded, and the refusal says what is missing", () => {
  const dir = join(mkdtempSync(join(tmpdir(), "naive-run-blocked-")), "steadfast");
  cpSync(join(ROOT, "packages/naive/src/records/examples/coaching/ventures/steadfast"), dir, { recursive: true });
  // This business makes 3.1.2 wait for 3.1.1. Naive ships no such wait (EE-604).
  const config = join(dir, "naive.config.json"), own = existsSync(config) ? JSON.parse(readFileSync(config, "utf8")) as object : {};
  writeFileSync(config, JSON.stringify({ ...own, prerequisites: { set_by: { person: "ada", at: "2026-01-01T00:00:00Z" }, workflows: { "marketing-and-sales/3.1.2": { meetings: ["marketing-and-sales/3.1.1"] } } } }));
  const blocked = run(dir, "3.1.2");
  assert.equal(blocked.status, 2, blocked.stdout);
  assert.match(blocked.stdout + blocked.stderr, /marketing-and-sales\/3\.1\.2 is blocked, so it was not run: marketing-and-sales\/3\.1\.1 has not been worked through/);
  assert.equal(existsSync(join(dir, ".naive/workflow-runs.jsonl")), false, "nothing was started or recorded");
});

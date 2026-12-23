// packages/naive/importers/run-program.ts records a finished run in the business's run log under its program key (B15 section 9): the
// line it writes for each way a run ends, and two real runs on a copy of the coaching example, read back by due.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { activity, every, has, process as programFor, task } from "../src/engine/program/program.ts";
import type { RunTrace } from "../src/engine/program/run.ts";
import { runLine } from "./run-program.ts";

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
test("a run a person ended, or one that waits on records, is recorded failed", () => {
  assert.equal(runLine(one, trace("ended"), AT)?.outcome, "failed");
  assert.equal(runLine(one, trace("waiting"), AT)?.outcome, "failed");
});
test("a run that waits on a person records nothing: it stays open", () => {
  assert.equal(runLine(one, trace("waiting", { waitsOn: "end-or-retry/1.3.6.1/1" }), AT), null);
});
test("a program with no activity written yet did nothing, so its run is recorded failed, never done", () => {
  assert.equal(runLine(none, { ...trace("done"), lines: [] }, AT)?.outcome, "failed");
});

test("an activity counts by its last state: met and then back to waiting on a draft is not recorded as met (EE-496)", () => {
  const went = (last: string) => trace("ended", { lines: ["open", "met", last].map((state) => ({ activity: "1.3.6.1", state, note: "" })) });
  assert.deepEqual(runLine(one, went("waiting"), AT)?.steps, []);
  assert.deepEqual(runLine(one, went("met"), AT)?.steps, ["1.3.6.1"]);
});

const run = (dir: string, ...args: string[]) => spawnSync(process.execPath, [join(ROOT, "packages/naive/importers/run-program.ts"), dir, ...args], { encoding: "utf8" });
const lines = (dir: string): { workflow: string; outcome: string; steps: string[]; program?: { version: string } }[] =>
  readFileSync(join(dir, ".naive/workflow-runs.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));

test("real runs on a copy of the coaching example record themselves, and due reads them under the program", () => {
  const dir = join(mkdtempSync(join(tmpdir(), "naive-run-program-")), "steadfast");
  cpSync(join(ROOT, "packages/naive/src/records/examples/coaching/ventures/steadfast"), dir, { recursive: true });

  const empty = run(dir, "1.3.6");
  assert.equal(empty.status, 1, empty.stdout + empty.stderr);
  assert.match(empty.stdout, /has no activity written yet/);
  assert.deepEqual(lines(dir).map((l) => [l.workflow, l.outcome]), [["strategy/1.3.6", "failed"]]);

  const fixtures = join(ROOT, "packages/naive/src/functions/strategy/programs/fixtures/p1-1-1.json");
  const first = run(dir, "1.1.1", "--fixtures", fixtures);
  const last = lines(dir).at(-1);
  // Some of 1.1.1's activities are still holes (row B6), so the run waits on records and is recorded failed with the
  // activities it did meet.
  assert.equal(first.status, 1, first.stdout + first.stderr);
  assert.equal(last?.workflow, "strategy/1.1.1");
  assert.equal(last?.outcome, "failed");
  assert.ok(last?.steps.includes("1.1.1.1") && last.program?.version, JSON.stringify(last));

  const due = spawnSync(process.execPath, [join(ROOT, "packages/naive/src/engine/due.ts"), dir, "--json", "--function", "strategy"], { encoding: "utf8" });
  const entries = (JSON.parse(due.stdout) as { due: { workflow: string; last_failed: string | null }[] }).due;
  assert.ok(entries.find((e) => e.workflow === "strategy/1.1.1")?.last_failed, "due reads the failed run under strategy/1.1.1");
  assert.ok(entries.find((e) => e.workflow === "strategy/1.3.6")?.last_failed, "due reads the failed run under strategy/1.3.6");
});

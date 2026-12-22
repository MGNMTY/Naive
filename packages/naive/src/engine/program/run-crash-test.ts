// A program run that crashes ends: its record schema pin and its open run go with it (engine/program/run.ts, runProgram).
// Covers docs/master/B1-levels-0-to-6/models/version-pin/VersionPin.tla (EndRun) for a run whose workflow fails.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Exit, ManagedRuntime } from "effect";
import { openRuns } from "../../core/effect/durable.ts";
import { nodeFs, VentureFs } from "../../core/effect/fs.ts";
import { RECORD_SCHEMA_PINS, RECORD_SCHEMA_VERSIONS, retireRecordSchemaVersion } from "./door-migration.ts";
import { activity, every, has, process as programFor } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

const SRC = new URL("../../", import.meta.url).pathname;
const budget = { id: "2027-base", title: "Base", currency: "USD", scenario: "base", start: "2027-01", end: "2027-02", opening_cash: { amount: 1000, as_of: "2027-01-01", source: "assumption: start" }, lines: [] };

function venture(): string {
  const dir = join(mkdtempSync(join(tmpdir(), "naive-run-crash-")), "v");
  const made = spawnSync(globalThis.process.execPath, [join(SRC, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  assert.equal(made.status, 0, made.stderr);
  mkdirSync(join(dir, "finance/budget"), { recursive: true });
  writeFileSync(join(dir, "finance/budget/2027-base.json"), JSON.stringify(budget));
  return dir;
}

/** Finance 9.1.1 with one exit check, which throws while `broken` is true. */
let broken = true;
const finance = { id: "9.1.1", level: 3, apqc: { name: "Perform planning, budgeting and forecasting" } };
const program = programFor(finance, {
  activities: {
    "9.1.1.1": activity({
      title: "Read the budget",
      entry: has("finance/budget"),
      exit: every("finance/budget", "the budget is read", () => { if (broken) throw new Error("the check crashed"); return null; }),
      tasks: {},
    }),
  },
});

const run = async (dir: string): Promise<Exit.Exit<RunTrace, unknown>> => {
  const rt = ManagedRuntime.make(programLayer(program, dir));
  try { return await rt.runPromiseExit(runProgram(program, dir)); } finally { await rt.dispose(); }
};
const onDisk = <A, E>(e: Effect.Effect<A, E, "naive/VentureFs">): Promise<Exit.Exit<A, E>> =>
  Effect.runPromiseExit(e.pipe(Effect.provideService(VentureFs, nodeFs)));

test("a run that crashes reports the crash, closes and drops its pin, so its schema version can retire", async () => {
  const dir = venture();
  broken = true;
  const failed = await run(dir);
  assert.ok(Exit.isFailure(failed), "the run fails");
  assert.match(String(failed.cause), /the check crashed/, "the caller sees why");
  assert.deepEqual(JSON.parse(readFileSync(join(dir, RECORD_SCHEMA_PINS), "utf8")), {}, "no pin outlives the run");
  assert.deepEqual(await onDisk(openRuns(dir, "programs")), Exit.succeed([]), "no run stays open");
  writeFileSync(join(dir, RECORD_SCHEMA_VERSIONS), JSON.stringify({ current: 2, loaded: [1, 2], schemas: {}, migrations: [] }));
  assert.deepEqual(await onDisk(retireRecordSchemaVersion(dir, 1)), Exit.succeed([2]));
});

test("once the cause of a crash is fixed the next request is a new run, and does not replay the crash", async () => {
  const dir = venture();
  broken = true;
  assert.ok(Exit.isFailure(await run(dir)));
  broken = false;
  const next = await run(dir);
  assert.ok(Exit.isSuccess(next), Exit.isFailure(next) ? String(next.cause) : "");
  assert.equal(next.value.outcome, "done");
});

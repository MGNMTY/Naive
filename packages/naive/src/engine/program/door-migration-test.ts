// Wiring B1 R5 into the door, the run start and the retire guard. Build spec b1-wire-door-migration, written before
// the bodies. Every case goes through the real router (router/router.ts) on a venture made by init-venture, and the
// run cases drive a real program run (engine/program/run.ts, runProgram) whose writes reach that router through the
// router port. Nothing here uses version-pin.ts's in-memory state.
// Covers B1 section 7.1 and docs/master/B1-levels-0-to-6/models/version-pin/VersionPin.tla (vp-design.cfg, vp-noupcast.cfg, vp-noguard.cfg).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Exit, ManagedRuntime } from "effect";
import { nodeFs, VentureFs } from "../../core/effect/fs.ts";
import type { JsonSchemaObject, RecordMigration } from "../../records/schema-version.ts";
import { activity, every, has, process as programFor, task } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";
import {
  migrateDoorWrite,
  RECORD_SCHEMA_PINS,
  RECORD_SCHEMA_VERSIONS,
  registerRecordSchemaMigration,
  retireRecordSchemaVersion,
  type RecordSchemaPins,
} from "./door-migration.ts";

const SRC = new URL("../../", import.meta.url).pathname;
// The router is reached by path, as workflow-wait-test.ts reaches it, so engine does not import router.
const { call } = (await import(join(SRC, "router/router.ts"))) as { call: (_args: Record<string, unknown>) => Promise<unknown> };

const budgetV1: JsonSchemaObject = {
  type: "object",
  required: ["id", "title", "currency", "scenario", "start", "end", "opening_cash", "lines"],
  additionalProperties: false,
  properties: {
    id: { type: "string" }, title: { type: "string" }, currency: { type: "string" },
    scenario: { type: "string" }, start: { type: "string" }, end: { type: "string" },
    opening_cash: { type: "object" }, lines: { type: "array" }, note: { type: "string" },
  },
};

/** v2 renames `currency` to `currency_code`: a breaking change carried by one pure migration. */
const budgetV2: JsonSchemaObject = {
  type: "object",
  required: ["id", "title", "currency_code", "scenario", "start", "end", "opening_cash", "lines"],
  additionalProperties: false,
  properties: {
    id: { type: "string" }, title: { type: "string" }, currency_code: { type: "string" },
    scenario: { type: "string" }, start: { type: "string" }, end: { type: "string" },
    opening_cash: { type: "object" }, lines: { type: "array" }, note: { type: "string" },
  },
};

const renameCurrency: RecordMigration = {
  type: "finance/budget",
  from: 1,
  to: 2,
  description: "Rename budget.currency to currency_code",
  migrate: (rec) => {
    const { currency, ...rest } = rec;
    return { ...rest, currency_code: typeof currency === "string" ? currency : "USD" };
  },
};

const budget = { id: "2027-base", title: "Base", currency: "USD", scenario: "base", start: "2027-01", end: "2027-02", opening_cash: { amount: 1000, as_of: "2027-01-01", source: "assumption: start" }, lines: [] };

/** A fresh venture on disk, made by init-venture, holding one v1 budget the founder has not confirmed. */
function venture(): { ws: string; dir: string } {
  const ws = mkdtempSync(join(tmpdir(), "naive-door-migration-"));
  const dir = join(ws, "v");
  const made = spawnSync(globalThis.process.execPath, [join(SRC, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  assert.equal(made.status, 0, made.stderr);
  mkdirSync(join(dir, "finance/budget"), { recursive: true });
  writeFileSync(join(dir, "finance/budget/2027-base.json"), JSON.stringify(budget));
  registerRecordSchemaMigration(renameCurrency);
  return { ws, dir };
}

/** Publishes budget schema v2 on the venture, keeping v1 loaded so pinned runs can drain (B1 7.1 step 3). */
function publishV2(dir: string): void {
  mkdirSync(join(dir, ".naive"), { recursive: true });
  writeFileSync(join(dir, RECORD_SCHEMA_VERSIONS), JSON.stringify({
    current: 2,
    loaded: [1, 2],
    schemas: { "finance/budget": { "1": budgetV1, "2": budgetV2 } },
    migrations: [{ type: "finance/budget", from: 1, to: 2 }],
  }));
}

const pinsOf = (dir: string): RecordSchemaPins =>
  existsSync(join(dir, RECORD_SCHEMA_PINS)) ? JSON.parse(readFileSync(join(dir, RECORD_SCHEMA_PINS), "utf8")) as RecordSchemaPins : {};

/** The id of the venture's open program run, from .naive/durable-runs. */
function openRunId(dir: string): string {
  const runs = join(dir, ".naive/durable-runs");
  const file = readdirSync(runs).find((f) => f.startsWith("programs-") && f.endsWith(".json"));
  assert.ok(file, "the run is open while it waits on the founder");
  return (JSON.parse(readFileSync(join(runs, file), "utf8")) as { id: string }).id;
}

const storedBudget = (dir: string): Record<string, unknown> =>
  JSON.parse(readFileSync(join(dir, "finance/budget/2027-base.json"), "utf8")) as Record<string, unknown>;

const provenanceOf = (dir: string, entity: string): { derived_from?: string[]; agent?: { session?: string } }[] =>
  readFileSync(join(dir, "provenance.jsonl"), "utf8").trim().split("\n")
    .map((l) => JSON.parse(l) as { entity: string; derived_from?: string[]; agent?: { session?: string } })
    .filter((l) => l.entity === entity);

const finance = { id: "9.1.1", level: 3, apqc: { name: "Perform planning, budgeting and forecasting" } };

/** Finance 9.1.1: the founder confirms the draft budget, and the confirm is written through the door as that person. */
const confirmBudget = programFor(finance, {
  activities: {
    "9.1.1.1": activity({
      title: "Confirm the budget",
      entry: has("finance/budget"),
      exit: every("finance/budget", "the budget is confirmed", (r) => (r.value.note === "confirmed by founder" ? null : "not confirmed")),
      tasks: {
        "9.1.1.1.N1": task.person({ title: "confirm", reads: [], writes: "finance/budget", asks: { id: "ok", text: "Confirm the budget?" }, confirm: { note: "confirmed by founder" } }),
      },
    }),
  },
});

const inRun = async (dir: string, opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
  const rt = ManagedRuntime.make(programLayer(confirmBudget, dir));
  try { return await rt.runPromise(runProgram(confirmBudget, dir, opts)); } finally { await rt.dispose(); }
};

const onDisk = <A, E>(e: Effect.Effect<A, E, "kernel/Files">) =>
  Effect.runPromiseExit(e.pipe(Effect.provideService(VentureFs, nodeFs)));

type Answer = { ok: boolean; error?: string };
/** Written as a person, because an agent's change to a budget waits for one (the Finance view). */
const doorWrite = (ws: string, session: string, input: unknown, derived_from: string[]): Promise<Answer> =>
  call({ venture: "v", workspace: ws, route: "finance/budget/2027-base", action: "write", actor: "person", actor_id: "founder", via: "program", input, provenance: { agent: { id: "founder", session }, derived_from } }) as Promise<Answer>;

test("door 1: the run start pins the run to the venture's current record schema version (VersionPin.tla StartRun)", async () => {
  const { dir } = venture();
  const first = await inRun(dir);
  assert.equal(first.outcome, "waiting");
  const run = openRunId(dir);
  assert.equal(pinsOf(dir)[run], 1, "the run start records the run's record schema version pin");
});

test("door 2 (B1 7.1, vp-noupcast.cfg): a resumed run pinned to v1 has its write migrated to v2 by the door, basedOn kept", async () => {
  const { dir } = venture();
  const first = await inRun(dir);
  assert.equal(first.outcome, "waiting");
  assert.equal(first.waitsOn, "confirm/9.1.1.1.N1/1");
  const run = openRunId(dir);

  publishV2(dir);

  const second = await inRun(dir, { answer: { run: first.run!, wait: first.waitsOn!, answer: "confirm", by: "founder" } });
  assert.equal(second.outcome, "done", JSON.stringify(second.lines.at(-1)));
  const stored = storedBudget(dir);
  assert.equal(stored.currency_code, "USD", "the door migrated the v1 write to v2 before storing");
  assert.equal(stored.currency, undefined, "the stored record decodes under v2, which has no currency");
  assert.equal(stored.note, "confirmed by founder");

  const lines = provenanceOf(dir, "finance/budget/2027-base.json");
  const last = lines.at(-1)!;
  assert.equal(last.agent?.session, `run:${run}/9.1.1.1.N1`);
  assert.equal(last.derived_from?.length, 1, "basedOn is kept");
  assert.match(last.derived_from![0]!, /^finance\/budget\/2027-base\.json@[0-9a-f]{12}$/);
});

test("door 3: a write through the router from a run pinned to v1 is migrated before the schema check and stored as v2", async () => {
  const { ws, dir } = venture();
  publishV2(dir);
  mkdirSync(join(dir, ".naive"), { recursive: true });
  writeFileSync(join(dir, RECORD_SCHEMA_PINS), JSON.stringify({ "pinned-run-1": 1 }));
  const answer = await doorWrite(ws, "run:pinned-run-1/9.1.1.1.N2", { ...budget, title: "Base plan" }, ["finance/plan/p@0123456789ab"]);
  assert.equal(answer.ok, true, answer.error);
  const stored = storedBudget(dir);
  assert.equal(stored.currency_code, "USD");
  assert.equal(stored.currency, undefined);
  assert.equal(stored.title, "Base plan");
  assert.deepEqual(provenanceOf(dir, "finance/budget/2027-base.json").at(-1)?.derived_from, ["finance/plan/p@0123456789ab"], "basedOn is kept");
});

test("door 4: a write that no pinned run made is stored as it came", async () => {
  const { ws, dir } = venture();
  const answer = await doorWrite(ws, "cli", { ...budget, title: "Plain" }, []);
  assert.equal(answer.ok, true, answer.error);
  assert.equal(storedBudget(dir).currency, "USD");
  assert.equal(storedBudget(dir).title, "Plain");
});

test("door 5 (vp-noguard.cfg): retiring v1 is refused while a live run pins it, and allowed once that run ends", async () => {
  const { dir } = venture();
  const first = await inRun(dir);
  assert.equal(first.outcome, "waiting");
  const run = openRunId(dir);
  publishV2(dir);

  const refused = await onDisk(retireRecordSchemaVersion(dir, 1));
  assert.ok(Exit.isFailure(refused), "retire v1 is refused while the waiting run pins v1");
  assert.match(String(refused.cause), /VersionInUse/);
  assert.match(String(refused.cause), new RegExp(run), "the refusal names the live run");

  const second = await inRun(dir, { answer: { run: first.run!, wait: first.waitsOn!, answer: "confirm", by: "founder" } });
  assert.equal(second.outcome, "done");
  const retired = await onDisk(retireRecordSchemaVersion(dir, 1));
  assert.ok(Exit.isSuccess(retired), `retire v1 succeeds once no live run pins it: ${Exit.isFailure(retired) ? String(retired.cause) : ""}`);
  assert.ok(!retired.value.includes(1));
});

test("door 6: migrateDoorWrite leaves a write alone when its session names no run", async () => {
  const { dir } = venture();
  const exit = await onDisk(migrateDoorWrite({ dir, route: "finance/budget/2027-base", type: "finance/budget", input: budget, session: "cli" }));
  assert.ok(Exit.isSuccess(exit), Exit.isFailure(exit) ? String(exit.cause) : "");
  assert.deepEqual(exit.value.input, budget);
  assert.equal(exit.value.migratedFrom, undefined);
});

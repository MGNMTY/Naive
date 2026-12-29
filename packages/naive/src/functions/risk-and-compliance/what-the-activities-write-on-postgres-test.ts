// Each of the eleven activities in a whole run of its own program, with the business's records on a real Postgres.
// what-the-activities-write-run-test.ts does the same with files, which cannot show what the tables refuse.
//
// Real: the program's own entry, tasks and exit, the runner, the durable engine, the tables and their rights, and each
// record type's own table. The rows are test rows of a business that does not exist, and no model is asked. The run
// holds only the one activity, because an activity opens on records and never on the order it is written in.
//   node packages/naive/src/functions/risk-and-compliance/what-the-activities-write-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { placeOf } from "../../engine/program/acts.ts";
import { onPostgres } from "../../engine/program/postgres-keeper.ts";
import type { Facts, Program, Rec } from "../../engine/program/program.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { type Started, startRun } from "../../engine/program/start.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { type Kept, Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import "../../router/router.ts";
import { programs } from "./programs.ts";
import type { WhatItWrites } from "./what-an-activity-writes.ts";
import { ALL, givenTo, TODAY, type Held, type Row } from "./what-the-activities-write-values.ts";

process.env["NAIVE_NOW"] = `${TODAY}T09:00:00Z`;
const FOUNDER = "test-key-founder";
/** The business's own record: the phase it is in and the functions it runs, which two of the activities ask for. */
const OWN: Row = {
  id: "test", name: "Test", parent: null, phase: "beachhead", owner: "self", status: "active", departments: ["it", "finance", "risk-and-compliance"],
  layers: { purpose: false, knowledge: false, operations: false, evidence: false }, core: { promise: "Test promise" },
};
const pg = await startPostgres();
after(() => { pg.stop(); });

/** The id a record is kept by: the type's own where a business holds only one, else the record's. */
const idOf = (type: Held[number][0], value: Row): string => onlyIdOf(placeOf(type)) ?? String(value["id"]);
const factsOf = (held: Held): Facts => ({
  today: TODAY, met: new Set(), verdicts: new Map(),
  records: new Map(held.map(([type, rows]) => [placeOf(type), rows.map((value): Rec => ({ id: idOf(type, value), value }))])),
});
/** The program that holds the activity, with that activity alone. A level 3 process with no activity in APQC has one numbered after it, `11.3.3.N1`. */
const programOf = (a: WhatItWrites): Program => {
  const its = (id: string): boolean => id === a.element || id.startsWith(`${a.element}.N`);
  const p = Object.values(programs).find((x) => Object.keys(x.activities).some(its));
  assert.ok(p, `a program holds ${a.element}`);
  return { ...p, activities: Object.fromEntries(Object.entries(p.activities).filter(([id]) => its(id))) };
};

/** A business on a database of its own, that already holds the records given. */
const business = async (given: Held) => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
    business: { id: "test", name: "Test" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const rt = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)), maxConnections: 6 }))));
  const held = await rt.context();
  await runPromise(Effect.gen(function* () {
    const records = yield* Records, who = yield* records.connect(FOUNDER);
    yield* records.change(who, { type: "venture", id: "test", base: 0, value: OWN, reads: "as before" });
    for (const [type, rows] of given) for (const value of rows) yield* records.change(who, { type: type.id, id: idOf(type, value), base: 0, value, reads: "as before" });
  }).pipe(Effect.provideContext(held))).catch(async (e: unknown) => { await rt.dispose(); throw e; });
  return {
    run: (p: Program, dir: string): Promise<Started> => runPromise(onPostgres(FOUNDER, () => startRun(p, dir, { saved: {} })).pipe(Effect.provideContext(held))),
    kept: (type: string): Promise<readonly Kept[]> => runPromise(Effect.gen(function* () { const records = yield* Records; return yield* records.list(yield* records.connect(FOUNDER), type); }).pipe(Effect.provideContext(held))),
    end: () => rt.dispose(),
  };
};

for (const a of ALL) test(`${a.element} has to open, write and be met on Postgres, and write nothing on the next run`, async () => {
  // A request with no day is one only a file can hold: the tables refuse it.
  const p = programOf(a), given: Held = givenTo(a).map(([type, rows]) => [type, type.id === "request" ? rows.filter((r) => r["raised"] !== undefined) : rows] as const), dir = mkdtempSync(join(tmpdir(), "naive-writes-postgres-")), b = await business(given);
  const kept = async (): Promise<readonly Kept[]> => (await Promise.all([...new Set(a.writes.map((w) => w.record.id))].map((t) => b.kept(t)))).flat();
  try {
    const before = new Set((await kept()).map((k) => `${k.type}/${k.id}`)), rules = (await Effect.runPromise(a.work(factsOf(given)))).records;
    const did = await b.run(p, dir);
    assert.ok(did.kind === "ran", "the run starts");
    const lines = did.trace.lines.map((l) => `${l.task ?? l.activity} ${String(l.note)}`).join("\n"), now = await kept(), wrote = now.filter((k) => !before.has(`${k.type}/${k.id}`));
    assert.deepEqual(wrote.map((k) => k.id).toSorted(), rules.map((r) => r.id).toSorted(), `the tables keep what the rules say.\n${lines}`);
    for (const k of wrote) for (const [name, v] of Object.entries(rules.find((r) => r.id === k.id)!.value)) assert.deepEqual(k.value[name], v, `${k.type}/${k.id} ${name}`);
    assert.ok(wrote.every((k) => k.via !== null), "each is kept as written by the run, not by the person whose key it holds");
    assert.equal(did.trace.outcome, "done", `${did.trace.why}\n${lines}`);
    await b.run(p, dir);
    assert.deepEqual((await kept()).map((k) => [k.type, k.id, k.n]), now.map((k) => [k.type, k.id, k.n]), "the next run on the same day writes nothing more and changes nothing");
    assert.deepEqual(readdirSync(dir), [], "nothing is written in a folder");
  } finally { await b.end(); rmSync(dir, { recursive: true, force: true }); }
});

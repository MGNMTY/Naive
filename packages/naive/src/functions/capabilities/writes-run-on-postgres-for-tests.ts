// Makes the runs of ./writes-run-for-tests.ts on a real Postgres instead of the business's files: the same program, cases and
// stand-ins, with the inputs kept and the records read back through the record store, as the one person who signed in.
// Each run has a business of its own in one database. The test business gates no record type, so what waits for a second yes
// here is what only a person may do. As on files, the person says yes to it once nothing is asked, and the run goes on.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { configFile } from "../../core/venture-paths.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { onPostgres } from "../../engine/program/postgres-keeper.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { placeOf } from "../../engine/program/acts.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../engine/program/run.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found as foundBusiness, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { alone, asKept, asking, fileOf, found, MOST_ASKED, PERSON, type Runner, runnersOwn, same, standIns, THEIRS } from "./writes-run-for-tests.ts";

const EXAMPLES = "test-business";
const OWN = { name: "Test business", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: false, knowledge: false, operations: false, evidence: false } };
type Values = Readonly<Record<string, unknown>>;
/** The examples all name one business. A record that names its business names the run's own while it is kept. */
const named = (v: Values, was: string, now: string): Values => (v["venture"] === was ? { ...v, venture: now } : v);
/** The database refuses a list of people that names no founder, so one joins an example that leaves them out, and is taken off again when it is read back. */
const JOINED = { id: "test-joined-founder", name: "Test founder", role: "founder", hours_per_week: 0 };
const peopleIn = (v: Values): readonly Values[] | null => Array.isArray(v["people"]) ? v["people"] as readonly Values[] : null;
const withFounder = (type: RecordHandle, v: Values): Values => {
  const people = type.id === "people" ? peopleIn(v) : null;
  return !people || people.some((x) => x["role"] === "founder") ? v : { ...v, people: [...people, JOINED] };
};
const withoutJoined = (type: string, v: Values): Values => {
  const people = type === "people" ? peopleIn(v) : null;
  return people?.some((x) => x["id"] === JOINED.id) ? { ...v, people: people.filter((x) => x["id"] !== JOINED.id) } : v;
};
const idIn = (type: RecordHandle, v: Values): string => onlyIdOf(placeOf(type)) ?? (typeof v["id"] === "string" ? v["id"] : type.id);

/** A Postgres with Naive's tables, the runner on it, and how to let it go. */
export const onItsOwnPostgres = async (): Promise<{ readonly runner: Runner; readonly stop: () => Promise<void> }> => {
  const pg = await startPostgres(), db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  const services = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());
  let businesses = 0;

  const runner: Runner = async (p, activity, s, c) => {
    const n = ++businesses, business = `test-business-${n}`, key = `test-key-${n}`, clock = process.env["NAIVE_NOW"];
    const dir = mkdtempSync(join(tmpdir(), "naive-writes-pg-"));
    writeFileSync(configFile(dir), "{}");
    await pg.sql(db, foundBusiness({
      business: { id: business, name: "Test business" }, people: [{ id: PERSON, name: "Test founder", role: "founder", key }],
      rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
    }));
    const keep = (type: RecordHandle, value: Values) => app.runPromise(Effect.gen(function* () {
      const r = yield* Records, who = yield* r.connect(key);
      const id = idIn(type, value), said = withFounder(type, named(asKept(value), EXAMPLES, business));
      // A connection is declared, then connects, and only then fails or is taken back, so an example of one further on takes those steps.
      const before = type.id !== "connection" || said["status"] === "declared" ? [] : said["status"] === "connected" ? ["declared"] : ["declared", "connected"];
      const steps = [...before.map((status) => ({ ...said, status })), said];
      for (const [base, v] of steps.entries()) yield* r.change(who, { type: type.id, id, base, value: v, reads: [] });
    }));
    // A decision is signed with the phase the business is in, which its own record holds.
    await app.runPromise(Effect.gen(function* () {
      const r = yield* Records, who = yield* r.connect(key);
      yield* r.change(who, { type: "venture", id: business, base: 0, value: { ...OWN, id: business }, reads: [] });
    }));
    const theirs = !s.reads.some((r) => r.record.id === DecisionRecord.id);
    const { model, answersTo, saw } = standIns(s, c), program = alone(p, activity);
    const go = (answer?: WaitAnswer): Promise<RunTrace> => runPromise(onPostgres(key, () => Effect.gen(function* () {
      const { runs } = (yield* Keeper)(dir);
      return yield* runProgram(program, dir, answer ? { answer } : {}).pipe(Effect.provide(programLayer(program, dir, { model }, runs.engine ?? undefined)), runs.within);
    })).pipe(Effect.provideContext(services), Effect.timeout("30 seconds")));
    /** The person says yes to each draft that waits, the oldest first, because one may be built on another. True when there was one. */
    const accept = (): Promise<boolean> => app.runPromise(Effect.gen(function* () {
      const r = yield* Records, who = yield* r.connect(key), drafts = yield* r.waiting(who);
      for (const d of drafts) yield* r.decide(who, d.draft, true, undefined, undefined, d.rev);
      return drafts.length > 0;
    }));
    process.env["NAIVE_NOW"] = `${c.day}T09:00:00Z`;
    try {
      for (const r of s.reads) for (const v of found(c, r)) await keep(r.record, v);
      if (theirs) await keep(DecisionRecord, THEIRS);
      let trace = await go();
      for (let asked = 0; asked < MOST_ASKED && c.person !== "silent" && trace.outcome === "waiting" && trace.run; asked++) {
        const q = asking(trace);
        if (!q) {
          if (!(await accept())) break;
          trace = await go(trace.waitsOn?.startsWith("end-or-retry/") ? { run: trace.run, wait: trace.waitsOn, answer: "retry" } : undefined);
          continue;
        }
        trace = await go({ run: trace.run, wait: String(trace.waitsOn), answer: "confirm", by: PERSON, records: answersTo(q) });
      }
      const kept = await app.runPromise(Effect.gen(function* () {
        const r = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* r.connect(key);
        const live = yield* r.as(who, sql<{ type: string; id: string; value: Values }>`select distinct on (type, id) type, id, value from version where type <> 'venture' order by type, id, n desc`);
        return { live, drafts: yield* r.waiting(who) };
      }));
      const files = new Map([...kept.live, ...kept.drafts].map((k) => [fileOf({ id: k.type } as RecordHandle, k.id), withoutJoined(k.type, named(k.value, business, EXAMPLES))] as const).filter(([file]) => !runnersOwn(file)));
      const their = fileOf(DecisionRecord, THEIRS.id);
      if (theirs && !saw.strayed && same(files.get(their), THEIRS)) files.delete(their);
      return { trace, files, held: kept.drafts.length > 0, shown: saw.shown };
    } finally {
      rmSync(dir, { recursive: true, force: true });
      if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
    }
  };
  return { runner, stop: async () => { await app.dispose(); await pg.stop(); } };
};

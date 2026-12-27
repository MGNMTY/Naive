// A program goes on with what it drafted itself. On files a run's write of a kind of record that is a decision of the
// business, such as a return that is money given back, is live while the record is only proposed (EE-531). On Postgres the
// same run does the same: its next task sees what its last one wrote, and nobody is asked before there is something to say
// yes to. Run by an assistant with a key of its own, each such write waits.
//   node packages/naive/src/engine/program/own-draft-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { Competitor } from "../../records/types/competitor.record.ts";
import { ReturnAuthorisation } from "../../records/types/return-authorisation.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { create, modify, placeOf } from "./acts.ts";
import { Keeper } from "./keeper.ts";
import { onPostgres } from "./postgres-keeper.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const ID = "test-return", place = placeOf(ReturnAuthorisation);
const DRAFT: Value = { id: ID, customer: "test-customer", lines: [{ item: "test-item", quantity: 1 }], reason: "Test reason", status: "draft" };
/** One activity: code drafts the return, and its next task writes the reason down in full. No person is asked anything. */
const drafting = program({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: {
    "4.2.4.1": activity({ title: "Draft the return", entry: has(placeOf(Competitor)), exit: every(place, "says why in full", (r) => (r.value["reason"] === "Test reason, in full" ? null : "the reason is short")), tasks: {
      "4.2.4.1.N1": task.code.compute({ title: "Draft it", act: create(ReturnAuthorisation), reads: [], compute: () => [{ id: ID, value: DRAFT }] }),
      "4.2.4.1.N2": task.code.compute({ title: "Say why", act: modify(ReturnAuthorisation, ["reason"]), reads: [ReturnAuthorisation], compute: (f) => (f.records.get(place) ?? []).map((r) => ({ id: r.id, value: { ...r.value, reason: "Test reason, in full" } })) }),
    } }),
  },
});

const pg = await startPostgres(), clock = process.env["NAIVE_NOW"];
process.env["NAIVE_NOW"] = "2026-12-01T09:00:00Z";
after(() => { if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock; return pg.stop(); });

/** The program run by whoever holds this key: how it ended, and each version it left. */
const ran = async (key: string) => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-own-draft-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [] })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  try {
    await app.runPromise(Effect.gen(function* () { const r = yield* Records; yield* r.change(yield* r.connect("key-founder"), { type: "competitor", id: "test-rival", base: 0, value: { id: "test-rival", name: "Test rival" }, reads: [] }); }));
    const services = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());
    const trace = await runPromise(onPostgres(key, () => Effect.gen(function* () {
      const { runs } = (yield* Keeper)(dir);
      return yield* runProgram(drafting, dir).pipe(Effect.provide(programLayer(drafting, dir, {}, runs.engine ?? undefined)), runs.within);
    })).pipe(Effect.provideContext(services), Effect.timeout("30 seconds")));
    const versions = await app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* r.history(yield* r.connect("key-founder"), "return-authorisation", ID); }));
    return { trace, versions: versions.map((k) => [k.n, k.value["reason"], k.approved] as const) };
  } finally { await app.dispose(); rmSync(dir, { recursive: true, force: true }); }
};

test("a program started with the founder's key goes on with its own draft, and nothing it wrote counts as approved", async () => {
  const { trace, versions } = await ran("key-founder");
  assert.deepEqual(versions, [[1, "Test reason", false], [2, "Test reason, in full", false]], trace.why);
  assert.equal(trace.outcome, "done", trace.why);
});
test("the same program started by an assistant with a key of its own leaves a draft that waits", async () => {
  const { trace, versions } = await ran("key-ai");
  assert.deepEqual(versions, []);
  assert.equal(trace.outcome, "waiting", trace.why);
});
test("a field a rule sets to undefined is left out of the record, as it is in a file", async () => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: ["competitor"] })), Effect.provide(NodeFs)));
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  try {
    const left = await app.runPromise(Effect.gen(function* () {
      const r = yield* Records, me = yield* r.connect("key-founder"), ai = yield* r.connect("key-ai");
      const change = (who: typeof me, id: string, value: Value) => r.change(who, { type: "competitor", id, base: 0, value: { id, name: "Test rival", ...value }, reads: [] });
      yield* change(me, "written", { notes: undefined });
      const asked = yield* change(ai, "approved", {});
      if ("waits" in asked) yield* r.decide(me, asked.waits, true, undefined, { id: "approved", name: "Test rival, corrected", notes: undefined });
      return (yield* r.list(me, "competitor")).map((k) => k.value);
    }));
    assert.deepEqual(left, [{ id: "approved", name: "Test rival, corrected" }, { id: "written", name: "Test rival" }]);
  } finally { await app.dispose(); }
});

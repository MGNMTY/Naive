// One yes may move a record through more than one state: a return a person approves was a draft, and its lifecycle goes
// from draft through submitted to approved. On Postgres that yes writes a version for each state, as it writes the file
// once for each on files, and it writes over nobody else's change on the way.
//   node packages/naive/src/engine/program/yes-walks-on-postgres-test.ts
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
import { ReturnAuthorisation } from "../../records/types/return-authorisation.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { modify, placeOf } from "./acts.ts";
import { Keeper } from "./keeper.ts";
import { onPostgres } from "./postgres-keeper.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

const FOUNDER = "test-founder", ID = "test-return", KEY = "key-founder", place = placeOf(ReturnAuthorisation);
const DRAFT: Value = { id: ID, customer: "test-customer", lines: [{ item: "test-item", quantity: 1 }], reason: "Test reason", status: "draft" };
/** One activity: a person approves the return that is a draft. */
const approving = program({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: {
    "4.2.4.1": activity({ title: "Approve the return", entry: has(place), exit: every(place, "is approved", (r) => (r.value["status"] === "approved" ? null : `still ${String(r.value["status"])}`)), tasks: {
      "4.2.4.1.N1": task.person({ title: "Approve it", act: modify(ReturnAuthorisation, ["status"]), reads: [ReturnAuthorisation], asks: { id: "approve", text: "May it come back?" }, only: (r) => r.value["status"] === "draft", confirm: { status: "approved" } }),
    } }),
  },
});

const pg = await startPostgres(), clock = process.env["NAIVE_NOW"];
process.env["NAIVE_NOW"] = "2026-12-01T09:00:00Z";
after(() => { if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock; return pg.stop(); });

/** The person is asked, `between` may be written by hand while they think, and they say yes. What each version says, and how the run ended. */
const approved = async (between?: Value): Promise<{ readonly trace: RunTrace; readonly versions: readonly (readonly [number, unknown, string | null])[] }> => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-walks-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "test-business", name: "Test business" }, people: [{ id: FOUNDER, name: "Test founder", role: "founder", key: KEY }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [] })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  const services = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());
  const keep = (value: Value, base: number) => app.runPromise(Effect.gen(function* () { const r = yield* Records; yield* r.change(yield* r.connect(KEY), { type: "return-authorisation", id: ID, base, value, reads: [] }); }));
  const go = (options?: Parameters<typeof runProgram>[2]) => runPromise(onPostgres(KEY, () => Effect.gen(function* () {
    const { runs } = (yield* Keeper)(dir);
    return yield* runProgram(approving, dir, options).pipe(Effect.provide(programLayer(approving, dir, {}, runs.engine ?? undefined)), runs.within);
  })).pipe(Effect.provideContext(services), Effect.timeout("30 seconds")));
  try {
    await keep(DRAFT, 0);
    const asked = await go();
    assert.equal(asked.outcome, "waiting", asked.why);
    if (between) await keep(between, 1);
    const trace = await go({ answer: { run: asked.run!, wait: String(asked.waitsOn), by: FOUNDER, answer: "confirm" } });
    const kept = await app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* r.history(yield* r.connect(KEY), "return-authorisation", ID); }));
    return { trace, versions: kept.map((k) => [k.n, k.value["status"], k.via] as const) };
  } finally { await app.dispose(); rmSync(dir, { recursive: true, force: true }); }
};

test("one yes takes a draft through submitted to approved, a version for each, and each is the person's own", async () => {
  const { trace, versions } = await approved();
  assert.deepEqual(versions, [[1, "draft", null], [2, "submitted", null], [3, "approved", null]], trace.why);
  assert.equal(trace.outcome, "done", trace.why);
});
test("a change somebody made while the person was asked is not written over", async () => {
  const { trace, versions } = await approved({ ...DRAFT, reason: "Test reason, corrected" });
  assert.deepEqual(versions, [[1, "draft", null], [2, "draft", null]], "neither state is written on top of it");
  assert.notEqual(trace.outcome, "done");
});

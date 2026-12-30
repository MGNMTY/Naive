// A person answers a run on Postgres about a test, and gives its results at once. It was never registered, so the answer is
// not taken, as it is not taken in a business folder (EE-220). What the tables refuse by other doors is in
// ../../store/postgres/registered-test.ts.
//   node packages/naive/src/engine/program/registered-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { PreRegistration } from "../../records/types/pre-registration.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { create, modify, placeOf } from "./acts.ts";
import { Keeper } from "./keeper.ts";
import { onPostgres } from "./postgres-keeper.ts";
import { activity, every, process as program, task } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const pg = await startPostgres();
after(() => pg.stop());

/** A process that drafts a test and asks a person about it, who may give its results in the same answer. */
const asking = program({ id: "13.2.1", level: 3 }, {
  maxTries: 1,
  activities: { "13.2.1.1": activity({ title: "Plan the test", entry: { says: "always", reads: [], holds: () => true }, exit: every(placeOf(PreRegistration), "has a note", (r) => (r.value["note"] ? null : "no note")), tasks: {
    "13.2.1.1.N1": task.code.compute({ title: "Draft it", act: create(PreRegistration), reads: [], compute: () => [{ id: "pay", value: { id: "pay", status: "draft", thesis: { statement: "Test value: teams pay", falsified_if: "Test value: fewer than three pay" } } }] }),
    "13.2.1.1.N2": task.person({ title: "Look at it", act: modify(PreRegistration, ["note", "results"]), reads: [PreRegistration], asks: { id: "look", text: "Is this the test?" }, fill: ["note"], mayFill: ["results"], only: (r) => !r.value["note"], confirm: () => ({}) }),
  } }) },
});

test("an answer that gives a test its results before it is registered is sent back with the reason, and is taken without them", async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-registered-pg-")), jobs = process.env["NAIVE_JOBS_URL"];
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder" }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const layer = RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) })));
  const go = (options?: Parameters<typeof runProgram>[2]) => runPromise(onPostgres("key-founder", () => Effect.gen(function* () {
    const { runs } = (yield* Keeper)(dir);
    return yield* runProgram(asking, dir, options).pipe(Effect.provide(programLayer(asking, dir, {}, runs.engine ?? undefined)), runs.within);
  })).pipe(Effect.provide(layer), Effect.timeout("30 seconds")));
  const kept = () => runPromise(Effect.gen(function* () { const r = yield* Records; return yield* r.list(yield* r.connect("key-founder"), PreRegistration.id); }).pipe(Effect.provide(layer)));
  const says = async (fill: Readonly<Record<string, unknown>>) => {
    const asked = await go();
    assert.equal(asked.outcome, "waiting", asked.why);
    return go({ answer: { run: asked.run!, wait: String(asked.waitsOn), by: "test-founder", answer: "confirm", fill } }).then((t) => [t.why, ...t.lines.map((l) => l.note)].join("\n"), String);
  };
  try {
    assert.match(await says({ note: "Test value", results: [{ measure: "paid", observed: 4, verdict: "pass", at: "2026-12-20", by: "test-founder" }] }), /written after the test is registered, not before/);
    assert.equal(((await kept())[0]?.value)?.["results"], undefined, "the results are not kept");
    await says({ note: "Test value", results: [] });
    assert.equal((await kept())[0]?.value["note"], "Test value");
  } finally { if (jobs === undefined) delete process.env["NAIVE_JOBS_URL"]; else process.env["NAIVE_JOBS_URL"] = jobs; rmSync(dir, { recursive: true, force: true }); }
});

// On Postgres, as on files, each reason on a decision says who gave it, whatever the writer sent (./postgres-keeper.ts,
// `namedGivers` in ../reasons.ts): a run's reason is the agent's, a person's is theirs, and nobody takes over another's.
//   node packages/naive/src/engine/program/reason-giver-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import type { DecisionRecord as Decision } from "../../records/types/records.d.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { placeOf } from "./acts.ts";
import { Keeper } from "./keeper.ts";
import { onPostgres } from "./postgres-keeper.ts";

// The router is reached by path, as signed-on-postgres-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const FOUNDER = "test-founder", ID = "d-price", AGENT = "strategy-agent";
const pg = await startPostgres();
after(() => pg.stop());

type Said = { readonly claim: string; readonly given_by?: unknown };
/** An open decision with these reasons, as somebody sends it. */
const open = (...reasons: readonly Said[]): Value => ({ id: ID, question: "Test value: what do we charge?", status: "open", answer: "Test value: ten a month", provenance: { drafted_by: { kind: "agent", id: AGENT } }, reasons: reasons.map((r) => ({ kind: "for", ...r })) });

/** One business in a database of its own: writes a decision through the keeper, as a run or as the person, and says who gave each reason. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-givers-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "test-business", name: "Test business" }, people: [{ id: FOUNDER, name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  const services = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());
  const writes = async (value: Value, person?: string) => {
    const did = await runPromise(onPostgres("key-founder", () => Effect.flatMap(Keeper, (k) =>
      k(dir).write({ run: "00000000-0000-0000-0000-000000000001", task: "4.2.4.1.N1", actor: AGENT, ...(person ? { person } : {}) }, placeOf(DecisionRecord), { id: ID, value }, [], []))).pipe(Effect.provideContext(services)));
    assert.equal(did.ok, true, JSON.stringify(did));
  };
  const givers = async () => {
    const all = await app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* r.list(yield* r.connect("key-founder"), "decision-record"); }));
    return Object.fromEntries(((all.find((k) => k.id === ID)?.value as Decision | undefined)?.reasons ?? []).map((r) => [r.claim, (r as { given_by?: unknown }).given_by]));
  };
  return { writes, givers, stop: async () => { await app.dispose(); rmSync(dir, { recursive: true, force: true }); } };
};
const agent = { kind: "agent", id: AGENT }, founder = { kind: "person", id: FOUNDER };

describe("on Postgres a reason says who gave it", () => {
  test("a run that says a person gave its reason is written down as the one who gave it", async () => {
    const b = await business();
    try {
      await b.writes(open({ claim: "the run's", given_by: founder }));
      assert.deepEqual(await b.givers(), { "the run's": agent });
    } finally { await b.stop(); }
  });

  test("a person's reason is theirs, in nobody else's name, and the run's beside it stays the run's", async () => {
    const b = await business();
    try {
      await b.writes(open({ claim: "the run's" }));
      await b.writes(open({ claim: "the run's", given_by: founder }, { claim: "the founder's", given_by: { kind: "person", id: "somebody-else" } }), FOUNDER);
      assert.deepEqual(await b.givers(), { "the run's": agent, "the founder's": founder });
    } finally { await b.stop(); }
  });

  test("a run that writes the decision again does not take the person's reason for its own", async () => {
    const b = await business();
    try {
      await b.writes(open({ claim: "the founder's" }), FOUNDER);
      await b.writes(open({ claim: "the founder's", given_by: agent }, { claim: "the run's" }));
      assert.deepEqual(await b.givers(), { "the founder's": founder, "the run's": agent });
    } finally { await b.stop(); }
  });
});

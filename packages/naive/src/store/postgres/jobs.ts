// Long jobs on a machine that can stop at any moment. Effect's workflow engine keeps every finished step in Postgres,
// so another copy goes on where one stopped. A step may run twice when its copy dies before the step is saved:
// anything a step does outside must carry the step's key, so a repeat is recognised.
//
// The engine holds its place with locks tied to one database session, so NAIVE_JOBS_URL must be the direct address of
// the database and never the pooled one. Its tables sit in their own schema, which the records' role cannot read.
import { PgClient } from "@effect/sql-pg";
import { Config, Deferred, type Duration, Effect, Layer, Option, Redacted } from "effect";
import * as ClusterWorkflowEngine from "effect/cluster/ClusterWorkflowEngine";
import * as RunnerAddress from "effect/cluster/RunnerAddress";
import * as RunnerHealth from "effect/cluster/RunnerHealth";
import * as Runners from "effect/cluster/Runners";
import * as Sharding from "effect/cluster/Sharding";
import * as ShardingConfig from "effect/cluster/ShardingConfig";
import * as SqlMessageStorage from "effect/cluster/SqlMessageStorage";
import * as SqlRunnerStorage from "effect/cluster/SqlRunnerStorage";
import * as Digest from "effect/crypto/Digest";
import * as SqlClient from "effect/sql/SqlClient";
import { Numbered, runLocks } from "./run-lock.ts";

const inJobs = { startupOptions: "-c search_path=jobs" } as const;

/** Makes the engine's tables. Run by the database's owner when a version is released, never by a copy that serves. */
export const makeJobTables = (owner: Redacted.Redacted) => Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`create schema if not exists jobs`;
  yield* Layer.build(Layer.mergeAll(SqlMessageStorage.layerMigrations({}), SqlRunnerStorage.layerMigrations({})));
  yield* sql`grant usage on schema jobs to naive_jobs`;
  yield* sql`grant select, insert, update, delete on all tables in schema jobs to naive_jobs`;
  yield* sql`grant usage on all sequences in schema jobs to naive_jobs`;
  // A copy that freezes inside a transaction keeps its rows locked, and no other copy can take over its jobs or change
  // the records it touched. Postgres ends such a session. Set on the roles, because the pooled address takes no settings.
  const [here] = yield* sql<{ name: string }>`select current_database() as name`;
  for (const role of ["naive_jobs", "naive_app"]) yield* sql`alter role ${sql(role)} in database ${sql(here!.name)} set idle_in_transaction_session_timeout = '5s'`;
}).pipe(Effect.scoped, Effect.provide(PgClient.layer({ url: owner, ...inJobs })));

/** Two connections: one the engine keeps for its locks, one for everything else. */
export const JobsDatabase = PgClient.layerConfig(Config.all({ url: Config.Redacted("NAIVE_JOBS_URL"), startupOptions: Config.succeed(inJobs.startupOptions), maxConnections: Config.succeed(3) }));

/** Before every run had a group, all of them were in the group `default`. A run that was opened then takes its saved steps along. */
const bringAlong = (run: string) => Layer.effectDiscard(Effect.flatMap(SqlClient.SqlClient, (sql) => sql`update cluster_messages set shard_id = ${`${run}:1`} where shard_id like 'default:%'
  and entity_id in (select entity_id from cluster_messages where shard_id like 'default:%' and tag = 'run' and payload::jsonb ->> 'run' = ${run})`));

/**
 * The engine for one run. It takes that run's lock and no other (./run-lock.ts), so commands on different runs work side
 * by side. The run has a group of its own, named by its id, and its workflow names the same group (`workflowOf` in run.ts).
 */
export const engine = (run: string, o: { readonly lockExpires?: Duration.Input } = {}) => ClusterWorkflowEngine.layer.pipe(
  // Until a copy has its own number it numbers messages at random, so it sends none before.
  Layer.provideMerge(Layer.effectDiscard(Effect.flatMap(Numbered, Deferred.await))),
  Layer.provideMerge(Sharding.layer),
  Layer.provide(bringAlong(run)),
  Layer.provideMerge(Runners.layerNoop),
  Layer.provideMerge(SqlMessageStorage.layerStorage({})),
  Layer.provide([runLocks, RunnerHealth.layerNoop]),
  Layer.provide(ShardingConfig.layer({
    runnerAddress: Option.some(RunnerAddress.make("naive", 1)),
    availableShardGroups: [run],
    assignedShardGroups: [run],
    shardsPerGroup: 1,
    entityMessagePollInterval: "1 second",
    // Neon stops a copy five seconds after it asks it to end.
    entityTerminationTimeout: "3 seconds",
    // Also the longest a request about the engine's places in the jobs may wait. When a cut takes their connection and the
    // one opened in its place, the engine opens no other before that limit, and it can wait it twice while it ends.
    shardLockRefreshInterval: "3 seconds",
    ...(o.lockExpires === undefined ? {} : { shardLockExpiration: o.lockExpires }),
  })),
  Layer.provide(Digest.layerWebCrypto),
);

/** How many messages could be worked on now, and when the next one that waits for a time is due. */
export const owed = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const now = Date.now();
  const [row] = yield* sql<{ due: number; next: string | null }>`select count(*) filter (where deliver_at is null or deliver_at <= ${now}::bigint)::int as due, min(deliver_at) filter (where deliver_at > ${now}::bigint)::text as next from cluster_messages where not processed`;
  return { due: row!.due, next: row!.next === null ? null : Number(row!.next) };
});

/** Stays until no job can go further without a person or a time to come. */
export const settle = Effect.gen(function* () {
  while ((yield* owed).due > 0) yield* Effect.sleep("100 millis");
});

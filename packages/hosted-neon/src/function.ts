// What Neon runs. Its default export answers a request; Neon starts copies as it needs them, stops idle ones, and gives
// a copy five seconds after SIGINT. A schedule posts to /wake, because nothing else starts a job whose copy stopped.
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, ManagedRuntime } from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import * as SqlClient from "effect/sql/SqlClient";
import type * as WorkflowEngine from "effect/workflow/WorkflowEngine";
import { Pages } from "../../naive/src/interfaces/mcp/connect.ts";
import { RecordsLive } from "../../naive/src/store/postgres/records.ts";
import { LongLived } from "./connection.ts";
import { engine, JobsDatabase, owed, settle } from "./jobs.ts";

/** Small on purpose: every running copy opens its own. This address may be the pooled one. */
const Database = PgClient.layerConfig(Config.all({ url: Config.Redacted("NAIVE_DATABASE_URL"), maxConnections: Config.succeed(5) }));

export type Options = {
  /** The jobs this deployment runs. */
  readonly jobs: Layer.Layer<never, never, WorkflowEngine.WorkflowEngine>;
  readonly engine?: Parameters<typeof engine>[0];
};

export const serve = (o: Options) => {
  // The engine starts only when a job is owed, so answering a person's AI never opens its connections.
  const jobs = ManagedRuntime.make(o.jobs.pipe(Layer.provideMerge(engine(o.engine)), Layer.provideMerge(JobsDatabase)));
  const look = ManagedRuntime.make(JobsDatabase);
  const wake = async () => {
    const before = await look.runPromise(owed);
    if (before.due > 0) await jobs.runPromise(settle);
    return { owed: before.due, next: before.next };
  };
  const Wake = HttpRouter.add("POST", "/wake", Effect.gen(function* () {
    // Neon strips this header from anyone else's request.
    if ((yield* HttpServerRequest.HttpServerRequest).headers["x-neon-trigger-invocation-id"] === undefined) return HttpServerResponse.empty({ status: 404 });
    return yield* HttpServerResponse.json(yield* Effect.promise(wake)).pipe(Effect.orDie);
  }));
  const app = HttpRouter.toWebHandler(Layer.mergeAll(LongLived, Wake).pipe(Layer.provide(RecordsLive), Layer.provide(Pages), Layer.provide(Database)), { disableLogger: true });
  return { fetch: (r: Request) => app.handler(r), jobs, wake, stop: () => Promise.all([app.dispose(), jobs.dispose(), look.dispose()]) };
};
void SqlClient;

// One copy of Naive as Neon runs it: Neon starts copies as it needs them, stops idle ones, and gives a copy five seconds
// after SIGINT. A schedule posts to /wake, because nothing else starts a job whose copy stopped.
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, ManagedRuntime } from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import type * as WorkflowEngine from "effect/workflow/WorkflowEngine";
import { Pages } from "../../naive/src/interfaces/mcp/connect.ts";
import { RecordsLive } from "../../naive/src/store/postgres/records.ts";
import { Connection, withoutSessions } from "./connection.ts";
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
  const wake = Effect.gen(function* () {
    const before = yield* Effect.provideContext(owed, yield* look.contextEffect);
    // Neon wants an answer within 15 minutes. Failing before that makes it ask again.
    if (before.due > 0) yield* settle.pipe(Effect.timeout("10 minutes"), Effect.provideContext(yield* jobs.contextEffect));
    return { owed: before.due, next: before.next };
  });
  const Wake = HttpRouter.add("POST", "/wake", Effect.gen(function* () {
    // Neon strips this header from anyone else's request.
    if ((yield* HttpServerRequest.HttpServerRequest).headers["x-neon-trigger-invocation-id"] === undefined) return HttpServerResponse.empty({ status: 404 });
    return yield* Effect.flatMap(wake, HttpServerResponse.json).pipe(Effect.orDie);
  }));
  const app = HttpRouter.toWebHandler(Layer.mergeAll(Connection, Wake).pipe(Layer.provide(RecordsLive), Layer.provide(Pages), Layer.provide(Database)), { disableLogger: true });
  // The answers on their way, counted until their last byte.
  let open = 0;
  const fetch = async (request: Request): Promise<Response> => {
    open++;
    try {
      const answer = await withoutSessions((r) => app.handler(r))(request);
      if (answer.body === null) { open--; return answer; }
      return new Response(answer.body.pipeThrough(new TransformStream({ flush: () => { open--; } })), answer);
    } catch (e) { open--; throw e; }
  };
  /** Hands the jobs to another copy at once, and gives the answers on their way three of the five seconds there are. */
  const stop = async () => {
    const handedOver = Promise.all([jobs.dispose(), look.dispose()]);
    for (const t = Date.now(); open > 0 && Date.now() - t < 3000;) await new Promise((ok) => setTimeout(ok, 20));
    await Promise.all([handedOver, app.dispose()]);
  };
  return { fetch, jobs, stop };
};

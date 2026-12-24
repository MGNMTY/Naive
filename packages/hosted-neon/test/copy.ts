// One copy of the function, as Neon would run it: its own process, a port it prints, five seconds after SIGINT. It runs one made-up
// job, with two acts on the outside world (a table that counts how often each was asked for), a wait for a person and a wait for a time.
//   node copy.ts      DIE=before-pay | after-pay | saved-pay kills it at that point, once per job (KILLS counts them)
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { Effect, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import * as Activity from "effect/workflow/Activity";
import * as DurableClock from "effect/workflow/DurableClock";
import * as DurableDeferred from "effect/workflow/DurableDeferred";
import * as Workflow from "effect/workflow/Workflow";
import { serve } from "../src/function.ts";

const Approval = DurableDeferred.make("approval", { success: Schema.String });
const Job = Workflow.make("Job", { payload: { id: Schema.String }, success: Schema.String, idempotencyKey: (p) => p.id });

const world = (what: string, key: string) => Effect.flatMap(SqlClient.SqlClient, (sql) => what === "act"
  ? sql`insert into world.act (key) values (${key}) on conflict (key) do update set asked = act.asked + 1`
  : sql`insert into world.point (key) values (${key}) on conflict do nothing returning key`).pipe(Effect.orDie);
/** Kills this process at the named point, the first time any copy reaches it for this job. */
const point = (id: string, name: string) => (process.env["DIE"] ?? "").split(",").includes(name)
  ? Effect.flatMap(world("point", `${id}:${name}`), (first) => first.length === 0 ? Effect.void : Effect.andThen(Effect.sync(() => process.kill(process.pid, "SIGKILL")), Effect.never))
  : Effect.void;

const step = (id: string, name: string) => Activity.make({ name, success: Schema.String, execute: Effect.gen(function* () {
  yield* point(id, `before-${name}`);
  yield* world("act", `${id}:${name}`);
  yield* point(id, `after-${name}`);
  yield* Effect.sleep(Number(process.env["SLOW"] ?? 0));
  return name;
}) }).pipe(Effect.andThen(point(id, `saved-${name}`)));

const JobLive = Job.toLayer(Effect.fnUntraced(function* ({ id }) {
  yield* step(id, "draft");
  yield* step(id, "email");
  const who = yield* DurableDeferred.await(Approval);
  yield* step(id, "pay");
  yield* DurableClock.sleep({ name: "a while", duration: Number(process.env["WAIT"] ?? 1500), inMemoryThreshold: 0 });
  yield* step(id, "record");
  return `approved by ${who}`;
}));

const here = serve({ jobs: JobLive as Parameters<typeof serve>[0]["jobs"], engine: { ...(process.env["ADDRESS"] ? { address: process.env["ADDRESS"] } : {}), ...(process.env["LOCK_EXPIRES"] ? { lockExpires: Number(process.env["LOCK_EXPIRES"]) } : {}) } });
const app = async (r: Request): Promise<Response> => {
  const url = new URL(r.url), id = url.searchParams.get("id") ?? "";
  if (url.pathname === "/start") { await here.jobs.runPromise(Job.execute({ id }, { discard: true })); return new Response("started"); }
  if (url.pathname === "/approve") {
    await here.jobs.runPromise(Effect.flatMap(Job.executionId({ id }), (executionId) => DurableDeferred.succeed(Approval, { token: DurableDeferred.tokenFromExecutionId(Approval, { workflow: Job, executionId }), value: "Ada" })));
    return new Response("approved");
  }
  if (url.pathname === "/result") return Response.json(await here.jobs.runPromise(Effect.flatMap(Job.executionId({ id }), (executionId) => Job.poll(executionId))));
  return here.fetch(r);
};

const server = createServer(async (req, res) => {
  try {
    const body = req.method === "GET" || req.method === "HEAD" ? undefined : Readable.toWeb(req) as ReadableStream;
    const answer = await app(new Request(`http://copy${req.url}`, { method: req.method!, headers: req.headers as Record<string, string>, ...(body ? { body, duplex: "half" } : {}) } as RequestInit));
    res.writeHead(answer.status, Object.fromEntries(answer.headers));
    if (answer.body) for await (const part of answer.body) res.write(part);
    res.end();
  } catch (e) { res.writeHead(500).end(String(e)); }
});
server.listen(0, "127.0.0.1", () => { const at = server.address(); console.log(`port ${typeof at === "object" ? at?.port : ""}`); });
process.once("SIGINT", async () => { const t = Date.now(); await here.stop(); console.log(`stopped in ${Date.now() - t} ms`); process.exit(0); });

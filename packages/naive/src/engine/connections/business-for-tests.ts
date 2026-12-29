// What the tests of the connections share: a fresh copy of Magnanimity on a real Postgres, with the stand-in for Nango and
// Gmail behind its port. Every person and address in it is a test one.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { PgClient } from "@effect/sql-pg";
import { ConfigProvider, Effect, Layer, ManagedRuntime, Redacted, Result, Tracer } from "effect";
import { HttpClient } from "effect/http";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { Records, RecordsLive, type Session } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { draftMail, GMAIL, type Mail, permitMail, sendMail as sendTo } from "./gmail.ts";
import { nangoOver } from "./nango.ts";
import { GUEST, OWNER, standIn } from "./nango-for-tests.ts";
import { Connections, ConnectionsLive } from "./port.ts";

export const KEY = "test-only-nango-key";
/** Sends to the one address the business has for this mail. */
export const sendMail = (who: Session, connection: string, name: string, to = GUEST) => sendTo(who, connection, name, Effect.succeed(to));
export const HELLO: Mail = { to: GUEST, subject: "A test – invitation", words: "Hello test guest,\nmay I ask you three questions?" };

const pg = await startPostgres();
after(() => { pg.stop(); });
let made = 0;
export type Has = Layer.Success<typeof ConnectionsLive> | Layer.Success<typeof RecordsLive> | SqlClient.SqlClient;
/** A fresh Magnanimity with a founder, a co-founder, and each one's AI. */
const business = async () => {
  const database = await pg.database(), b = `test-magnanimity-${++made}`, nango = standIn(), spans: Tracer.Span[] = [];
  await pg.sql(database, Effect.andThen(makeTables, found({
    business: { id: b, name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] }, helper: { "*": ["read", "write"] } }, gated: [],
    people: [["test-founder", "founder"], ["test-cofounder", "founder"], ["test-helper", "helper"]].map(([id, role]) => ({ id: id!, name: `Test person ${id}`, role: role!, key: `${b}-${id}`, aiKey: `${b}-${id}-ai` })),
  })).pipe(Effect.provide(NodeFs)));
  const live = ConnectionsLive.pipe(Layer.provide(nangoOver.pipe(Layer.provide(Layer.succeed(HttpClient.HttpClient, nango.client)))), Layer.provideMerge(RecordsLive), Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", database)), maxConnections: 8 })), Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromEnv({ env: { NANGO_API_KEY: KEY } }))));
  const app = ManagedRuntime.make(live);
  const tracer = Tracer.make({ span: (o) => { const x = new Tracer.NativeSpan(o); spans.push(x); return x; } });
  const run = <A, E>(work: Effect.Effect<A, E, Has>) => app.runPromise(Effect.result(work).pipe(Effect.withTracer(tracer)));
  const ok = async <A, E>(work: Effect.Effect<A, E, Has>): Promise<A> => { const r = await run(work); if (Result.isFailure(r)) throw new Error(`failed: ${JSON.stringify(r.failure)} ${String((r.failure as Error).message)}`); return r.success; };
  /** The refusal's rule, or the kind of the error. */
  const no = async <A, E>(work: Effect.Effect<A, E, Has>): Promise<string> => { const r = await run(work); assert.ok(Result.isFailure(r), "expected a no"); const e = r.failure as { _tag: string; rule?: string; person?: boolean }; return e.rule ?? (e._tag === "Unclear" && e.person ? "a person looks" : e._tag); };
  const as = (key: string) => ok(Effect.flatMap(Records, (r) => r.connect(`${b}-${key}`)));
  const who = await as("test-founder"), port = await ok(Connections);
  const sql = <A = Record<string, unknown>>(q: string) => pg.sql(database, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A & object>(q)));
  const connect = async (w: Session = who, address = OWNER) => { const { connection } = await ok(port.askToSignIn(w, GMAIL)); nango.signsIn(address); assert.equal((await ok(port.signedIn(w, GMAIL, connection))).is, "connected"); return connection; };
  /** Time passes, so a call that left can no longer land. */
  const later = (by: string) => sql(`update outside_call set at = at - interval '${by}', lands_by = lands_by - interval '${by}'`);
  const status = async (c: string) => (await ok(Effect.flatMap(Records, (r) => r.list(who, "connection")))).find((x) => x.id === c)?.value["status"];
  const state = async (key: string) => (await sql<{ state: string }>(`select state from outside_call where key = '${key}' order by n`)).map((r) => r.state).join(" ");
  const ready = async (name = "invite/one") => { const c = await connect(), seen = await ok(draftMail(who, c, name, HELLO)); await ok(permitMail(who, c, name, seen.covers)); return c; };
  return { b, database, nango, spans, app, run, ok, no, as, who, port, sql, connect, later, status, state, ready };
};
export type Business = Awaited<ReturnType<typeof business>>;
export const on = (name: string, body: (_b: Business) => Promise<void>) => test(name, async () => { const b = await business(); try { await body(b); } finally { await b.app.dispose(); } });

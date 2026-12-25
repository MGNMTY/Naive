// The twelve things about Naive that only Neon can prove. Each stays "not run" until it really ran there.
//   node packages/naive/src/store/postgres/on-neon-test.ts [--json] [N1 N2 ...]       says what is not run, or runs it
//   node packages/naive/src/store/postgres/on-neon-test.ts --rehearse [N1 N2 ...]     the same bodies on a local Postgres
// It reads NAIVE_NEON_URL, NAIVE_NEON_POOLED_URL, NEON_API_KEY, NEON_PROJECT_ID and NEON_BRANCH_ID (../README.md says what each
// is). It makes and drops databases and roles, stops the compute and makes branches, so it refuses a server that is not empty.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as NodeRuntime from "@effect/platform-node-shared/NodeRuntime";
import { PgClient } from "@effect/sql-pg";
import { Cause, Clock, Config, ConfigProvider, Console, Deferred, type Duration, Effect, Exit, Fiber, Layer, Redacted, Result, Schedule, Schema, type Scope } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";
import * as Reactivity from "effect/reactivity/Reactivity";
import * as SqlClient from "effect/sql/SqlClient";
import { Activity, DurableClock, Workflow } from "effect/workflow";
import { NodeFs, VentureFs } from "../../core/effect/fs.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { draftMail, GMAIL, permitMail, sendMail } from "../../engine/connections/gmail.ts";
import { nangoOver } from "../../engine/connections/nango.ts";
import { GUEST, standIn } from "../../engine/connections/nango-for-tests.ts";
import { Connections, ConnectionsLive } from "../../engine/connections/port.ts";
import { onPostgres } from "../../engine/program/postgres-keeper.ts";
import { answerTo, openQuestions } from "../../engine/program/questions.ts";
import { programLayer, runProgram } from "../../engine/program/run.ts";
import { program as external } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import { makeInterviewTables } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent.ts";
import { runMain } from "../../core/effect/run.ts";
import { makePageTables } from "../../interfaces/page/tables.ts";
import { signedInWith } from "../../interfaces/signed-in.ts";
import { engine, JobsDatabase, owed } from "./jobs.ts";
import { cleaner, Needs, openPlace, type Place, rows, scratch, settings, type Settings, whyOf, wordsOf } from "./neon-for-tests.ts";
import { Records, RecordsLive } from "./records.ts";

export type State = "not-run" | "passed" | "failed" | "rehearsed";
export type Told = { readonly id: string; readonly says: string; readonly state: State; readonly why: string };
type Here = Place & { readonly database: string };
type Trial = {
  readonly id: string; readonly says: string;
  /** What it needs beside the direct address. */
  readonly needs: readonly ("pooled" | "control")[];
  /** The piece of Naive that is not there yet. Until it is, the test can hold only in part, and never passes. */
  readonly missing?: string;
  /** Fails when what it says is not true, and gives back what it saw, with what Naive was seen to lack for all of it to hold. */
  readonly work: (_at: Here) => Effect.Effect<string | { readonly saw: string; readonly lacks: string }, unknown, Scope.Scope>;
};

const NEEDS = { pooled: "NAIVE_NEON_POOLED_URL", control: "NEON_API_KEY, NEON_PROJECT_ID and NEON_BRANCH_ID" } as const;
const file = fileURLToPath(import.meta.url), here = fileURLToPath(new URL(".", import.meta.url)), source = fileURLToPath(new URL("../../", import.meta.url));

/** Naive's records as its app reaches them, over the direct address unless told otherwise. */
const app = (url: Redacted.Redacted, maxConnections = 6) => RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url, maxConnections, connectTimeout: "15 seconds" })));
type App = Layer.Success<ReturnType<typeof app>>;
/** Statements in one transaction, signed in with a key. Gives the rows of the last one. */
const as = <A extends object = Record<string, unknown>>(key: string, ...statements: readonly string[]): Effect.Effect<readonly A[], unknown, App> => Effect.gen(function* () {
  const records = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* records.connect(key);
  return yield* records.as(who, Effect.gen(function* () {
    let got: readonly A[] = [];
    for (const s of statements) got = yield* sql.unsafe<A>(s);
    return got;
  }));
});
const change = (type: string, id: string, from: number, value: object): string => `select change('${type}', '${id}', ${from}, '${JSON.stringify(value)}'::json, '[]', null)`;
const guest = (id: string, address: string): readonly string[] => [change("contact", id, 0, { customer_type: "test", found_through: "introduced" }), `insert into contact_detail (business, contact, kind, value) values (here(), '${id}', 'name', 'TEST guest of ${id}'), (here(), '${id}', 'email', '${address}')`];
const planned = (id: string, contact: string, purpose: string) => change("outreach", id, 0, { contact, channel: "email", direction: "out", purpose, status: "waiting-for-yes" });

/** A founder's connected mailbox at the stand-in for Nango and Gmail, and one mail drafted and allowed. `held` waits at Gmail once the mail was sent there. */
const mailbox = (url: Redacted.Redacted, held?: { readonly there: Deferred.Deferred<void>; readonly go: Deferred.Deferred<void> }) => {
  const nango = standIn(), line = HttpClient.make((request, address) => nango.client.execute(request).pipe(
    Effect.tap(() => held && address.pathname.endsWith("/tools/send-draft/calls") ? Effect.andThen(Deferred.succeed(held.there, undefined), Deferred.await(held.go)) : Effect.void)));
  const layer = ConnectionsLive.pipe(Layer.provide(nangoOver.pipe(Layer.provide(Layer.succeed(HttpClient.HttpClient, line)))), Layer.provideMerge(app(url)), Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromEnv({ env: { NANGO_API_KEY: "test-only-nango-key" } }))));
  const ready = Effect.gen(function* () {
    const port = yield* Connections, who = yield* (yield* Records).connect("founder"), { connection } = yield* port.askToSignIn(who, GMAIL);
    nango.signsIn();
    yield* port.signedIn(who, GMAIL, connection);
    yield* as("founder", ...guest("p-1", GUEST), planned("o-1", "p-1", "invite"));
    const seen = yield* draftMail(who, connection, "o-1", { to: GUEST, subject: "A test invitation", words: "Hello test guest." });
    yield* permitMail(who, connection, "o-1", seen.covers);
    return { who, connection };
  });
  return { nango, layer, ready };
};

/** A job in steps, each of which writes down that it ran. With `sleeps`, it rests on the database's own clock after the first. */
const Job = Workflow.make("naive-neon-test/job", { payload: { name: Schema.String, steps: Schema.Number, sleeps: Schema.Boolean }, idempotencyKey: (x) => x.name, success: Schema.String });
const jobs = (url: Redacted.Redacted) => Job.toLayer(Effect.fnUntraced(function* (o) {
  for (let n = 1; n <= o.steps; n++) {
    yield* Activity.make({ name: `step ${n}`, execute: Effect.gen(function* () {
      yield* rows(url, `insert into jobs.did values ('${o.name}', ${n})`);
      yield* Effect.sleep("250 millis");
    }).pipe(Effect.orDie) });
    if (o.sleeps && n === 1) yield* DurableClock.sleep({ name: "a while", duration: WHILE, inMemoryThreshold: 0 });
  }
  return "finished";
})).pipe(Layer.provideMerge(engine()), Layer.provideMerge(JobsDatabase), Layer.provide(ConfigProvider.layer(ConfigProvider.fromEnv({ env: { NAIVE_JOBS_URL: Redacted.value(url) } }))));
const WHILE = "2 seconds";
const steps = (at: Here, job: string) => rows<{ n: number; times: number }>(at.url("owner", at.database), `select n, count(*)::int as times from jobs.did where job = '${job}' group by n order by n`);
const canCount = (at: Here) => Effect.forEach(["create table jobs.did (job text not null, n int not null)", "grant select, insert on jobs.did to naive_jobs"], (q) => rows(at.url("owner", at.database), q), { discard: true });
const until = <A, R>(at: Here, what: string, look: Effect.Effect<A, unknown, R>, fits: (_a: A) => boolean) => look.pipe(
  Effect.repeat({ until: fits, schedule: Schedule.spaced("100 millis") }), Effect.timeoutOrElse({ duration: at.neon ? "1 minute" : "6 seconds", orElse: () => Effect.die(new assert.AssertionError({ message: `it did not come to this in time: ${what}` })) }));

/** Another process, killed when the scope closes, and what it wrote. */
const child = (args: readonly string[], env: Readonly<Record<string, string>>, script = file) => Effect.acquireRelease(Effect.sync(() => {
  const p = spawn(process.execPath, [script, ...args], { env: { ...process.env, NODE_TEST_CONTEXT: undefined, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  let words = ""; for (const s of [p.stdout, p.stderr]) s.on("data", (b) => { words += String(b); });
  return { p, ended: new Promise<{ code: number | null; words: string }>((done) => p.on("close", (code) => { done({ code, words }); })) };
}), ({ p }) => Effect.sync(() => p.kill("SIGKILL")));

const details = (contact: string) => `select value from contact_detail where contact = '${contact}' order by kind`;
const controlOf = (at: Here) => at.control ? Effect.succeed(at.control) : Effect.fail(new Needs({ message: NEEDS.control }));

const trials: readonly Trial[] = [
  { id: "N1", says: "A run waiting on a person goes on after the database slept", needs: ["control"], work: Effect.fnUntraced(function* (at) {
    const control = yield* controlOf(at), files = yield* VentureFs, dir = yield* Effect.acquireRelease(files.makeTempDirectory("naive-on-neon-"), (d) => Effect.ignore(files.remove(d)));
    yield* files.writeText(`${dir}/naive.config.json`, "{}");
    const env = ConfigProvider.layer(ConfigProvider.fromEnv({ env: { NAIVE_JOBS_URL: Redacted.value(at.url("naive_jobs", at.database)) } }));
    /** One process of Naive's: its engine starts and ends with it. */
    const naive = <A, E>(work: Effect.Effect<A, E, Layer.Success<ReturnType<typeof programLayer>>>) => onPostgres("founder", () => work.pipe(
      Effect.provide(programLayer(external, dir, { model: ModelFake(() => assert.fail("no model is called before a person has said what is missing")) }, engine().pipe(Layer.provide(JobsDatabase), Layer.orDie))))).pipe(Effect.provide(env));
    const asked = Effect.map(openQuestions(dir), (qs) => qs.find((q) => q.asks.kind === "confirm" && q.asks.record.id === "strategy/problem"));
    return yield* Effect.gen(function* () {
      const first = yield* naive(Effect.gen(function* () { const { run, outcome } = yield* runProgram(external, dir); return { run, outcome, q: yield* asked }; }));
      assert.equal(first.outcome, "waiting"); assert.ok(first.q, "the run asks a person for the problem");
      const woke = yield* control.sleep;
      const after = yield* naive(Effect.gen(function* () {
        const q = yield* asked;
        assert.equal(q?.code, first.q!.code, "the same question is there after the sleep");
        assert.ok(q!.asks.kind === "confirm");
        const fill = Object.fromEntries((q!.asks.fill ?? []).map((k) => [k, k === "jobs" ? ["TEST job"] : k === "primary" ? true : `TEST ${k}`]));
        const { run } = yield* runProgram(external, dir, { answer: answerTo(q!, { answer: "confirm", fill }, "test-founder") });
        return { run, still: yield* asked };
      }));
      yield* woke;
      assert.equal(after.run, first.run, "it is the same run"); assert.equal(after.still, undefined, "the question was answered");
      assert.equal((yield* rows(at.url("owner", at.database), "select 1 from version where type <> 'request'")).length, 1, "the answer is kept once");
      return "asked, slept, answered, and the same run went on";
    }).pipe(Effect.provide(app(at.url("naive_app", at.database))));
  }, (work) => work.pipe(Effect.provide(NodeFs))) },

  { id: "N2", says: "A mail being sent when the database stops is never sent twice", needs: ["control"], work: Effect.fnUntraced(function* (at) {
    const control = yield* controlOf(at), there = yield* Deferred.make<void>(), go = yield* Deferred.make<void>(), m = mailbox(at.url("naive_app", at.database), { there, go });
    return yield* Effect.gen(function* () {
      const { who, connection } = yield* m.ready, sending = yield* Effect.forkChild(Effect.exit(sendMail(who, connection, "o-1")));
      yield* Deferred.await(there).pipe(Effect.timeout("10 seconds"));
      const woke = yield* control.sleep;
      yield* Deferred.succeed(go, undefined);
      const first = yield* Fiber.join(sending);
      // While the first may still arrive, a second asker waits for it, for minutes, and must not send its own.
      const again = yield* Effect.exit(sendMail(who, connection, "o-1").pipe(Effect.timeout("2 seconds")));
      yield* woke;
      yield* rows(at.url("owner", at.database), "update call set at = at - interval '4 minutes', lands_by = lands_by - interval '4 minutes'");
      const last = yield* Effect.exit(sendMail(who, connection, "o-1"));
      assert.equal(m.nango.calls("send-draft").length, 1, "Gmail was asked to send it once"); assert.equal(m.nango.sent.length, 1);
      assert.ok(Exit.isSuccess(last), "nobody knows any more whether the mail left");
      assert.equal(last.value.mail, m.nango.sent[0]!.id);
      assert.deepEqual(yield* rows(at.url("owner", at.database), "select status from outreach where id = 'o-1'"), [{ status: "sent" }]);
      return `one mail, asked for three times; as the database stopped the sender was told ${Exit.isSuccess(first) ? "it was sent" : `"${whyOf(first.cause)}"`}, and right after ${Exit.isSuccess(again) ? "that it was sent" : `"${whyOf(again.cause)}"`}`;
    }).pipe(Effect.provide(m.layer));
  }) },

  { id: "N3", says: "Who is asking never leaks between people on shared connections", needs: ["pooled"], work: Effect.fnUntraced(function* (at) {
    const url = (at.pooled ?? at.url)("naive_app", at.database), turns = 240;
    const look = "select me() as me, here() as business, through() as via, pg_backend_pid() as pid, (select json_agg(value) from contact_detail where kind = 'name') as names";
    type Seen = { readonly me: string | null; readonly business: string | null; readonly via: string | null; readonly pid: number; readonly names: readonly string[] | null };
    const askers = {
      founder: { me: "test-founder", business: "test-business", via: null, names: ["TEST guest of p-1"] }, "their-ai": { me: "test-founder", business: "test-business", via: "their AI", names: null },
      outsider: { me: "test-outsider", business: "test-other", via: null, names: ["TEST guest of p-2"] }, nobody: { me: null, business: null, via: null, names: null },
    } as const, kinds = Object.keys(askers) as (keyof typeof askers)[];
    return yield* Effect.gen(function* () {
      yield* as("founder", ...guest("p-1", "test-one@example.com")); yield* as("outsider", ...guest("p-2", "test-two@example.com"));
      const sql = yield* SqlClient.SqlClient;
      const got = yield* Effect.forEach(Array.from({ length: turns }, (_, i) => kinds[i % kinds.length]!), (kind) => (kind === "nobody" ? sql.withTransaction(sql.unsafe<Seen>(look)) : as<Seen>(kind, look)).pipe(Effect.map((r) => ({ kind, seen: r[0]! }))), { concurrency: "unbounded" });
      const served = new Map<number, Set<string>>();
      for (const { kind, seen: { pid, ...seen } } of got) { assert.deepEqual(seen, askers[kind], `what ${kind} was told`); served.set(pid, (served.get(pid) ?? new Set()).add(kind)); }
      const shared = [...served.values()].filter((k) => k.size > 1).length;
      assert.ok(shared > 0, "no connection was shared, so nothing was shown");
      return `${turns} turns over ${served.size} connections of the database, ${shared} of them shared by several askers`;
    }).pipe(Effect.provide(app(url, at.pooled ? 40 : 4)));
  }) },

  { id: "N4", says: "The job engine works on the direct address, and says so clearly when given the pooled one", needs: ["pooled"], work: Effect.fnUntraced(function* (at) {
    yield* canCount(at);
    const run = (url: Redacted.Redacted, name: string) => Job.execute({ name, steps: 2, sleeps: false }).pipe(Effect.timeoutOrElse({ duration: "20 seconds", orElse: () => Effect.die(new assert.AssertionError({ message: "the engine neither worked nor said why in 20 seconds" })) }), Effect.andThen((did) => Effect.map(owed, (o) => ({ did, due: o.due }))), Effect.provide(jobs(url)));
    assert.deepEqual(yield* run(at.url("naive_jobs", at.database), "direct"), { did: "finished", due: 0 });
    assert.deepEqual(yield* steps(at, "direct"), [{ n: 1, times: 1 }, { n: 2, times: 1 }]);
    if (!at.pooled) return "a job was done over the direct address. The pooled half was not looked at, because only Neon has that address";
    const pooled = yield* Effect.exit(run(at.pooled("naive_jobs", at.database), "pooled"));
    assert.ok(Exit.isFailure(pooled), "the engine works on the pooled address, where its locks do not hold");
    // Neon's own words are "unsupported startup parameter in options ... Please use unpooled connection" (https://neon.com/docs/connect/connection-errors).
    assert.match(whyOf(pooled.cause), /pool/i, "it does not say that the address is the wrong one");
    return `done over the direct address, and over the pooled one it says: ${whyOf(pooled.cause)}`;
  }) },

  // A trigger may deliver twice and out of order (https://neon.com/docs/compute/functions/triggers/overview).
  { id: "N5", says: "A scheduled trigger that fires twice, or out of order, reminds once", needs: [], missing: "the program that a Neon Function Trigger starts to send a reminder, deployed. Nothing in Naive plans a reminder, and no rule of the tables refuses a second reminder under another id or an older one after a newer", work: Effect.fnUntraced(function* (at) {
    return yield* Effect.gen(function* () {
      yield* as("founder", ...guest("p-1", GUEST), planned("o-1", "p-1", "invite"));
      const deliver = Effect.result(as("their-ai", planned("o-1-remind", "p-1", "remind")));
      const both = yield* Effect.all([deliver, deliver], { concurrency: 2 });
      assert.equal(both.filter(Result.isSuccess).length, 1, "one delivery of two was taken");
      assert.ok(Result.isFailure(yield* deliver), "nor is a later one");
      assert.equal((yield* rows(at.url("owner", at.database), "select 1 from version where type = 'outreach' and id = 'o-1-remind'")).length, 1);
      return "one reminder with one id is planned once, however often it is asked for";
    }).pipe(Effect.provide(app(at.url("naive_app", at.database))));
  }) },

  { id: "N6", says: "A trigger wakes a stopped job when the database was asleep", needs: ["control"], missing: "the function that a Neon schedule calls to go on with the jobs that are due, deployed", work: Effect.fnUntraced(function* (at) {
    yield* canCount(at);
    const control = yield* controlOf(at), url = at.url("naive_jobs", at.database);
    yield* Effect.gen(function* () {
      yield* Job.execute({ name: "rests", steps: 2, sleeps: true }, { discard: true });
      yield* until(at, "the job rests until a time to come", owed, (o) => o.next !== null);
    }).pipe(Effect.provide(jobs(url)));
    const woke = yield* control.sleep;
    yield* Effect.sleep(WHILE);
    assert.deepEqual(yield* steps(at, "rests"), [{ n: 1, times: 1 }], "nothing goes on while no copy runs");
    yield* woke;
    yield* until(at, "the next copy finished the job", steps(at, "rests"), (s) => s.length === 2).pipe(Effect.provide(jobs(url)));
    assert.deepEqual(yield* steps(at, "rests"), [{ n: 1, times: 1 }, { n: 2, times: 1 }]);
    return "a job that rested was finished by the next copy to start, which this test started and no schedule did";
  }) },

  // A function has to begin its answer within 15 minutes, and is killed five seconds after it is told to stop (https://neon.com/docs/compute/functions/reference/runtime-limits).
  { id: "N7", says: "Work goes on after Neon stops our function at its time limit", needs: [], missing: "a function of Naive's that runs jobs, deployed, to give a run longer than 15 minutes to", work: Effect.fnUntraced(function* (at) {
    yield* canCount(at);
    const copy = child(["copy"], { NAIVE_JOBS_URL: Redacted.value(at.url("naive_jobs", at.database)) });
    const first = yield* copy;
    yield* until(at, "the first copy began its third step", steps(at, "long"), (s) => s.length >= 3);
    first.p.kill("SIGKILL"); yield* Effect.promise(() => first.ended);
    const had = (yield* steps(at, "long")).length;
    assert.ok(had < STEPS, "the first copy was finished before it was stopped");
    const second = yield* copy;
    yield* until(at, "the second copy finished the job", steps(at, "long"), (s) => s.length === STEPS);
    assert.equal((yield* Effect.promise(() => second.ended)).code, 0);
    const did = yield* steps(at, "long");
    assert.deepEqual(did.map((s) => s.n), Array.from({ length: STEPS }, (_, i) => i + 1));
    assert.deepEqual(did.filter((s) => s.n !== had && s.times !== 1), [], "only the step that was cut off may run twice");
    return `a copy was killed at step ${had} of ${STEPS}, and the next one went on from there`;
  }) },

  { id: "N8", says: "A person deleted before a restore is still deleted after it", needs: ["control"], missing: "a list of deletions kept outside the database, and the step that replays it after a restore. Naive's only trace of a deletion, do_not_contact, goes back with the restore", work: Effect.fnUntraced(function* (at) {
    yield* as("founder", ...guest("p-1", GUEST)).pipe(Effect.provide(app(at.url("naive_app", at.database))));
    const control = yield* controlOf(at), branch = yield* control.branch(at.database), before = yield* branch.mark;
    /** Every look is over a new connection, because a restore cuts the old ones. */
    const say = <A extends object = Record<string, unknown>>(...q: readonly string[]) => Effect.suspend(() => as<A>("founder", ...q).pipe(Effect.provide(app(branch.url("naive_app", at.database), 1))));
    const outside = ["p-1"];
    yield* say(`select forget('${outside[0]}')`);
    assert.deepEqual(yield* say(details("p-1")), [], "deleting takes the details out");
    yield* branch.restore(before);
    assert.equal((yield* say(details("p-1"))).length, 2, "the restore brought them back, or nothing was restored");
    for (const code of outside) yield* say(`select forget('${code}')`);
    assert.deepEqual(yield* say(details("p-1")), [], "replaying the deletion takes them out again");
    const back = yield* Effect.exit(say(change("contact", "p-9", 0, { customer_type: "test", found_through: "introduced" }), `insert into contact_detail (business, contact, kind, value) values (here(), 'p-9', 'email', '${GUEST}')`));
    assert.ok(Exit.isFailure(back) && /not to be contacted/.test(whyOf(back.cause)), "and the address is refused under a new code");
    return "the restore brought the person back, and replaying the deletion, from a list this test kept, took them out again";
  }) },

  { id: "N9", says: "An old branch does not keep a deleted person's details", needs: ["control"], missing: "the step of a deletion that removes every branch made before it", work: Effect.fnUntraced(function* (at) {
    const founder = <A extends object = Record<string, unknown>>(url: Redacted.Redacted, ...q: readonly string[]) => as<A>("founder", ...q).pipe(Effect.provide(app(url, 1))), parent = at.url("naive_app", at.database);
    yield* founder(parent, ...guest("p-1", GUEST));
    const control = yield* controlOf(at), branch = yield* control.branch(at.database), old = branch.url("naive_app", at.database);
    yield* founder(parent, "select forget('p-1')");
    assert.deepEqual(yield* founder(parent, details("p-1")), [], "the parent does not hold them any more");
    assert.equal((yield* founder(old, details("p-1"))).length, 2, "the old branch still does, which is why it has to go");
    yield* branch.remove;
    assert.equal(yield* branch.there, false, "the branch is gone");
    assert.ok(Exit.isFailure(yield* Effect.exit(founder(old, details("p-1")))), "and nobody can connect to it");
    return "the old branch kept the details until it was removed, which this test did and nothing in Naive does";
  }) },

  { id: "N10", says: "Our tables, roles and row rights load on Neon's Postgres 18 with Neon's owner role", needs: [], work: Effect.fnUntraced(function* (at) {
    if (at.neon && at.version < 180000) return yield* new Needs({ message: `a Neon project on Postgres 18, and this one is on ${Math.floor(at.version / 10000)}` });
    const owner = at.url("owner", at.database), all = readdirSync(source, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".sql")).toSorted(), named = (end: string) => all.filter((f) => f.endsWith(end));
    // The first five are in every database of these tests.
    const known = [...named("postgres/tables.sql"), ...named("postgres/connections.sql"), ...named("page/page.sql"), ...all.filter((f) => /1\.1\.2-.*\/(tables|consent)\.sql$/.test(f)), ...named("postgres/erase.sql"), ...named("1.1.2-survey-market-and-determine-customer-needs-and-wants/questions.sql")];
    assert.deepEqual(known.toSorted(), all, "a .sql file was added that this test does not load");
    yield* rows(owner, `do $x$ begin\n${readFileSync(`${here}erase.sql`, "utf8")}\nend $x$`);
    const [me] = yield* rows<{ is: boolean }>(owner, "select rolsuper as is from pg_roles where rolname = current_user");
    if (at.neon) assert.equal(me!.is, false, "the owner is no superuser");
    // A role made in Neon's console joins neon_superuser and reads every row past the rights, so ours are made with SQL (https://neon.com/docs/manage/roles).
    assert.deepEqual(yield* rows(owner, "select rolname from pg_roles r where rolname like 'naive\\_%' and (rolsuper or rolbypassrls or rolcreaterole or rolcreatedb or pg_has_role(r.oid, 'pg_read_all_data', 'member') or pg_has_role(r.oid, 'pg_write_all_data', 'member'))"), [], "none of the app's roles gets past the row rights");
    assert.deepEqual(yield* rows(owner, "select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and not c.relrowsecurity"), [], "every table has row rights");
    const questions = readFileSync(`${source}${known.at(-1)!}`, "utf8").split("\n").filter((l) => !l.startsWith("\\echo")).join("\n").replace(/--.*/g, "").split(";").map((q) => q.trim()).filter(Boolean);
    for (const q of questions) yield* as("founder", q).pipe(Effect.provide(app(at.url("naive_app", at.database), 1)));
    yield* Effect.addFinalizer(() => Effect.ignore(rows(owner, "drop role if exists naive_rights_owner")));
    const run = yield* child([], { NAIVE_OWNER_URL: Redacted.value(owner), NAIVE_ROLES_PASSWORD: Redacted.value(at.rolesPassword) }, `${here}rights-test.ts`);
    yield* Effect.addFinalizer(() => Effect.ignore(rows(owner, `drop database if exists naive_rights_${run.p.pid} with (force)`)));
    const { code, words } = yield* Effect.promise(() => run.ended), last = words.trim().split("\n").at(-1) ?? "";
    assert.equal(code, 0, `rights-test.ts: ${words.split("\n").filter((l) => !l.startsWith("pass")).join(" ").slice(0, 1500)}`);
    return `${all.length} .sql files load on Postgres ${Math.floor(at.version / 10000)}${me!.is ? ", with a superuser as owner" : ""}, and rights-test.ts says: ${last}`;
  }) },

  { id: "N11", says: "A send is still quick with the real distance between function and database", needs: [], missing: "a function of Naive's, deployed beside the database, for this to be started in. From any other machine the distance is another one", work: Effect.fnUntraced(function* (at) {
    const m = mailbox(at.url("naive_app", at.database));
    return yield* Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient, { who, connection } = yield* m.ready;
      const time = <A, E, R>(work: Effect.Effect<A, E, R>) => Effect.gen(function* () { const from = yield* Clock.currentTimeMillis; yield* work; return (yield* Clock.currentTimeMillis) - from; });
      const trip = (yield* Effect.forEach(Array.from({ length: 9 }), () => time(sql`select 1`))).toSorted((a, b) => a - b)[4]!;
      const sent = yield* time(sendMail(who, connection, "o-1"));
      assert.equal(m.nango.sent.length, 1);
      assert.ok(sent < QUICK, `the send took ${sent} ms with a mailbox that answers at once, and ${QUICK} ms is the most that is quick`);
      return `the send took ${sent} ms with a mailbox that answers at once, over a round trip to the database of ${trip} ms`;
    }).pipe(Effect.provide(m.layer));
  }) },

  // Neon's smallest compute takes 112 connections, some of them kept for Neon (https://neon.com/docs/connect/connection-pooling).
  { id: "N12", says: "Too many connections give a clear refusal and lose nothing", needs: [], work: Effect.fnUntraced(function* (at) {
    const owner = at.url("owner", at.database), url = at.url("naive_app", at.database), [size] = yield* rows<{ most: number }>(owner, "select current_setting('max_connections')::int as most");
    if (size!.most > 500) return yield* new Needs({ message: `a compute of the smallest size: this one takes ${size!.most} connections, too many to open from here` });
    const write = (id: string) => as("founder", change("contact", id, 0, { customer_type: "test", found_through: "introduced" })), taken: string[] = [];
    const told = yield* Effect.gen(function* () {
      yield* write("p-1"); taken.push("p-1");
      return yield* Effect.scoped(Effect.gen(function* () {
        const open = Effect.result(PgClient.makeClient({ url, connectTimeout: "15 seconds" }).pipe(Effect.flatMap((c) => c`select 1`)));
        const opened = yield* Effect.forEach(Array.from({ length: size!.most + 5 }), () => open, { concurrency: 10 });
        // One that is turned away holds a place for a moment, so its neighbour can be turned away too early. The server is full once five in a row are refused.
        for (let row = 0, left = 50; row < 5 && left > 0; left--) {
          yield* Effect.sleep("50 millis");
          const one = yield* open;
          opened.push(one); row = Result.isFailure(one) ? row + 1 : 0;
        }
        const refused = opened.filter(Result.isFailure);
        assert.ok(refused.length > 0, `all ${opened.length} connections were taken`);
        yield* write("p-2"); taken.push("p-2");
        const late = yield* Effect.exit(write("p-3").pipe(Effect.provide(Layer.fresh(app(url, 1)))));
        assert.ok(Exit.isFailure(late), "a new copy of the app got a connection when there was none");
        for (const words of [whyOf(late.cause), ...refused.map((r) => wordsOf(r.failure))]) assert.match(words, CLEAR, "the refusal does not say why");
        const door = yield* Effect.scoped(Effect.flatMap(child(["door"], { NAIVE_DATABASE_URL: Redacted.value(url) }), (c) => Effect.promise(() => c.ended)));
        return { open: opened.length - refused.length, words: whyOf(late.cause), door: door.words.trim() };
      }));
    }).pipe(Effect.provide(app(url, 1)), Effect.provide(Reactivity.layer));
    // What was refused goes through when it is asked for again, and nothing that was taken is missing.
    yield* write("p-3").pipe(Effect.provide(app(url, 1)), Effect.retry({ times: 20, schedule: Schedule.spaced("250 millis") })); taken.push("p-3");
    assert.deepEqual((yield* rows<{ id: string }>(owner, "select id from version where type = 'contact' order by id")).map((r) => r.id), taken, "what was taken is there, once");
    const saw = `after ${told.open} connections the database said "${told.words}", what was open went on, and what was refused went through later`;
    return CLEAR.test(told.door) ? saw : { saw, lacks: `Naive's own words to a person to give the reason. They were "${told.door}"` };
  }) },
];
const STEPS = 6;
const CLEAR = /connection slots|too many (clients|connections)/;
/** The longest a person should wait on our part of a send. It is this test's own number: nothing in Naive names one yet. */
const QUICK = 2000;

/** Runs the tests that can run and says of every one how it stands. `spoil` breaks a rule in one test's own database, to see it fail (./on-neon-rehearsal-test.ts). */
export const check = Effect.fn("on-neon")(function* (o: { readonly settings: Settings; readonly rehearse: boolean; readonly only: readonly string[]; readonly spoil?: Readonly<Record<string, readonly string[]>>; /** Told at once, also when the run is cut short. */ readonly patience?: Duration.Input; readonly warn: (_words: string) => Effect.Effect<void> }) {
  const chosen = trials.filter((t) => o.only.length === 0 || o.only.includes(t.id)), told: Told[] = [], trouble: string[] = [];
  let clean = cleaner(o.settings);
  const warn = (words: string) => Effect.suspend(() => { trouble.push(clean(words)); return o.warn(clean(words)); });
  const all = (why: string) => chosen.map((t): Told => ({ id: t.id, says: t.says, state: "not-run", why }));
  if (!o.settings.direct) return { told: all("no address: NAIVE_NEON_URL is not set"), trouble, code: 0 };
  const ran = yield* Effect.scoped(Effect.gen(function* () {
    const { place, first } = yield* openPlace(o.settings, o.rehearse, warn);
    clean = cleaner(o.settings, [place.rolesPassword]);
    for (const t of chosen) {
      const say = (state: State, why: string) => told.push({ id: t.id, says: t.says, state, why: clean(why) });
      const unset = o.rehearse ? [] : t.needs.filter((n) => !place[n]).map((n) => NEEDS[n]), needs = [...(unset.length ? [`set ${unset.join(", and ")}`] : []), ...(t.missing ? [t.missing] : [])].join("; ");
      if (unset.length) { say("not-run", `needs: ${needs}`); continue; }
      const end = yield* Effect.exit(Effect.scoped(Effect.gen(function* () {
        const database = yield* scratch(place, first, Effect.andThen(makeInterviewTables, makePageTables), o.spoil?.[t.id] ?? []);
        return yield* t.work({ ...place, database });
      })).pipe(Effect.timeout(o.patience ?? (o.rehearse ? "40 seconds" : "6 minutes"))));
      if (Exit.isSuccess(end)) {
        const { saw, lacks } = typeof end.value === "string" ? { saw: end.value, lacks: t.missing } : end.value;
        say(o.rehearse ? "rehearsed" : lacks ? "not-run" : "passed", lacks ? `${saw}. Needs: ${lacks}` : saw);
      } else { const e = Cause.squash(end.cause); say(e instanceof Needs ? "not-run" : "failed", e instanceof Needs ? `needs: ${e.message}` : wordsOf(e)); }
    }
  })).pipe(Effect.exit);
  if (Exit.isFailure(ran)) {
    const why = clean(whyOf(ran.cause));
    yield* warn(why);
    for (const t of all(why)) if (!told.some((x) => x.id === t.id)) told.push(t);
  }
  // An address was given, so somebody expects an answer: none at all is not a good end.
  const some = told.some((t) => t.state === "passed" || t.state === "rehearsed");
  return { told, trouble, code: some && trouble.length === 0 && !told.some((t) => t.state === "failed") ? 0 : 1 };
});

export const summary = (told: readonly Told[]): string => {
  const n = (s: State) => told.filter((t) => t.state === s).length, rehearsed = n("rehearsed");
  return `${n("passed")} passed, ${n("failed")} failed, ${n("not-run") + rehearsed} not run${rehearsed ? ` (${rehearsed} of them only rehearsed on this machine, which proves nothing about Neon)` : ""}`;
};

const command = Effect.gen(function* () {
  const args = process.argv.slice(2), flags = args.filter((a) => a.startsWith("--")), only = args.filter((a) => !a.startsWith("--")).map((a) => a.toUpperCase());
  const odd = [...flags.filter((f) => f !== "--json" && f !== "--rehearse"), ...only.filter((id) => !trials.some((t) => t.id === id))];
  if (odd.length) { yield* Console.error(`not known: ${odd.join(", ")}`); process.exitCode = 2; return; }
  const { told, trouble, code } = yield* check({ settings: yield* settings, rehearse: flags.includes("--rehearse"), only, warn: Console.error });
  if (flags.includes("--json")) yield* Console.log(JSON.stringify(told, null, 2));
  else {
    // One reason that holds for all of them is said once.
    const one = new Set(told.map((t) => t.why)).size === 1 ? told[0]!.why : null;
    for (const t of told) yield* Console.log(`${t.id.padEnd(4)} ${t.state.replace("-", " ").padEnd(9)}  ${t.says}${one === null ? `\n       ${t.why.replaceAll("\n", " ")}` : ""}`);
    if (one !== null && !trouble.includes(one)) yield* Console.log(one);
    yield* Console.log(summary(told));
  }
  process.exitCode = code;
});

/** One copy of a function that runs jobs: it is stopped from outside, or ends when the job is done. */
const copy = Effect.gen(function* () {
  yield* Job.execute({ name: "long", steps: STEPS, sleeps: false }).pipe(Effect.provide(jobs(yield* Config.Redacted("NAIVE_JOBS_URL"))));
});

if (import.meta.url === `file://${process.argv[1]}`) {
  // `door` is a command of Naive's that finds no connection left, so what a person reads then is known.
  if (process.argv[2] === "door") { await runMain(signedInWith(Redacted.make("founder"), () => Effect.void)); process.exit(); }
  NodeRuntime.runMain(process.argv[2] === "copy" ? copy : command.pipe(Effect.provide(FetchHttpClient.layer)));
}

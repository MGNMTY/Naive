// The real process 1.1.1 kept on a real Postgres (../../../../engine/program/postgres-keeper.ts): it starts from an empty business, waits on what
// only a person can say, and goes on in another program after the first one is gone. Every run is a program of its own, so
// nothing but the database carries over. The business is Magnanimity on its first day; everybody but the test person who
// answers, and every word they say, is made up here and marked so.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../../../core/effect/fs.ts";
import { runPromise } from "../../../../core/effect/run.ts";
import { program as external } from "./program.ts";
import { makeJobTables } from "../../../../store/postgres/jobs.ts";
import { found, makeTables } from "../../../../store/postgres/tables.ts";
import { signedIn, signOut } from "../../../../interfaces/signed-in.ts";
import { answerTo, openQuestions } from "../../../../engine/program/questions.ts";
import { type Started, startRun } from "../../../../engine/program/start.ts";
import "../../../../router/router.ts";

const me = fileURLToPath(import.meta.url);
const FOUNDER = "test-key-founder", AI = "test-key-founders-ai", STRANGER = "test-key-stranger", CO = "test-key-co-founder";

/** One program at work: `start` or `ask` or `answer <code> <json>`, as whoever holds the key. Prints what came of it. */
const child = async ([key, does, code, fill]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = key;
  const say = (v: unknown): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    // No model is called before a person has said what is missing, so none is given an answer here.
    const saved = {}, questions = Effect.map(openQuestions(dir), (qs) => qs.map((q) => ({ code: q.code, run: q.run, about: q.asks.kind === "confirm" ? q.asks.record.id : null, fill: q.asks.kind === "confirm" ? q.asks.fill : [], back: q.asks.kind === "confirm" ? q.asks.record.back ?? null : null })));
    const tell = Effect.fnUntraced(function* (ran: Started) { say(ran.kind === "under-way" ? { refused: ran.why } : { outcome: ran.trace.outcome, run: ran.trace.run, questions: yield* questions }); });
    if (does === "ask") return say({ questions: yield* questions });
    if (does === "start") return yield* tell(yield* startRun(external, dir, { saved }));
    const q = (yield* openQuestions(dir)).find((x) => x.code === code);
    if (!q) return say({ refused: `no question ${code}` });
    return yield* tell(yield* startRun(external, dir, { saved, answer: answerTo(q, { answer: "confirm", fill: JSON.parse(fill!) as Record<string, unknown> }, who.person) }));
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};
type Said = { readonly refused?: string; readonly outcome?: string; readonly run?: string; readonly questions?: readonly { readonly code: string; readonly run: string; readonly about: string | null; readonly fill: readonly string[]; readonly back: string | null }[] };

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });

/** Magnanimity on an empty database of its own, and a folder that holds nothing, to see that nothing is written there. */
const business = async (more: { readonly co?: boolean } = {}) => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-on-postgres-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" },
    people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER, aiKey: AI }, { id: "test-bookkeeper", name: "Test Bookkeeper", role: "bookkeeper", key: STRANGER }, ...(more.co ? [{ id: "test-co-founder", name: "Test Co-founder", role: "founder", key: CO }] : [])],
    rights: { founder: { "*": ["read", "write", "approve"] }, bookkeeper: { invoice: ["read", "write"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const begin = (...args: readonly string[]) => {
    const p = spawn(process.execPath, [me, "child", ...args], { env: { ...process.env, NODE_TEST_CONTEXT: undefined, NAIVE_TEST_DIR: dir, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db) }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (b) => { out += String(b); }); p.stderr.on("data", (b) => { err += String(b); });
    return { kill: () => p.kill("SIGKILL"), said: new Promise<Said>((done, fail) => p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { fail(new Error(`it said nothing: ${err.slice(-2000)}`)); } })) };
  };
  const rows = <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q)));
  /** Ends every connection to the database, and with `shut` lets no new one in. */
  const cut = async (shut: boolean) => {
    await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe(`alter database ${db} allow_connections ${!shut}`)));
    await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (s) => s`select pg_terminate_backend(pid) from pg_stat_activity where datname = ${db}`));
  };
  return { cut, dir, begin, does: (...args: readonly string[]) => begin(...args).said, rows };
};
/** Words for every field a question wants. TEST ONLY. */
const words = (fill: readonly string[], tag = ""): string => JSON.stringify(Object.fromEntries(fill.map((k) => [k, k === "jobs" ? [`TEST ONLY ${k}${tag}`] : k === "primary" ? true : `TEST ONLY ${k}${tag}`])));

describe("process 1.1.1 on Postgres", { concurrency: 2 }, () => {
  test("it waits on what is missing, and another program finds the same questions of the same run", async () => {
    const b = await business(), first = await b.does(FOUNDER, "start");
    assert.equal(first.outcome, "waiting", JSON.stringify(first));
    assert.ok(first.questions!.some((q) => q.about === "strategy/problem"), JSON.stringify(first.questions));
    assert.deepEqual((await b.does(FOUNDER, "ask")).questions, first.questions);
    const again = await b.does(FOUNDER, "start");
    assert.equal(again.run, first.run);
    assert.deepEqual(readdirSync(b.dir).filter((f) => f !== "naive.config.json"), [], "nothing was written in the folder");
  });

  test("a person's answer is their own record, and the run goes on from it in another program", async () => {
    const b = await business(), first = await b.does(FOUNDER, "start"), q = first.questions!.find((x) => x.about === "strategy/problem")!;
    const got = await b.does(FOUNDER, "answer", q.code, words(q.fill));
    assert.equal(got.run, first.run, JSON.stringify(got));
    assert.ok(!got.questions!.some((x) => x.about === "strategy/problem"), JSON.stringify(got.questions));
    const kept = await b.rows<{ type: string; person: string; via: string | null }>("select type, person, via from version where type <> 'request'");
    assert.deepEqual(kept.map((k) => [k.person, k.via]), [["test-person", null]]);
  });

  test("the founder's AI cannot answer for them, and nothing is written", async () => {
    const b = await business(), first = await b.does(FOUNDER, "start"), q = first.questions!.find((x) => x.about === "strategy/problem")!;
    const got = await b.does(AI, "answer", q.code, words(q.fill));
    assert.match(got.questions?.find((x) => x.about === "strategy/problem")?.back ?? got.refused ?? "", /is not who is signed in here/, JSON.stringify(got));
    assert.equal((await b.rows("select 1 from version where type <> 'request'")).length, 0);
  });

  test("somebody who may not read what the run reads sees no question of it", async () => {
    const b = await business();
    await b.does(FOUNDER, "start");
    assert.deepEqual((await b.does(STRANGER, "ask")).questions, []);
    assert.match((await b.does("a-key-nobody-has", "ask")).refused ?? "", /key is not known/);
  });

  test("two founders answer one question at once: one answer counts, and the other is told", async () => {
    const b = await business({ co: true }), first = await b.does(FOUNDER, "start"), q = first.questions!.find((x) => x.about === "strategy/problem")!;
    const both = await Promise.all([b.does(FOUNDER, "answer", q.code, words(q.fill, " one")), b.does(CO, "answer", q.code, words(q.fill, " two"))]);
    assert.equal(both.filter((x) => x.refused === undefined).length, 1, JSON.stringify(both));
    assert.equal((await b.rows("select 1 from version where type = 'validation-problem' or type = 'problem'")).length, 1);
  });

  test("a program killed at ten moments of an answer leaves one record each time, and the next goes on", async (t) => {
    const whole = await business(), asked = (await whole.does(FOUNDER, "start")).questions!.find((x) => x.about === "strategy/problem")!, from = performance.now();
    await whole.does(FOUNDER, "answer", asked.code, words(asked.fill));
    // The moments are spread over how long one answer takes here, and the last is after it.
    const long = performance.now() - from, left: string[] = [];
    const once = async (part: number): Promise<void> => {
      const b = await business(), first = await b.does(FOUNDER, "start"), q = first.questions!.find((x) => x.about === "strategy/problem")!;
      const dying = b.begin(FOUNDER, "answer", q.code, words(q.fill)), timer = setTimeout(() => dying.kill(), long * part), when = `killed at ${part} of an answer`;
      await dying.said.catch(() => null);
      clearTimeout(timer);
      const had = (await b.rows("select 1 from version where type <> 'request'")).length;
      let now = await b.does(FOUNDER, "start");
      const still = now.questions?.find((x) => x.about === "strategy/problem");
      left.push(`${part}: ${had ? "the record was in" : "no record yet"}, ${still ? "asked again" : "went on"}`);
      if (still) now = await b.does(FOUNDER, "answer", still.code, words(still.fill));
      assert.equal(now.run, first.run, `${when}: ${JSON.stringify(now)}`);
      assert.ok(!now.questions!.some((x) => x.about === "strategy/problem"), `${when}: ${JSON.stringify(now)}`);
      assert.equal((await b.rows("select 1 from version where type <> 'request'")).length, 1, when);
    };
    for (const pair of [[0.3, 0.4], [0.5, 0.6], [0.65, 0.7], [0.75, 0.8], [0.9, 1]]) await Promise.all(pair.map(once));
    t.diagnostic(left.join("; "));
  });

  for (const shut of [false, true]) test(`the database ${shut ? "goes away" : "drops every connection"} in the middle of an answer: the program ends by itself, and the next goes on with one record`, async (t) => {
    const ends: string[] = [];
    await Promise.all([600, 1100, 1700, 2400].map(async (ms) => {
      const b = await business(), first = await b.does(FOUNDER, "start"), q = first.questions!.find((x) => x.about === "strategy/problem")!, from = performance.now();
      const cutOff = b.begin(FOUNDER, "answer", q.code, words(q.fill));
      setTimeout(() => { void b.cut(shut); }, ms);
      const late = setTimeout(() => { ends.push(`${ms}: HUNG`); cutOff.kill(); }, 45_000), got = await cutOff.said.catch((e: unknown): Said => ({ refused: `CRASHED ${String(e).slice(0, 300)}` }));
      clearTimeout(late);
      ends.push(`${ms}: ${Math.round((performance.now() - from) / 1000)} s, ${got.refused ?? got.outcome}`);
      if (shut) await b.cut(false);
      let now = await b.does(FOUNDER, "start");
      const still = now.questions?.find((x) => x.about === "strategy/problem");
      if (still) now = await b.does(FOUNDER, "answer", still.code, words(still.fill));
      assert.equal(now.run, first.run, JSON.stringify(now));
      assert.equal((await b.rows("select 1 from version where type <> 'request'")).length, 1);
    }));
    t.diagnostic(ends.join(" | "));
    assert.ok(ends.every((e) => /(waiting|Try again in a moment)$/.test(e)), ends.join(" | "));
  });
});

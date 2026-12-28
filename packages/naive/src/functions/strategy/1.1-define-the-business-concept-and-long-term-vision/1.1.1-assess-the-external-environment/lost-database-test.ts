// The database goes away while a person's answer is being kept, at each stage of the work and not at a guessed moment: a
// stage is one more row the job engine or the records have. Whoever asked is told within a quarter of a minute, the answer
// is kept once, and the next program goes on with the same run. Real programs on a real Postgres. TEST ONLY words.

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
    let out = "", err = "", told = 0;
    p.stdout.on("data", (b) => { out += String(b); told ||= performance.now(); }); p.stderr.on("data", (b) => { err += String(b); });
    // `told` is when the asker heard, which is what the quarter of a minute is about; `said` ends when the program is gone.
    return { kill: () => p.kill("SIGKILL"), told: () => told, said: new Promise<Said>((done, fail) => p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { fail(new Error(`it said nothing: ${err.slice(-2000)}`)); } })) };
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

/** How many rows the work has left so far. */
const ROWS = "select ((select count(*) from jobs.cluster_messages) + (select count(*) from jobs.cluster_replies) + (select count(*) from version))::int as n";
const STAGES = [1, 2, 3, 4, 5, 6, 7, 8];

describe("process 1.1.1 when its database goes away", () => {
  for (const shut of [false, true]) test(shut ? "it goes away and stays away" : "it drops every connection and is there again", async (t) => {
    const ends: string[] = [];
    const once = async (stage: number): Promise<void> => {
      const b = await business(), first = await b.does(FOUNDER, "start"), q = first.questions!.find((x) => x.about === "strategy/problem")!;
      const rows = async () => (await b.rows<{ n: number }>(ROWS))[0]!.n, before = await rows();
      const working = b.begin(FOUNDER, "answer", q.code, words(q.fill));
      let over = false;
      const ended = working.said.finally(() => { over = true; });
      while (!over && (await rows()) < before + stage) await new Promise((r) => setTimeout(r, 5));
      const cutAt = performance.now();
      if (!over) await b.cut(shut);
      const late = setTimeout(() => working.kill(), 40_000), got = await ended;
      clearTimeout(late);
      const secs = (at: number) => Math.round((at - cutAt) / 1000), took = secs(performance.now()), heard = working.told() ? secs(working.told()) : took;
      ends.push(`stage ${stage}: told in ${heard} s, gone in ${took} s, ${got.refused ?? got.outcome}`);
      assert.match(got.refused ?? got.outcome ?? "", /^(waiting|Naive cannot reach its records now.*Try again in a moment)$/, ends.at(-1));
      assert.ok(heard <= 15, ends.at(-1));
      assert.ok(took <= 30, ends.at(-1));
      if (shut) await b.cut(false);
      let now = await b.does(FOUNDER, "start");
      const still = now.questions?.find((x) => x.about === "strategy/problem");
      if (still) now = await b.does(FOUNDER, "answer", still.code, words(still.fill));
      assert.equal(now.run, first.run, `stage ${stage}: ${JSON.stringify(now)}`);
      assert.deepEqual(await b.rows("select n, person, via from version where type <> 'request'"), [{ n: 1, person: "test-person", via: null }], `stage ${stage}`);
    };
    for (const four of [STAGES.slice(0, 4), STAGES.slice(4)]) await Promise.all(four.map(once));
    t.diagnostic(ends.join(" | "));
  });
});

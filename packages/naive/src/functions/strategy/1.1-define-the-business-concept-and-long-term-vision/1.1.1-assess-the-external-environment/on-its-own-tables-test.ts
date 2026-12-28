// The real process 1.1.1, on a real Postgres, writing into the record tables its own schemas make
// (../../../../store/postgres/shape/README.md): the founder answers, the records are kept, and what is true now can be
// asked of real columns in SQL. The business is Magnanimity on its first day; the test person and every word they say
// are made up here and marked so. No model is called: nothing is asked of one before a person has spoken.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/on-its-own-tables-test.ts
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../../../core/effect/fs.ts";
import { runPromise } from "../../../../core/effect/run.ts";
import { answerTo, openQuestions } from "../../../../engine/program/questions.ts";
import { startRun } from "../../../../engine/program/start.ts";
import { makeJobTables } from "../../../../store/postgres/jobs.ts";
import { found, makeRecordTables, makeTables } from "../../../../store/postgres/tables.ts";
import { startPostgres } from "../../../../store/postgres/postgres-for-tests.ts";
import { signedIn, signOut } from "../../../../interfaces/signed-in.ts";
import { program as external } from "./program.ts";
import "../../../../router/router.ts";

type Row = Record<string, unknown>;
const FOUNDER = "test-key-founder";
const pg = await startPostgres();
const db = await pg.database();
const dir = mkdtempSync(join(tmpdir(), "naive-own-tables-"));
writeFileSync(join(dir, "naive.config.json"), "{}");
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" },
  people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
process.env["NAIVE_TEST_DIR"] = dir;
process.env["NAIVE_DATABASE_URL"] = pg.url("naive_app", db);
process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
process.env["NAIVE_KEY"] = FOUNDER;

const rows = (q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<Row>(q)));
/** Words for every field a question wants. TEST ONLY. */
const words = (fill: readonly string[]): Record<string, unknown> =>
  Object.fromEntries(fill.map((k) => [k, k === "jobs" ? ["TEST ONLY jobs"] : k === "primary" ? true : k === "updated" ? "2026-12-25" : `TEST ONLY ${k}`]));

/** Starts the run, then answers every question it puts, up to a few rounds. */
const walk = async (): Promise<readonly string[]> => {
  const said: string[] = [];
  await runPromise(signedIn((at) => Effect.gen(function* () {
    const ran = yield* startRun(external, at, { saved: {} });
    said.push(ran.kind === "under-way" ? `refused: ${ran.why}` : `outcome: ${ran.trace.outcome}`);
    for (let round = 0; round < 6; round++) {
      const open = yield* openQuestions(at);
      const q = open.find((x) => x.asks.kind === "confirm");
      if (!q || q.asks.kind !== "confirm") break;
      const next = yield* startRun(external, at, { saved: {}, answer: answerTo(q, { answer: "confirm", fill: words(q.asks.fill) }, "test-person") });
      said.push(`${q.asks.record.id}: ${next.kind === "under-way" ? `refused: ${next.why}` : next.trace.outcome}`);
    }
  })).pipe(Effect.catch((e) => Effect.sync(() => { said.push(`refused: ${e.message}`); }))));
  await signOut();
  return said;
};

const said = await walk();
for (const line of said) console.log(`      ${line}`);

const kept = await rows("select set_config('naive.engine', 'yes', true) as _, type, count(*)::int as versions from version group by 2 order by 2");
const tables = await rows(`select c.relname as name, (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from %I', c.relname), false, true, '')))[1]::text::int as rows
  from pg_class c join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'public' and c.relkind = 'r' and c.relname not in ('version','rests_on','draft','answer','run','task_done','document','business','person','member','role_right','gated','access','seal','taken_back','erased')`);
const filled = tables.filter((t) => Number(t.rows) > 0);

const cases: readonly (readonly [string, boolean, string])[] = [
  ["the run gets as far as a question only a person can answer", said.length > 0 && !said[0]?.startsWith("refused"), said.join(" | ")],
  ["the founder's answers are kept as versions", kept.some((k) => Number(k.versions) > 0), JSON.stringify(kept.map((k) => `${k.type} ${k.versions}`))],
  ["and each one is a row in its own table, not a blob", filled.length > 0, `tables with rows: ${filled.map((t) => `${t.name} ${t.rows}`).join(", ") || "none"}`],
  ["a question about what is true now is answered on real columns", await rows("select who from icp limit 1").then((r) => typeof r[0]?.who === "string", () => false), "icp.who should hold the founder's words"],
];

let held = 0;
for (const [says, ok, why] of cases) { if (ok) { held += 1; console.log(`pass  ${says}`); } else console.log(`FAIL  ${says}\n      ${why}`); }
console.log(`${held} of ${cases.length} hold`);
console.log(`what the run left behind: ${filled.map((t) => `${t.name} ${t.rows}`).join(", ") || "nothing"}`);
// The rows themselves, so a person can see real columns rather than take the count on trust.
for (const t of filled) {
  const cols = await rows(`select string_agg(column_name, ', ' order by ordinal_position) as names from information_schema.columns where table_name = '${t.name}' and column_name not in ('business', 'known', 'rest')`);
  const some = await rows(`select * from ${t.name} limit 2`);
  console.log(`
${t.name} (${cols[0]?.names})`);
  for (const r of some) console.log(`  ${JSON.stringify(r, (_k, v: unknown) => typeof v === "bigint" ? Number(v) : v)}`);
}
await pg.stop();
if (held !== cases.length) process.exitCode = 1;

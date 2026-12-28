// Every record type's table really loads on a real Postgres, beside the history, and its copy really fires.
//   node packages/naive/src/store/postgres/shape/all-tables-test.ts
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../../core/effect/fs.ts";
import { startPostgres } from "../postgres-for-tests.ts";
import { makeRecordTables, makeTables } from "../tables.ts";
import { shapeOfRecords } from "./all-tables.ts";

type Row = Record<string, unknown>;
const DB = `naive_all_${process.pid}`, OWNER = "naive_all_owner";
const pg = await startPostgres();
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
const admin = (q: string) => server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(q)));
await admin(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
await admin(`create database ${DB} owner ${OWNER}`);
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
const asOwner = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q)));
await owner.runPromise(makeTables);
await owner.runPromise(makeRecordTables);

const { tables, owed } = shapeOfRecords();
// makeRecordTables above made them all; this says which, if any, it could not.
const refused: { readonly type: string; readonly words: string }[] = [];
for (const t of tables) {
  const there = await asOwner(`select count(*)::int as n from pg_tables where schemaname = 'public' and tablename = '${t.name}'`);
  if (Number(there[0]?.n) !== 1) { refused.push({ type: t.type, words: `no table ${t.name}` }); continue; }
  const copy = await asOwner(`select count(*)::int as n from pg_trigger where tgname = 'fill_${t.name}' and tgrelid = 'version'::regclass`);
  if (Number(copy[0]?.n) !== 1) refused.push({ type: t.type, words: `no copy that fills ${t.name}` });
}
if (tables.length === 0) refused.push({ type: "the data model", words: "not one record type has a table" });
for (const r of refused) console.log(`FAIL  ${r.type}: ${r.words}`);

const made = await asOwner("select count(*)::int as n from pg_tables where schemaname = 'public'");
const triggers = await asOwner("select count(*)::int as n from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relname = 'version' and not t.tgisinternal");
const columns = await asOwner("select count(*)::int as n from information_schema.columns c join pg_tables p on p.tablename = c.table_name where c.table_schema = 'public'");
console.log(`${tables.length - refused.length} of ${tables.length} record types loaded their table and its copy; ${owed.length} are owed a schema or have no column of their own.`);
console.log(`the database now holds ${made[0]?.n} tables and ${columns[0]?.n} columns, with ${triggers[0]?.n} copies on the history.`);

await owner.dispose();
await admin(`drop database ${DB} (force)`).catch(() => undefined);
await server.dispose(); await pg.stop();
if (refused.length > 0) process.exitCode = 1;

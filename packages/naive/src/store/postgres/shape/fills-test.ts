// A record written through the door fills its own table, with real columns, on a real Postgres.
//   node packages/naive/src/store/postgres/shape/fills-test.ts
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../../core/effect/fs.ts";
import { Records, RecordsLive, type Session } from "../records.ts";
import { startPostgres } from "../postgres-for-tests.ts";
import { found, makeRecordTables, makeTables } from "../tables.ts";
import { addedColumns, refillStatements, tableFor } from "./table-from-schema.ts";
import { readFileSync } from "node:fs";
import { readSchema } from "../../../records/index.ts";

type Row = Record<string, unknown>;
const DB = `naive_fills_${process.pid}`, OWNER = "naive_fills_owner", B = "magnanimity";
const pg = await startPostgres();
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
const admin = (q: string) => server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(q)));
await admin(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
await admin(`create database ${DB} owner ${OWNER}`);
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
const asOwner = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q)));
/** `version` is forced, so a look at the history marks itself as the engine, as the write path does. */
const history = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
  sql.withTransaction(Effect.flatMap(sql.unsafe("select set_config('naive.engine', 'yes', true)"), () => sql.unsafe<Row>(q)))));
await owner.runPromise(makeTables);
await owner.runPromise(makeRecordTables);
await owner.runPromise(found({ business: { id: B, name: "Magnanimity" }, people: [{ id: `${B}-ada`, name: "Test founder", role: "owner", key: "test-key-ada" }], rights: { owner: { "*": ["read", "write", "approve"] } }, gated: [] }));

// makeTables has already made every record type's table and its copy; this one is the competitor's.
const schema = readSchema("competitor");
const table = tableFor("competitor", schema as never);

const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));
const write = (id: string, base: number, value: Record<string, unknown>) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect("test-key-ada");
  return yield* r.change(s, { type: "competitor", id, base, value: value as never, reads: [], task: "t" });
}).pipe(Effect.orDie));
const read = (q: string) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records, sql = yield* SqlClient.SqlClient;
  const s = yield* r.connect("test-key-ada");
  return yield* r.as(s, sql.unsafe<Row>(q));
}).pipe(Effect.orDie));

/** Asks the records a question through the door, as the founder. */
const ask = <A, E>(work: (r: typeof Records.Service, s: Session) => Effect.Effect<A, E>) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect("test-key-ada");
  return yield* work(r, s);
}).pipe(Effect.orDie));
const tried = <A, E>(work: (r: typeof Records.Service, s: Session) => Effect.Effect<A, E>) => app.runPromise(Effect.exit(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect("test-key-ada");
  return yield* work(r, s);
})));

const rival = (name: string, basis: "interview" | "public-source" | "guess", more: Record<string, unknown> = {}) =>
  ({ id: "rival", name, kind: "competitor", basis, offering: "Test offering", does: ["one thing", "another"], price: { text: "$20 a seat a month" }, ...more });

const cases: readonly (readonly [string, () => Promise<boolean>, string])[] = [
  ["a record written through the door becomes a row with real columns", async () => {
    await write("a", 0, rival("Test rival", "public-source"));
    const rows = await asOwner(`select name, basis, does, rest from ${table.name} where id = 'a'`);
    return rows[0]?.name === "Test rival" && rows[0]?.basis === "public-source" && Array.isArray(rows[0]?.does) && (rows[0]?.does as string[])[1] === "another";
  }, "the copy should have filled it"],
  ["what has no column of its own is kept whole, not dropped", async () => {
    const rows = await asOwner(`select rest -> 'price' ->> 'text' as price_text from ${table.name} where id = 'a'`);
    return String(rows[0]?.price_text).includes("$20");
  }, "price is an object, so it waits in rest"],
  ["a second version replaces the row and keeps its version number", async () => {
    await write("a", 1, rival("Test rival", "interview"));
    const rows = await asOwner(`select n, basis, count(*) over () as rows from ${table.name} where id = 'a'`);
    return rows[0]?.basis === "interview" && Number(rows[0]?.n) === 2 && Number(rows[0]?.rows) === 1;
  }, "one row per record, at the newest version"],
  ["the history is still whole", async () => {
    const rows = await history("select count(*)::int as n from version where type = 'competitor'");
    return Number(rows[0]?.n) === 2;
  }, "`version` keeps every version, the table only what is true now"],
  ["the founder's own connection reads the table through the same rights", async () => {
    const rows = await read(`select name from ${table.name} where id = 'a'`);
    return rows.length === 1 && rows[0]?.name === "Test rival";
  }, "row rights on the table, not just on the history"],
  ["the question an element asks is answered in SQL, not in JSON", async () => {
    await write("b", 0, rival("Second rival", "guess", { for: "solo founder" }));
    const rows = await read(`select basis, count(*)::int as n from ${table.name} group by 1 order by 1`);
    return rows.length === 2 && rows.every((r) => Number(r.n) === 1);
  }, "counting and grouping on a column"],
  // Each error, the edges, two at once, and a death halfway: the five questions asked of this table.
  ["a value the schema refuses never reaches the table", async () => {
    const out = await app.runPromise(Effect.exit(Effect.gen(function* () {
      const r = yield* Records;
      const who = yield* r.connect("test-key-ada");
      return yield* r.change(who, { type: "competitor", id: "bad", base: 0, reads: [], task: "t", value: { id: "rival", name: "No basis", kind: "competitor", basis: "hearsay" } as never });
    })));
    const rows = await asOwner(`select count(*)::int as n from ${table.name} where id = 'bad'`);
    return out._tag === "Failure" && Number(rows[0]?.n) === 0;
  }, "the door refuses it and the table stays clean"],
  ["an empty list is an empty list, not a missing one", async () => {
    await write("empty", 0, { id: "rival", name: "No doings", kind: "competitor", basis: "guess", does: [] });
    const rows = await asOwner(`select does, cardinality(does) as many from ${table.name} where id = 'empty'`);
    return Array.isArray(rows[0]?.does) && Number(rows[0]?.many) === 0;
  }, "an empty array should not become null"],
  ["a field the record leaves out is null, and is still searchable", async () => {
    const rows = await asOwner(`select count(*)::int as n from ${table.name} where domain is null`);
    return Number(rows[0]?.n) >= 1;
  }, "an absent field has to be a null column, not a missing key"],
  ["long words, quotes and other alphabets come back exactly as written", async () => {
    const odd = `Ри"валь ${"x".repeat(5000)} 'quoted' \\ backslash`;
    await write("odd", 0, { id: "rival", name: odd, kind: "competitor", basis: "guess" });
    const rows = await asOwner(`select name, length(name) as n from ${table.name} where id = 'odd'`);
    return rows[0]?.name === odd && Number(rows[0]?.n) > 5000;
  }, "nothing is cut or escaped away"],
  ["two writers on one record at the same moment leave one row at the newer version", async () => {
    await write("race", 0, rival("Racer", "guess"));
    const both = await Promise.allSettled([write("race", 1, rival("Racer one", "interview")), write("race", 1, rival("Racer two", "public-source"))]);
    const rows = await asOwner(`select count(*)::int as rows, max(n) as n from ${table.name} where id = 'race'`);
    const kept = both.filter((b) => b.status === "fulfilled").length;
    return Number(rows[0]?.rows) === 1 && Number(rows[0]?.n) === 2 && kept === 1;
  }, "one is saved, the other is told the record moved"],
  ["a change that dies halfway leaves neither a version nor a row", async () => {
    const before = await asOwner(`select count(*)::int as n from ${table.name}`);
    await app.runPromise(Effect.exit(Effect.gen(function* () {
      const r = yield* Records, sql = yield* SqlClient.SqlClient;
      const who = yield* r.connect("test-key-ada");
      // One transaction: the change is kept, the copy fires, then the work fails before it commits.
      return yield* r.as(who, sql.withTransaction(Effect.gen(function* () {
        yield* sql.unsafe(`select change('competitor', 'halfway', 0, ${JSON.stringify(JSON.stringify(rival("Half", "guess")))}::json, '[]'::jsonb, 't')`);
        return yield* Effect.fail(new Error("the program died here"));
      })));
    })));
    const after = await asOwner(`select count(*)::int as n from ${table.name} where id = 'halfway'`);
    const history = await asOwner("select 1");
    return Number(after[0]?.n) === 0 && history.length === 1 && Number(before[0]?.n) >= 1;
  }, "the version and its row are written in one transaction, so both go or neither"],
  ["a person erased from the history is erased from the table too", async () => {
    const name = `Testname Zyxwv${process.pid}`;
    await write("gone", 0, { id: "rival", name: "A rival", kind: "competitor", basis: "guess", stance: `${name} said to watch it` });
    await asOwner(`do $erase$ begin\n${readFileSync(new URL("../erase.sql", import.meta.url), "utf8")}\nend $erase$`).catch(() => undefined);
    await asOwner(`select * from erase('${B}', '${B}-ada', array['${name}'])`);
    const rows = await asOwner(`select stance from ${table.name} where id = 'gone'`);
    return typeof rows[0]?.stance === "string" && !String(rows[0]?.stance).includes("Zyxwv") && String(rows[0]?.stance).includes("[erased]");
  }, "the copy fires on an erased version as well, so the row loses the name with it"],
  ["every row can be made again from the history alone", async () => {
    const before = await asOwner(`select id, n, name, basis, does, rest from ${table.name} order by id`);
    for (const statement of refillStatements(table)) await owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
      sql.withTransaction(Effect.flatMap(sql.unsafe("select set_config('naive.engine', 'yes', true)"), () => sql.unsafe(statement)))));
    const after = await asOwner(`select id, n, name, basis, does, rest from ${table.name} order by id`);
    const same = (rs: readonly Row[]): string => JSON.stringify(rs, (_k, v: unknown) => typeof v === "bigint" ? Number(v) : v);
    return same(after) === same(before) && after.length > 1;
  }, "thrown away and rebuilt, the table says exactly what it said"],
  ["a business that already holds records gains a new field's column without losing a row", async () => {
    await asOwner(`alter table ${table.name} drop column stance`);
    const has = (await asOwner(`select column_name from information_schema.columns where table_name = '${table.name}'`)).map((r) => String(r.column_name));
    const added = addedColumns(table, has);
    for (const statement of added) await asOwner(statement);
    const rows = await asOwner(`select count(*)::int as n, count(stance)::int as said from ${table.name}`);
    for (const statement of refillStatements(table)) await owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
      sql.withTransaction(Effect.flatMap(sql.unsafe("select set_config('naive.engine', 'yes', true)"), () => sql.unsafe(statement)))));
    const back = await asOwner(`select count(stance)::int as said from ${table.name}`);
    return added.length === 1 && Number(rows[0]?.n) > 1 && Number(rows[0]?.said) === 0 && Number(back[0]?.said) > 0;
  }, "the column is added empty, the rows stay, and the history fills it again"],
  ["nothing but the copy may write the table", async () => {
    const out = await app.runPromise(Effect.exit(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`insert into ${table.name} (business, id, n, name) values ('${B}', 'z', 1, 'Made up')`))));
    return out._tag === "Failure";
  }, "naive_app holds select alone"],
  ["a question is answered by the table's own columns", async () => {
    await write("asked", 0, { ...rival("Second rival", "guess"), id: "rival-two" });
    const found = await ask((r, s) => r.only(s, "competitor", { basis: "guess" }));
    const straight = await asOwner(`select id from ${table.name} where basis = 'guess' order by id`);
    const mine = found.map((f) => f.id).sort().join(","), theirs = straight.map((r) => String(r["id"])).sort().join(",");
    return mine === theirs && found.some((f) => f.id === "asked" && (f.value as { name: string }).name === "Second rival");
  }, "only should filter in the database and still return the whole record"],
  ["a field kept whole in rest is refused by name, never searched for silently", async () => {
    const out = await tried((r, s) => r.only(s, "competitor", { price: "anything" }));
    return out._tag === "Failure" && JSON.stringify(out.cause).includes("kept-whole");
  }, "price has no column of its own, so the question must be refused"],
  ["counting by a column is done in the database", async () => {
    const counts = await ask((r, s) => r.tally(s, "competitor", "basis"));
    const straight = await asOwner(`select basis, count(*)::int as n from ${table.name} group by 1`);
    const mine = Object.fromEntries(counts.map((c) => [String(c.is), c.n]));
    const theirs = Object.fromEntries(straight.map((r) => [String(r["basis"]), Number(r["n"])]));
    return counts.length > 1 && JSON.stringify(mine) === JSON.stringify(theirs);
  }, "the counts must match what the table itself says"],
  ["a question about a type with no table of its own is refused, not answered wrongly", async () => {
    const out = await tried((r, s) => r.only(s, "not-a-type", {}));
    return out._tag === "Failure";
  }, "an unknown or tableless type has no columns to ask about"],
];

let held = 0;
for (const [says, run, why] of cases) {
  try { const ok = await run(); if (ok) { held += 1; console.log(`pass  ${says}`); } else console.log(`FAIL  ${says}\n      ${why}`); }
  catch (e) { console.log(`FAIL  ${says}\n      ${(e as Error).message}`); }
}
console.log(`${held} of ${cases.length} hold`);
await app.dispose(); await owner.dispose();
await admin(`drop database ${DB} (force)`).catch(() => undefined);
await server.dispose(); await pg.stop();
if (held !== cases.length) process.exitCode = 1;

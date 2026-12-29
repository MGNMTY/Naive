// Makes the tables on an empty database (./tables.sql, with ./registered.sql, ./whose-work.sql, ./as-given.sql, ./live-after.sql and ./connections.sql), and the people and rights of a business in it.
// It runs as the database's owner. The app itself signs in as naive_app, which can do neither.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { VentureFs } from "../../core/effect/fs.ts";
import { sha256 } from "./records.ts";
import { shapeOfRecords, statementsFor } from "./shape/all-tables.ts";
import { needsExtensions } from "./shape/table-from-schema.ts";

export type Can = "read" | "write" | "approve";
export type Founding = {
  readonly business: { readonly id: string; readonly name: string };
  readonly people: readonly { readonly id: string; readonly name: string; readonly role: string; readonly key: string; readonly aiKey?: string }[];
  /** What each role may do, by record type; '*' is every type. */
  readonly rights: Readonly<Record<string, Readonly<Record<string, readonly Can[]>>>>;
  /** Record types whose every change waits for a person. */
  readonly gated: readonly string[];
};

export const makeTables = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
  // One block, so the driver takes it as one statement and a failure leaves no table behind.
  const texts = yield* Effect.forEach(["./registered.sql", "./whose-work.sql", "./as-given.sql", "./tables.sql", "./live-after.sql", "./connections.sql"], (file) => fs.readText(new URL(file, import.meta.url).pathname));
  yield* sql.unsafe(`do $tables$ begin\n${texts.join("\n")}\nend $tables$`);
  const known = yield* fs.readText(new URL("./person-moves.json", import.meta.url).pathname);
  yield* sql`insert into record_type select t.* from jsonb_populate_recordset(null::record_type, ${known}::text::jsonb -> 'types') t`;
  yield* sql`insert into lifecycle select m.* from jsonb_populate_recordset(null::lifecycle, ${known}::text::jsonb -> 'moves') m`;
});

/**
 * Beside the history, every record type's own table and the copy that fills it, worked out from the data model
 * (./shape/all-tables.ts). A reader reads these; `version` stays the one place a record is written.
 *
 * It is a step of its own, not part of makeTables, because erasing a person's details has to clear these tables' files
 * as well, and that list of tables is settled where a database is set up, not here. See ./shape/README.md.
 */
export const makeRecordTables = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  for (const extension of needsExtensions) yield* sql.unsafe(`create extension if not exists ${extension}`);
  for (const table of shapeOfRecords().tables) {
    for (const statement of statementsFor(table)) yield* sql.unsafe(statement);
    yield* sql.unsafe(`grant select on ${table.name} to naive_app`);
    yield* sql.unsafe(`alter table ${table.name} enable row level security`);
    yield* sql.unsafe(`drop policy if exists see on ${table.name}`);
    yield* sql.unsafe(`create policy see on ${table.name} for select using (business = (select here()) and (select types('read')) && array['${table.type}', '*'])`);
  }
});

export const found = Effect.fn("found")(function* (f: Founding) {
  const sql = yield* SqlClient.SqlClient, b = f.business.id;
  yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`insert into business (id, name) values (${b}, ${f.business.name})`;
    for (const [role, types] of Object.entries(f.rights)) for (const [type, cans] of Object.entries(types)) for (const can of cans) yield* sql`insert into role_right values (${b}, ${role}, ${type}, ${can})`;
    for (const type of f.gated) yield* sql`insert into gated values (${b}, ${type})`;
    for (const p of f.people) {
      yield* sql`insert into person (id, name) values (${p.id}, ${p.name}) on conflict do nothing`;
      yield* sql`insert into member (business, person, role) values (${b}, ${p.id}, ${p.role})`;
      yield* sql`insert into access values (${sha256(p.key)}, ${b}, ${p.id}, null)`;
      if (p.aiKey) yield* sql`insert into access values (${sha256(p.aiKey)}, ${b}, ${p.id}, 'their AI')`;
    }
  }));
});

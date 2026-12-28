// Makes the page's tables (./page.sql and ./sign-up.sql), beside the records'. It runs as the database's owner, once, after makeTables and makeBegin.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { VentureFs } from "../../core/effect/fs.ts";

export const makePageTables = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
  for (const file of ["./page.sql", "./sign-up.sql"]) yield* sql.unsafe(`do $tables$ begin\n${yield* fs.readText(new URL(file, import.meta.url).pathname)}\nend $tables$`);
});

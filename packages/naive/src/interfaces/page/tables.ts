// Makes the page's tables (./page.sql), beside the records'. It runs as the database's owner, once, after makeTables.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { VentureFs } from "../../core/effect/fs.ts";

export const makePageTables = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
  yield* sql.unsafe(`do $tables$ begin\n${yield* fs.readText(new URL("./page.sql", import.meta.url).pathname)}\nend $tables$`);
});

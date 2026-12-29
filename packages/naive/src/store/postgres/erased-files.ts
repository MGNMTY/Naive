// Takes what was erased (./erase.sql) out of the database's files too. Erasing writes new rows, and the old ones stay
// in the files until every table is written anew.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";

/** Writes the tables anew. It runs as the tables' owner, once the erasing has committed. */
export const emptyFiles = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  for (const table of ["version", "draft", "answer", "document"]) yield* sql.unsafe(`vacuum (full, analyze) ${table}`);
});

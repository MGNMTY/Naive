// A field may have any name a schema gives it, also one that Postgres keeps for itself, such as `right` or `is`. The words
// come from Postgres, so one that a later version adds is tried too.
//   node packages/naive/src/store/postgres/shape/column-names-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { startPostgres } from "../postgres-for-tests.ts";
import { tableFor, tableSql } from "./table-from-schema.ts";

const pg = await startPostgres(), db = await pg.database();
after(() => pg.stop());

test("a table loads with every word Postgres knows as a field", async () => {
  const words = (await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql<{ word: string }>`select word from pg_get_keywords() order by word`))).map((r) => r.word);
  assert.ok(words.includes("right"));
  const refused: string[] = [];
  for (const word of words) {
    const sql = tableSql(tableFor(`field-${word}`, { properties: { [word]: { type: "string" } } }));
    const why = await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe(sql)).pipe(Effect.as(null), Effect.catch(() => Effect.succeed(word))));
    if (why !== null) refused.push(word);
  }
  assert.deepEqual(refused, []);
});

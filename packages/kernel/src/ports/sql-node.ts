// `SqlStore` over Node's own SQLite, for tests and a laptop. It is apart from `sql.ts` because a Worker has no node:sqlite.

import { DatabaseSync } from "node:sqlite";
import { Effect, Layer } from "effect";
import { sqlFailed, type SqlRun, SqlStore } from "./sql.ts";

/** A store over the file, or over `:memory:`, closed with its layer. */
export const nodeSql = (file: string) => Layer.effect(SqlStore, Effect.gen(function* () {
  const db = yield* Effect.acquireRelease(Effect.try({ try: () => new DatabaseSync(file), catch: sqlFailed }), (d) => Effect.sync(() => d.close()));
  const run: SqlRun = (text, ...values) => db.prepare(text).all(...values);
  return {
    transact: (body) => Effect.try({
      try: () => {
        db.exec("BEGIN IMMEDIATE");
        try {
          const out = body(run);
          db.exec("COMMIT");
          return out;
        } catch (cause) {
          if (db.isTransaction) db.exec("ROLLBACK");
          throw cause;
        }
      },
      catch: sqlFailed,
    }),
  };
}));

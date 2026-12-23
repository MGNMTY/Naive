// The platform's own statements on the accounts database, beside Better Auth's.
import { Context, Data, Effect, Layer } from "effect";

/** The part of D1 the platform's own statements use. */
export type Statement = { readonly bind: (...values: readonly (string | number)[]) => Statement; readonly first: <T>() => Promise<T | null>; readonly all: () => Promise<{ readonly results: readonly unknown[] }>; readonly run: () => Promise<unknown> };
export type Database = { readonly prepare: (sql: string) => Statement; readonly batch: (all: Statement[]) => Promise<unknown> };

export class RowsUnavailable extends Data.TaggedError("RowsUnavailable")<{ readonly cause: unknown }> {}
export type RowsShape = {
  /** Runs one statement and gives its first row, as whoever asks must check it, or null. */
  readonly first: (sql: string, ...values: readonly (string | number)[]) => Effect.Effect<unknown, RowsUnavailable>;
  /** Every row of one statement. */
  readonly all: (sql: string, ...values: readonly (string | number)[]) => Effect.Effect<readonly unknown[], RowsUnavailable>;
  /** Runs statements in order as one: all of them, or none when one fails. */
  readonly together: (all: readonly (readonly [sql: string, ...values: readonly (string | number)[]])[]) => Effect.Effect<void, RowsUnavailable>;
};
export class Rows extends Context.Service<Rows, RowsShape>()("hosted/Rows") {}

export const RowsInDatabase = (db: Database): Layer.Layer<Rows> => Layer.succeed(Rows, {
  first: (sql, ...values) => Effect.tryPromise({ try: () => db.prepare(sql).bind(...values).first<unknown>(), catch: (cause) => new RowsUnavailable({ cause }) }),
  all: (sql, ...values) => Effect.tryPromise({ try: () => db.prepare(sql).bind(...values).all().then((r) => r.results), catch: (cause) => new RowsUnavailable({ cause }) }),
  together: (all) => Effect.tryPromise({ try: () => db.batch(all.map(([sql, ...values]) => db.prepare(sql).bind(...values))), catch: (cause) => new RowsUnavailable({ cause }) }).pipe(Effect.asVoid),
});

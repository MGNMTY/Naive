// The little SQL an adapter asks of a store: statements run inside one synchronous transaction. Effect's own `SqlClient`
// is not used for it, because its transaction in a Durable Object waits between statements, and an append must read the
// head and write after it in one step nothing else can enter. Its error is used as it is.

import { Context, Effect, Layer } from "effect";
import { classifySqliteError, SqlError } from "effect/sql/SqlError";

export type SqlValue = string | number | null;
/** One statement and every row it gives, so a statement that can give many says LIMIT. */
export type SqlRun = (text: string, ...values: readonly SqlValue[]) => readonly Readonly<Record<string, unknown>>[];

export interface SqlStoreShape {
  /** Runs `body` in one transaction. A throw from it undoes every statement it ran. It must finish without waiting. */
  readonly transact: <A>(body: (run: SqlRun) => A) => Effect.Effect<A, SqlError>;
}
export const SqlStore = Context.Service<"kernel/SqlStore", SqlStoreShape>("kernel/SqlStore");

export const sqlFailed = (cause: unknown): SqlError => new SqlError({ reason: classifySqliteError(cause, { operation: "transact" }) });

/** A name as a TEXT column holds it: itself, with what UTF-8 or a C string would lose written as JSON escapes it, so two names never share a row. */
export const asText = (name: string): string => JSON.stringify(name).slice(1, -1);
export const fromText = (text: string): string => String(JSON.parse(`"${text}"`));

/** What is used of a Durable Object's `ctx.storage`. */
export interface DurableStorage {
  readonly sql: { readonly exec: (text: string, ...values: SqlValue[]) => { readonly toArray: () => Record<string, unknown>[] } };
  readonly transactionSync: <A>(body: () => A) => A;
}
/** The SQLite a Durable Object keeps for itself. */
export const durableSql = (storage: DurableStorage) => Layer.succeed(SqlStore, {
  transact: (body) => Effect.try({ try: () => storage.transactionSync(() => body((text, ...values) => storage.sql.exec(text, ...values).toArray())), catch: sqlFailed }),
});

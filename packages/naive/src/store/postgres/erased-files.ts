// Takes what was erased (./erase.sql) out of the database's files too, and says that the erasing is finished only when
// it is. Erasing writes new rows. The old ones stay in the files until every table of the records is written anew, and Postgres then
// still carries over an old row that somebody might read: a transaction that was open at the erasing keeps them.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { Refused } from "../../core/effect/errors.ts";

const notFinished = (why: string) => new Refused({ rule: "erasing-not-finished", message: `the erasing is not finished, and its words may still be in the files: ${why}. Ask again once that has ended.` });

/** Postgres's code for a lock that was not given in time. */
const inUse = (e: unknown): boolean => typeof e === "object" && e !== null && ("code" in e && e.code === "55P03" || "reason" in e && inUse(e.reason) || "cause" in e && inUse(e.cause));

/**
 * Whether a table, written anew just now, left out every row that ended in transaction `last` or before it. Postgres
 * names the oldest transaction it had to keep rows for as the table's `relfrozenxid`. Counted back from the present
 * number, because that column holds a number without its epoch.
 */
const leftOut = Effect.fnUntraced(function* (table: string, last: string) {
  const sql = yield* SqlClient.SqlClient;
  const [row] = yield* sql<{ clean: boolean }>`select pg_current_xact_id()::text::bigint - age(relfrozenxid) > ${last}::bigint as clean from pg_class where oid = ${table}::regclass`;
  if (row?.clean === true) return;
  // Only a role that may read everybody's activity sees whose it is.
  const open = yield* sql<{ who: string }>`select format('process %s in database %s, since %s', pid, datname, xact_start) as who from pg_stat_activity
    where pid <> pg_backend_pid() and greatest(age(backend_xid), age(backend_xmin)) >= pg_current_xact_id()::text::bigint - ${last}::bigint order by xact_start`;
  return yield* notFinished(`a transaction that began before it is still open (${open.map((o) => o.who).join("; ") || "pg_stat_activity, pg_prepared_xacts and pg_replication_slots show which"})`);
});

/** Every table of the records is written anew and measured again, in one transaction: all of them left the old rows out, or none is changed. */
const tables = Effect.fnUntraced(function* (last: string) {
  const sql = yield* SqlClient.SqlClient;
  // A table that is in use is not waited for any longer than this, because everybody who comes later waits behind us.
  yield* sql`set local lock_timeout = '5s'`;
  const all = yield* sql<{ name: string; index: string | null }>`select c.oid::regclass::text as name, (select i.indexrelid::regclass::text from pg_index i where i.indrelid = c.oid and i.indisprimary) as index
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and c.relname not in ('erased', 'seal') order by 1`;
  for (const { name, index } of all) {
    // `cluster` writes a table anew as `vacuum (full)` does, and unlike it can be taken back when a row had to stay.
    if (index === null) return yield* notFinished(`the table ${name} has no primary key, by which it is written anew`);
    yield* sql.unsafe(`cluster ${name} using ${index.split(".").at(-1)}`).pipe(Effect.catchIf(inUse, () => notFinished(`the table ${name} is in use`)));
    yield* leftOut(name, last);
    yield* sql.unsafe(`analyze ${name}`);
  }
  const [now] = yield* sql<{ id: string }>`select pg_current_xact_id()::text as id`;
  return now!.id;
}, (work) => Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(work)));

/** What Postgres keeps about the values in a table, a common name for one. Its owner may only empty it in this way. */
const statistics = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const file = sql<{ file: string }>`select pg_relation_filenode('pg_statistic')::text as file`;
  const [was] = yield* file;
  yield* sql`vacuum (full, skip_locked) pg_statistic`;
  const [is] = yield* file;
  if (is?.file === was?.file) return yield* notFinished("what Postgres keeps about the tables' values is in use");
});

/**
 * Writes anew what holds the words of every erasing that is not finished yet, and marks those as finished. It fails with
 * `Refused` and marks nothing while the words may still be in a file, so an open transaction that never ends keeps the
 * erasing unfinished until a person ends it. Run it as the tables' owner, after the erasing has committed.
 */
export const emptyFiles = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const [erasing] = yield* sql<{ last: string | null }>`select max(tx::text::bigint)::text as last from erased where left_files_at is null`;
  const last = erasing?.last;
  if (!last) return;
  const written = yield* tables(last);
  yield* statistics;
  yield* sql.withTransaction(leftOut("pg_statistic", written));
  // Written once more: a clean-up of Postgres's own may have dropped the old rows after the first time, which leaves their bytes.
  yield* statistics;
  yield* sql`update erased set left_files_at = clock_timestamp() where left_files_at is null and tx::text::bigint <= ${last}::bigint`;
});

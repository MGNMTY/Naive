# postgres

Up: [store](../README.md)

## What this is

A business's records on Postgres, for the hosted Naive platform. Each business has a database of its own, and the tables decide who is asking and what they may see and change, so a mistake in our own code cannot show one business to another. Naive's processes run on it through [`postgres-keeper.ts`](../../engine/program/README.md).

## Where things are

| Path | Holds |
|---|---|
| [`tables.sql`](./tables.sql) | The tables and their rules: each version of each record, the drafts that wait for a person, the open runs and what they wait on. The code signs in as `naive_app`, which owns nothing and reaches a record only through `sign_in`, `change`, `decide` and `withdraw`. |
| [`tables.ts`](./tables.ts) | `makeTables` makes them, and `found` puts a new business in with its people, their rights and their keys. |
| [`records.ts`](./records.ts) | `Records`: reading, changing and deciding as one signed-in person or as the assistant that speaks for them. `only` and `tally` answer a question from the record type's own table, and refuse by name a field that is kept whole in `rest`. A value is checked against its record type's schema, and one that names another business is refused. |
| [`jobs.ts`](./jobs.ts) | The engine that remembers which steps of a run are finished, Effect's own, in a schema that the records' role cannot read. |
| [`erase.sql`](./erase.sql) | Proposed, and loaded only by its test: takes a person's words out of every record, draft and document. |
| [`rights-test.ts`](./rights-test.ts) | Attacks the rules with plain SQL and with many connections at once. |
| [`postgres-for-tests.ts`](./postgres-for-tests.ts) | A Postgres for a test: the one at `NAIVE_OWNER_URL`, or one of its own that it removes. It refuses any version but 18. |
| [`postgres-version-test.ts`](./postgres-version-test.ts) | Proves that refusal, and that a machine with several versions runs the tests on 18. |

## Run and test

- `node packages/naive/src/store/postgres/rights-test.ts` runs the attacks. `node test.ts` runs it.

The database tests need Postgres 18, the version [Neon gives a new project](https://neon.com/docs/postgresql/postgres-version-support). They stop on any other version, and they hold a server at `NAIVE_OWNER_URL` to the same one. Other versions may stay installed beside it.

On Debian and Ubuntu it comes from apt.postgresql.org, which the script in `postgresql-common` adds as a source:

```sh
sudo apt install postgresql-common
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
sudo apt install postgresql-18
```

On any other system, put the programs of Postgres 18 on the path.

## How it connects

- `NAIVE_DATABASE_URL` signs in as `naive_app`, and `NAIVE_JOBS_URL` as `naive_jobs`. Both are the database's direct address, never a pooled one, because a run's claim is a lock of one session.
- Called by: [`signed-in.ts`](../../interfaces/signed-in.ts), for `naive process` and the MCP server.

## Not built

- It has never run on Neon ([running on Neon](../../../../../docs/master/D13-hosted-platform/running-on-neon.md)).
- A write is not refused here while the process that makes it is blocked, as it is in a folder: not built.
- Not built: the text of a raw source, a decision's signature, which functions a business has switched off, and what is due for a process that runs once for each record.

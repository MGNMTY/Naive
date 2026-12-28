# The shape of what is kept

`version` is the one place a record is written and the whole history.
This folder is the other half: the table each record type gets for what is true now, with real columns,
so that a question an element asks can be filtered, joined, counted and indexed in SQL.

- `table-from-schema.ts` works a table out from a record type's JSON Schema, so no column list is kept
  in step by hand. A scalar field becomes a column; an object or a list of objects waits in `rest`, a
  `jsonb` column, so nothing is dropped. A field named after one of Postgres's own words, such as `for`,
  gets a trailing underscore.
- Every row carries the business, the version it came from, and `known`, when we learned the fact, kept
  by the database. A **master** record type also carries `during`, when the fact itself holds, and is
  keyed `primary key (business, id, during without overlaps)`, so Postgres itself refuses two rows for
  one record that cover the same day. That is application time, in core since Postgres 18, and it needs
  the `btree_gist` extension, which Neon offers on every version from 14.
- **The record type's class decides it** (`isDated` in [`all-tables.ts`](./all-tables.ts)). A master
  record is a lasting fact that is edited, so what it said before must stay readable at the date it said
  it; that is the obligation [`check-record-obligations.ts`](../../../checks/README.md) holds it to. An
  event is never dated, because an event does not get a later version of itself, and a list and a computed
  record are not edited this way either. So a master type's table keeps one row per version, each holding
  its own period, and every other table keeps one row per record.
- A later version of a master record does not overwrite the row. `datedCopyStatements` closes the period
  the version before it held on the day of the write and opens the new one from that day, so no date is
  left uncovered and none is covered twice. Two writes on one day leave one row, the later one, because a
  period is a day. `datedRefillStatements` rebuilds every period from the history alone. What that has to
  mean is model-checked in
  [the dated master record](../../../../../../docs/master/B7-ownership-and-master-records/models/dated-master-record/README.md),
  whose three sabotage configs are the three ways to get it wrong. Backdating a fact to the day it really
  started is not built: it needs a date on the write, which `version` has no field for.
- `only` and `tally` ask a dated table for the period that covers today. Reading a record as it stood on
  an earlier date is not built, though the rows are there for it: `during @> <date>`.

Run its test: `node packages/naive/src/store/postgres/shape/table-from-schema-test.ts`. It reads the statements as
text and starts no database.
The history table `version`, the step that loads these tables beside it, and the tests that run them on a real Postgres are not built on main.

What the same question costs either way, measured on a real Postgres 18.7 with 50,000 competitors
(`value json` exactly as `version` keeps it today, against the generated table with one index):
counting the rivals that chase one customer on one basis took 49 ms as JSON and 2.8 ms as columns;
grouping them by basis took 52.6 ms and 6.7 ms. The typed table was 21 MB against the JSON table's 23 MB,
so the columns cost no more room.

## How a table is filled

`copyStatements` makes the copy: a trigger on `version` that fires after a version of that type is kept and writes the
record's newest value into the table, one row per record. Nothing else may write it, so what is true now can never
disagree with the history. A version that is older than the row leaves it alone (`n <= excluded.n`), so events arriving
out of order cannot move a record backwards. The table carries its own row rights, because a reader reads it directly.

## Every record type, not one

`all-tables.ts` works the whole set out from the data model. `node packages/naive/src/store/postgres/shape/all-tables.ts`
prints what it would make and, for each type it cannot make yet, the reason: 293 record types become a table with 2,474
columns of their own and 765 fields kept whole beside them, and 24 are owed, because the record type has no schema yet,
because nothing in it would be a column of its own, or because it is computed from other records and a table of its own
would keep the same fact twice. Nothing is skipped quietly.

Three things in a schema need care: a field named after one of Postgres's own words, such as `case` in a survey response
or `primary` in a customer profile; a field named after one of our own columns, such as `business`; and two fields that
would ask for one column name. Each moves aside or is kept whole instead of being lost.

## Erasing, and the files on disk

A person who asks to be forgotten is forgotten here too. Erasing rewrites the versions in place, and the copy fires on
an update as well as an insert, so the row loses the person's details with the version it came from.

What the row loses, the file still holds until the table is vacuumed, as it does for the history. So the operator step
that vacuums the history after an erasure has to name every record table the words were found in as well.

## A table that already holds records, and getting one back

The table is only ever a copy, so it must be possible to throw it away and get it back. `refillStatements` makes every
row again from the history alone.

When a record type gains a field, `addedColumns` says which columns a business's table is missing. A column is only ever
added, never dropped or changed, so no record loses anything; the rows stay, the new column starts empty, and a refill
fills it from the versions.

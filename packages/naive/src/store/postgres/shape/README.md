# The shape of what is kept

`version` (one table up, in `tables.sql`) is the one place a record is written and the whole history.
This folder is the other half: the table each record type gets for what is true now, with real columns,
so that a question an element asks can be filtered, joined, counted and indexed in SQL.

- `table-from-schema.ts` works a table out from a record type's JSON Schema, so no column list is kept
  in step by hand. A scalar field becomes a column; an object or a list of objects waits in `rest`, a
  `jsonb` column, so nothing is dropped. A field named after one of Postgres's own words, such as `for`,
  gets a trailing underscore.
- Every row carries the business, the version it came from, and both clocks. `known` is when we learned
  the fact, kept by the database. `during` is when the fact itself holds, which a person can date. The
  key is `primary key (business, id, during without overlaps)`, so Postgres itself refuses two rows for
  one record that cover the same day. That is application time, in core since Postgres 18, and it needs
  the `btree_gist` extension, which Neon offers on every version from 14.
- Nothing loads these tables yet, and no element reads them: `not built`, owned in `docs/debt/not-built/`.

Run its test: `node packages/naive/src/store/postgres/shape/table-from-schema-test.ts`.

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

Proved end to end on a real Postgres: `node packages/naive/src/store/postgres/shape/fills-test.ts` writes a competitor
through the door and checks the row, what waits in `rest`, the second version replacing it, the history still whole, the
founder's own connection reading it under the same rights, a question answered by grouping on a column, and the app's
role refused when it tries to write the table by hand. Then the five questions, of this table: a value the schema refuses never reaches it, an empty list stays an empty
list while an absent field stays null, long words and other alphabets come back exactly as written, two writers on one
record at the same moment leave one row at the newer version, and a change that dies halfway leaves neither a version
nor a row, because both are written in one transaction. 13 of 13 hold.

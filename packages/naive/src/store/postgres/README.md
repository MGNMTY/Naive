# postgres

Up: [store](../README.md)

## What this is

A business's records on Postgres, for the hosted Naive platform (EE-546). Each business is to have a database of its own (EE-559), and in any database the tables decide who is asking and what they may see and change, so a mistake in our own code cannot show one business to another. Naive's processes run on it through [`postgres-keeper.ts`](../../engine/program/README.md).

## Where things are

| Path | Holds |
|---|---|
| [`tables.sql`](./tables.sql) | The tables and their rules: each version of each record, the drafts that wait for a person, the open runs and what they wait on. The code signs in as `naive_app`, which owns nothing and reaches a record only through `sign_in`, `change`, `decide` and `withdraw`. |
| [`person-moves.json`](./person-moves.json) | Every record type the tables know, and which moves of a record, or of a part of a list inside it, are a person's: made by [`importers/person-moves.ts`](../../../importers/person-moves.ts) from the kinds the files' door asks, and never edited by hand. Run it when a record type is added or a lifecycle changes: the full test run fails while the file is stale. An assistant's or a program's write that makes such a move, rewords what a person approved or says who said yes waits as a draft, and one of a type that is not listed is refused. A move that no lifecycle has is refused for everybody, a person included, also when a person answers a draft in other words; a phase and a version's scope are left out, because the files' door judges those with more than two states. An assistant with its own key may do less than a program that speaks for a person, as on files. It also says what kind of decision each record type is, as the data model does, so that an AI's change to a contract or a payment waits in a business that listed nothing in `gated`. A program may go on with a record it put forward itself while it is only proposed. |
| [`person-moves-test.ts`](./person-moves-test.ts) | Tries every move of every one of these types with plain SQL, as an assistant and as a program, and holds the answer to the files' door. |
| [`colleague-waits-test.ts`](./colleague-waits-test.ts) | Tries what a colleague writes who may write a kind of record and not approve it: where an AI's change waits because of what the record is, such as a contract, theirs waits too, and they cannot take one back. |
| [`left-out-fields-test.ts`](./left-out-fields-test.ts) | Tries a field that a rule sets to `undefined`: it is left out, as in a file. |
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

## What a signed decision says

A decision a person settles in a run is signed as on files: who, when, in which phase, whose words, and the sha256 of each record a reason cites, over the text the record has as a file. The phase comes from the business's own `venture` record. Without one, or with a cited text that Postgres does not keep, nothing is signed and the reason is given. What a run says a person decided waits for that person ([signed-on-postgres-test.ts](../../engine/program/signed-on-postgres-test.ts)).

One yes may take a record through more than one state, as a return goes from draft through submitted to approved: the run writes a version for each, and nothing when somebody else changed the record meanwhile.

## Not built

- It has never run on Neon ([running on Neon](../../../../../docs/master/D13-hosted-platform/running-on-neon.md)).
- A write is not refused here while the process that makes it is blocked, as it is in a folder: not built.
- Not built: rules a folder keeps for one kind of record. A test's results wait until it is registered, and what was registered stays (EE-220). So does a bet's claim (EE-221). Only who claimed a hand-off carries it on. An agent never rewords a goal a person adopted; here that change waits for a person. A worker's reach never widens, a signing key keeps its holder, and a time box ends after it starts. A raw source stays as it came, and an assistant hands over no page Naive did not look for. A signing key is made active only by a signed act, and a role's permissions only within what the role may reach.
- Not built: the text of a raw source, which functions a business has switched off, and what is due for a process that runs once for each record.

# postgres

Up: [store](../README.md)

## What this is

A business's records on Postgres, for the hosted Naive platform (EE-546). Each business is to have a database of its own (EE-559), and in any database the tables decide who is asking and what they may see and change, so a mistake in our own code cannot show one business to another. Naive's processes run on it through [`postgres-keeper.ts`](../../engine/program/README.md).

## Where things are

| Path | Holds |
|---|---|
| [`tables.sql`](./tables.sql) | The tables and their rules: each version of each record, the drafts that wait for a person, the open runs with what they wait on and what their model answers used. The code signs in as `naive_app`, which owns nothing and reaches a record only through `sign_in`, `change`, `decide` and `withdraw`, and the status of a connection through the functions of `connections.sql`. |
| [`registered.sql`](./registered.sql) | What a registered test and a registered bet keep. `change` and `decide` ask it before they keep a version or a draft. |
| [`whose-work.sql`](./whose-work.sql) | Who may write a hand-off, the words of a goal and the pages a record cites. `change` asks it before it keeps an agent's version or draft. |
| [`as-given.sql`](./as-given.sql) | What a worker, a signing key, a raw source and a time box keep. `change` and `decide` ask it. |
| [`live-after.sql`](./live-after.sql) | What waits to go live, and for what: a strategy document waits for a test plan (EE-700). `change` and `decide` ask it when a record would go live. |
| [`connections.sql`](./connections.sql) | Whose sign-in at an outside service a connection is, a person's yes to one change there, and each try of it. Its functions make a connection's record and move its status. The [connection port](../../engine/connections/README.md) calls them. |
| [`start-on-postgres.use.ts`](./start-on-postgres.use.ts) | A founder starts anywhere with the records here, played, with its recording. |
| [`person-moves.json`](./person-moves.json) | Every record type the tables know, and which moves of a record, or of a part of a list inside it, are a person's: made by [`importers/person-moves.ts`](../../../importers/person-moves.ts) from the kinds the files' door asks, and never edited by hand. Run it when a record type is added or a lifecycle changes: the full test run fails while the file is stale. An assistant's or a program's write that makes such a move, rewords what a person approved, says who said yes, or fills or changes a field marked as a person's act ([`person-acts.ts`](../../records/person-acts.ts)) waits as a draft, and one of a type that is not listed is refused. A move that no lifecycle has is refused for everybody, a person included, also when a person answers a draft in other words; the business's phase and a version's scope are left out, because the files' door judges those with more than two states. An assistant with its own key may do less than a program that speaks for a person, as on files. It also says what kind of decision each record type is, as the data model does, so that an AI's change to a contract or a payment waits in a business that listed nothing in `gated`, and which few wait to go live (`live_after`). A program may go on with a record it put forward itself while it is only proposed. |
| [`person-moves-test.ts`](./person-moves-test.ts) | Tries every move of every one of these types with plain SQL, as an assistant and as a program, and holds the answer to the files' door. |
| [`person-acts-test.ts`](./person-acts-test.ts) | Writes what a person did with plain SQL, as an assistant and as a program, and holds the answer for every marked field of every record type to the files' door. |
| [`colleague-waits-test.ts`](./colleague-waits-test.ts) | Tries what a colleague writes who may write a kind of record and not approve it: where an AI's change waits because of what the record is, such as a contract, theirs waits too, and they cannot take one back. |
| [`left-out-fields-test.ts`](./left-out-fields-test.ts) | Tries a field that a rule sets to `undefined`: it is left out, as in a file. |
| [`tables.ts`](./tables.ts) | `makeTables` makes them, and `found` puts a new business in with its people, their rights and their keys. |
| [`begin.ts`](./begin.ts) | `beginBusiness` begins a business in one write or not at all: its row, its founder with their keys, and its own `venture` record, in Discovery, with the functions it starts with. It runs as `naive_begin`, a role that of its own can only begin a business ([`begin.sql`](./begin.sql)). It takes the app's role to write the record, signed in as the founder. Only its test calls it. |
| [`records.ts`](./records.ts) | `Records`: reading, changing and deciding as one signed-in person or as the assistant that speaks for them. `only` and `tally` answer a question from the record type's own table, and refuse by name a field that is kept whole in `rest`. A master record's table keeps one row for each version with the period it held, so there they read the version whose period covers today. A value is checked against its record type's schema, and one that names another business is refused. |
| [`jobs.ts`](./jobs.ts) | The engine that remembers which steps of a run are finished, Effect's own, in a schema that the records' role cannot read. It is made for one run at a time. A run that was opened when one engine worked on all of them takes its saved steps along. |
| [`run-lock.ts`](./run-lock.ts) | The two locks a copy of that engine holds while it works on a run: one named by the run, so copies on different runs never wait for each other, and one for the copy's own number. The command that started the run holds a third, on the run, through [`postgres-keeper.ts`](../../engine/program/postgres-keeper.ts). |
| [`lock-lost-twice-test.ts`](./lock-lost-twice-test.ts) | Cuts the engine's connection and lets nothing in for a moment: the engine holds its places again, or ends, within eight seconds. |
| [`erase.sql`](./erase.sql) | Proposed, and loaded only by its tests: takes a person's words out of every record, draft and document. |
| [`erased-files.ts`](./erased-files.ts) | `emptyFiles` takes those words out of the database's files too. Only tests call it. |
| [`erased-files-test.ts`](./erased-files-test.ts) | Erases while a write is open in another database, while a read is open in the same one and while a table is in use, and looks for the words in every file. |
| [`begin-test.ts`](./begin-test.ts) | Begins businesses on a real Postgres: one that cannot be written, two at once, another founder's, and a phase moved by the founder and by their assistant. |
| [`rights-test.ts`](./rights-test.ts) | Attacks the rules with plain SQL and with many connections at once. |
| [`people-founder-rows-test.ts`](./people-founder-rows-test.ts) | A list of people that names no founder is refused, as a version, as an AI's draft and in the words of a person's yes. |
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
- Called by: [`signed-in.ts`](../../interfaces/signed-in.ts), for `naive process` and the MCP server, and [`check-record-references.ts`](../../checks/check-record-references.ts), which reads `NAIVE_DATABASE_URL` alone and writes nothing.

A business keeps one `venture` record of itself, under its own id, with its phase and the functions it runs. [`begin.ts`](./begin.ts) writes the first one, together with the business.

## What a signed decision says

A decision a person settles in a run is signed as on files: who, when, in which phase, whose words, and the sha256 of each record a reason cites, over the text the record has as a file. The phase comes from the business's own `venture` record. Without one, or with a cited text that Postgres does not keep, nothing is signed and the reason is given. What a run says a person decided waits for that person ([signed-on-postgres-test.ts](../../engine/program/signed-on-postgres-test.ts)).

One yes may take a record through more than one state, as a return goes from draft through submitted to approved: the run writes a version for each, and nothing when somebody else changed the record meanwhile.

## What a person registered

A test's results and verdict wait until a person registered it, and from then on its thesis, its measures and their lines, its dates and its results so far stay as they are (EE-220). A registered bet keeps its claim, and a registered test fixes the claim of each bet it tests (EE-221). The tables refuse anything else, whoever writes and by whatever door, in the words a folder uses for the same rule or close to them ([registered.sql](./registered.sql)). [registered-test.ts](./registered-test.ts) holds the two to one answer. A registered test that was taken back can't be written anew under its name.

## Whose work it is

Until a hand-off is claimed only the agent that asked for it writes it, and nobody claims one by writing it. Afterwards the one who claimed it writes how it goes, and the one who asked for it says whether the work is accepted. An agent never rewords a goal a person adopted. A person may write any of them. The words are a folder's own ([whose-work.sql](./whose-work.sql), held to them by [whose-work-test.ts](./whose-work-test.ts)). An agent's role here is the name it speaks under, as `program:it-agent` does for `it-agent`. An assistant that signs in with its own key has no role, so it can't change a hand-off that says who asked for it.

A competitor or an industry is filled from Naive's own web search. An assistant that hands one over with a page nobody here looked for is refused, and told which process to ask instead. A run of that process and a person are not.

## What stays as given

A worker keeps what it was deployed as, its reach never widens, and one that ended stays ended. A signing key keeps its holder and its public key. A raw source stays as it came, and one text is kept once. A time box ends after it starts. All four hold for a person too ([as-given.sql](./as-given.sql), held to a folder's rules by [as-given-test.ts](./as-given-test.ts)).

The short brief of a hand-off stands on the hand-off itself, in `brief_text`, where a folder keeps a Markdown file beside it (EE-707). It is a part of the same version, so only somebody who may read the hand-off reads it, and erasing reaches it. Once the hand-off is claimed it stays as it was claimed ([handoff-brief-test.ts](./handoff-brief-test.ts)).

## What waits to go live

A strategy document, such as the vision or the business model, is drafted at any time, and it goes live only once there is a test plan, a pre-registration (EE-700). The record types that wait are listed once, in [`engine/live-after.ts`](../../engine/live-after.ts), which a business folder reads too. Until then an AI's document waits as a draft, and a person's own document or their yes to a draft is refused, saying that the test plan is missing. A person may make it live anyway and say why: the version keeps the reason and what was missing (`despite`), and the next change is refused again. An AI's reason counts for nothing. [Erasing](./erase.sql), which is only proposed, does not reach that reason. An initiative that is only proposed is not live and does not wait. A test plan that is itself a draft does not count, and one that was taken back counts no more. As in a folder, this holds only while the business runs Strategy: its own `venture` record names the functions in `departments`, and while there is no such record every function counts ([live-after.sql](./live-after.sql), held to a folder's list by [live-after-test.ts](./live-after-test.ts)).

## When erased words are gone

Erasing rewrites the versions, drafts, answers and documents that hold the words, and the rows made from those versions in a record type's own table, an earlier period of a dated one too. It does not reach a run, the reason a record was taken back, a person's own name, or what the job engine keeps. Erasing writes new rows, and the old ones stay in the database's files. `emptyFiles` writes every table of the records anew (those of the schema `public`, without its own two, `erased` and `seal`). It does not write the job engine's tables, in the schema `jobs`. It also empties what Postgres keeps about the values in a table, which can hold a name that comes back often. Postgres keeps an old row while a transaction from before the erasing is open: a write in any database of the server, or a read in the same one. So `emptyFiles` measures afterwards what Postgres left out. While an old row had to stay, it refuses, marks nothing, and names the process it waits for when it may see it. A table in use is waited for five seconds. It never ends somebody else's transaction: one that never ends keeps the erasing unfinished until a person ends it, and then `emptyFiles` is asked again. The erasing is finished when `erased.left_files_at` has a time. The write-ahead log and the backups keep the words until they run out.

## Not built

- Not built: making a signing key active, because these tables check no signature, and making a role's permissions active, because they hold neither the reach the role has nor what the founder handed over. Both are refused, for a person too.
- It has never run on Neon ([running on Neon](../../../../../docs/master/D13-hosted-platform/running-on-neon.md)).
- A write is not refused here while the process that makes it is blocked, as it is in a folder: not built.
- Not built: the text of a raw source, which functions a business has switched off, and what is due for a process that runs once for each record.

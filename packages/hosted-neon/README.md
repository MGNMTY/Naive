# hosted-neon

Up: [the repository](../../README.md)

## What this is

Naive as a [Neon Function](https://neon.com/docs/compute/functions/reference/runtime-limits). A person's AI connects to it over HTTP with the person's key, and long jobs go on after the copy running them stops. Neon starts copies as it needs them, stops idle ones, and gives a copy five seconds after `SIGINT`, so nothing here depends on one copy's memory. It has run on one machine only. Nothing has run on Neon.

## Where things are

| Path | Holds |
|---|---|
| [`src/entry.ts`](./src/entry.ts) | The file Neon starts. It lists no job, because no job touches the outside world yet |
| [`src/function.ts`](./src/function.ts) | `serve`, one copy: `/mcp`, `/wake`, and what it does in its last five seconds |
| [`src/connection.ts`](./src/connection.ts) | The tools of [`connect.ts`](../naive/src/interfaces/mcp/connect.ts) at `/mcp`. Each request signs in with its own key |
| [`src/jobs.ts`](./src/jobs.ts) | Effect's workflow engine on Postgres, its tables, and `owed`, which says whether a job can go on |
| [`test/`](./test/copies.ts) | Copies of the function as separate processes, on a Postgres the test makes for itself |
| [`bench/one-or-many.ts`](./bench/one-or-many.ts) | One database for each business against one shared, measured. The results are in [`bench/results.md`](./bench/results.md) |

## What wakes a stopped job

A Neon schedule posts to `/wake`. If a job can go on, the copy that answers starts the engine and answers when no job can go further. If the copy dies first, Neon has no answer and posts again.

```mermaid
sequenceDiagram
  participant S as Neon schedule
  participant A as Copy A
  participant P as Postgres
  participant B as Copy B
  S->>A: POST /wake
  A->>P: is a job owed? take the locks
  A->>A: do the step's act, with the step's key
  Note over A: stopped before the step is saved
  P->>P: A's session ends and frees its locks
  S->>B: POST /wake
  B->>P: is a job owed? take the locks
  B->>B: do the same act again, with the same key
  B->>P: save the step, go on, finish
  B-->>S: answered
```

Three things follow.

- An act on the outside world can be asked for twice. It must carry its step's key, and the other side must recognise a repeat.
- Every copy uses the same address. With an address each, twelve jobs of a killed copy finished after 36 to 39 seconds. With one address they finished after about two.
- A copy can freeze inside a transaction and keep its rows locked, and then no other copy can take its jobs over. Postgres ends such a session after five seconds, a setting `makeJobTables` puts on both roles.

## Run and test

- `node packages/hosted-neon/test/stop-and-wake-test.ts`: kills a job at 14 points, runs two copies on the same jobs, and freezes a session inside a transaction. Add words, such as `same address`, to run only the cases that hold them.
- `node packages/hosted-neon/test/connection-test.ts`: two people, two copies, the four protocol versions, a copy killed, and a copy told to end with answers on their way.
- `node packages/hosted-neon/bench/one-or-many.ts reads`: the measurements. The other parts are `large 20000`, `large 200000` and `move`.

The tests need Postgres's programs under `/usr/lib/postgresql`.

## How it connects

- Calls: [the MCP connection](../naive/src/interfaces/mcp/connect.ts) and [the records on Postgres](../naive/src/store/postgres/records.ts).
- `NAIVE_DATABASE_URL` signs in as `naive_app` and may be the pooled address. `NAIVE_JOBS_URL` signs in as `naive_jobs` and must be the direct one, because the engine's locks belong to a session.
- `makeJobTables` runs once for each release, as the database's owner.

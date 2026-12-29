# D13 The hosted Naive platform: the rules for running on Neon

Up: [D13 The hosted Naive platform](README.md)

State: decided by [EE-546](../../decisions/EE-546.json). Nothing here has run on Neon. HP-1 is held by tests on a real Postgres on one machine, and HP-5 by its model.

Naive's code runs in functions that Neon starts and stops as it likes. So nothing may depend on one copy staying alive, and nothing outside Postgres may be the only place a fact is kept.

## 1. Rules

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| HP-1 | If a person asks for a row of a box they have no right in, then Postgres gives nothing. | code predicate | [rights-test.ts](../../../packages/naive/src/store/postgres/rights-test.ts) |
| HP-2 | If an act is recorded, then its timeline line is in the same transaction. | code predicate | `none: not built` |
| HP-3 | If a function is stopped at any step, then its runs go on from the last saved step, and an outside act is done once by its key. | code predicate | `none: not built` |
| HP-4 | If a run can go on and nothing is running, then the next wake-up goes on with it. | code predicate | `none: not built` |
| HP-5 | If a box is deleted, then no restore of the database makes it readable. | model invariant | [`design.cfg`](models/box-lifecycle/design.cfg) |
| HP-6 | If the same process is run on a folder and on Postgres, then it leaves the same records. | code predicate | `none: not built` |

What runs on a real Postgres today is process 1.1.1, with its questions and answers ([the store](../../../packages/naive/src/store/postgres/README.md)). Two rules are held in part:

- **HP-3.** A program killed at ten moments of an answer, and a database that drops its connections or goes away at four, leave one record, and the same run goes on ([on-postgres-test.ts](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/on-postgres-test.ts)). The database is also cut off at eight named moments of saving, and an answer saved just before its reply was lost is still kept once ([lost-database-test.ts](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/lost-database-test.ts)). No step there acts outside the business yet.
- **HP-6.** 1.1.1 leaves the same records on both until it asks for a customer interview ([same-records-test.ts](../../../packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/same-records-test.ts)). There the two part: a folder refuses an interview while the process that writes it is blocked, and that check is not built on Postgres.

## 2. Runtime view: a function is stopped in the middle of a job

```mermaid
sequenceDiagram
  participant S as Neon schedule
  participant A as Function, first copy
  participant P as Postgres
  participant B as Function, second copy
  S->>A: wake up
  A->>P: which runs can go on? take the locks
  A->>A: do a step's outside act, with the step's key
  Note over A: stopped before the step is saved (run: running)
  P->>P: the first copy's session ends, its locks go
  S->>B: wake up
  B->>P: take the same run
  alt the act carries its step's key
    B->>B: ask again with the same key, and the far side knows it
    B->>P: save the step (run: running, then done)
  else no key
    Note over B: the act is done twice, which HP-3 refuses
  end
```

End state: the run is done, each step is saved once, and the outside act happened once.

A step killed before its result was saved runs again, which is why the key is a rule. A trial on one machine on 2026-12-24 went this way, but its log was not kept, so it proves nothing here. The test of HP-3 does, once it is built.

## 3. What is open

| Question | Recommended | Why |
|---|---|---|
| where the shared database runs: Cloudflare D1, agreed on 2026-12-23, or a small Neon project | not recommended yet | the choice was made before Neon held the boxes |
| how a sleeping box's timers wake its database, and how a change to the tables reaches every one | not designed | they follow from one database for each box ([EE-559](../../decisions/EE-559.json)) |
| making a business's database in the region its founder chose, the EU or the US | decided: chosen at sign-up, filled in from the time zone ([EE-625](../../decisions/EE-625.json)). Not built | moving it later means a new database |
| where the screens run | not recommended yet | nothing depends on it before there is a web app |
| where telemetry is viewed | not recommended yet | the traces are sent in one open format, so it can be changed |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for a function that runs a box's work.

| # | State | Answer |
|---|---|---|
| 1 | answered | a run keeps the program version it started on, whichever copy goes on with it: [B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on) |
| 2 | answered | a copy keeps nothing in memory between steps, so it reads what is there now: [the rules](#1-rules) |
| 3 | answered | a call or a schedule starts it, and it never starts itself: [the runtime view](#2-runtime-view-a-function-is-stopped-in-the-middle-of-a-job) |
| 4 | answered | a run that lacks something waits as a row, and holds no function open: [B8](../B8-inputs-import-fail-request/README.md) |
| 5 | answered | a wait on a person is a row, with its deadlines: [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step) |
| 6 | answered | a wake-up that arrives twice finds the run taken, and does nothing: HP-4 in [the rules](#1-rules) |
| 7 | answered | the database refuses another box's row whatever our code asks: HP-1 in [the rules](#1-rules) |
| 8 | answered | the run's budget and each call's deadline, inside the provider's own limits: [section 5](README.md#5-limits-and-cost) |
| 9 | answered | an outside act carries its step's key, so it is done once: HP-3 in [the rules](#1-rules) |
| 10 | answered | two copies take one lock for each run ([side-by-side-on-postgres-test.ts](../../../packages/naive/src/interfaces/tests/side-by-side-on-postgres-test.ts)), and one lock for each box's act: [section 1](README.md#1-tenancy-every-row-carries-its-box-pstack-architect) |
| 11 | answered | a copy stopped part way loses only the step it had not saved: [the runtime view](#2-runtime-view-a-function-is-stopped-in-the-middle-of-a-job) |
| 12 | answered | Naive wakes and goes on by itself; opening an account or publishing needs Torian: [EE-546](../../decisions/EE-546.json) |

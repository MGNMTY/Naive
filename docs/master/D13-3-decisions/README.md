# D13.3 The hosted Naive platform: the decisions layer

Up: [The hosted Naive platform](../D13-hosted-platform/README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Layer: one part of the hosted Naive platform, and what passes between it and the others |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the hosted deployment of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | test: each of the 35 [requirements](requirements.md) names what it rests on, and is proved by a run, never by a page (EE-558) |
| Evidence | runs of 2026-12-26 on a local Postgres, under [what was found](#what-was-found-by-running-it). Nothing ran on Neon |
| Encoded as schema | no |
| Implemented | in part. Of 35 requirements, 0 held, 0 held only against a stand-in, 23 failed and 12 had no test. This was counted on 2026-12-26 on a local checkout that also held the open pull requests, so main alone holds fewer. The rest is not built |
| Fold pass | new 2026-12-26. Torian has not verified it. What he decided is marked under [decisions](#decisions), and everything else is proposed |
| Sources | Torian 2026-12-25 21:14Z (every layer, every aspect, down to the plumbing), 21:38Z (the go), 2026-12-26 07:36Z (bring the layers into the master design) |
| Serves | FD6 |

## What it is

A choice that a rule can make is a row in a DMN table, which a program asks and a founder can read. A choice that needs somebody's judgment is not here: that is a question to a person, in [Decisions](../B6-decisions/README.md).

**How to read it.** A sentence of this view is settled only where [decisions](#decisions) names the record or the message that settled it. All the rest is a proposal that was tried, and Torian may change it.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder | Can read the table that decided for them, and the row that was used. |
| Builder of a process | Writes a rule once, in a table, and learns before it is used that a case has no answer. |
| Auditor | Every answer names the version of the table and the facts it rested on. |

## Context

One of the 15 layers of [the hosted Naive platform](../D13-hosted-platform/README.md). An arrow says which layer hands something to which. What passes is under [relationships](#relationships).

```mermaid
flowchart LR
  me["Decisions"]
  order["Order"] --> me
  me --> records["Records"]
  me --> screens["Screens"]
  me --> traces["Traces"]
```

## Black box

What the layer gives, and what it needs from others. The codes are those of [the requirements](requirements.md).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | A choice that rules can make is read from one table that a founder can read too, and is written nowhere else. (DEC-1) | The limits a business sets. |
| Function | Facts go in, and one answer comes out, with the row that gave it and the version of the table. (DEC-3) | Facts, from the step that asks. |
| Authority | A business may make an answer stricter with a table of its own, and can never make one looser. (DEC-9) | Who the person is, from the [identity layer](../D13-8-identity/README.md). |
| Behavior | The same facts and the same version of a table always give the same answer. (DEC-12) | The step's name and its run, from the [runtime layer](../D13-6-runtime/README.md). |
| Structure | A table is a DMN file of the release, with a version made from its rows. (DEC-15) | A place among the business's rows, from the [records layer](../D13-7-records/README.md). |
| Derivation | Not applicable: the whole layer is derivation. Its answers are asked under function. | None: a table is written, and nothing else is worked out from it. |
| Effects | Not applicable: a decision does nothing by itself. The step that asked for it does. | None. |
| Observation | Whoever reads a decision can see the row that gave it, and the reason written beside that row. (DEC-17) | The spans of the [traces layer](../D13-15-traces/README.md). |

## White box

How each aspect is met. A binding of "none" gives the reason why no code on main stands there on 2026-12-26.

| Aspect | How | Binding |
|---|---|---|
| Purpose | One table for one choice, read by the program and by the founder. | none: no DMN table is on main |
| Function | An engine that exists reads the table. One file of ours stands in front of it, so that the engine can be changed. | none: no DMN engine is on main |
| Authority | Only a founder in person may give the business a table of its own, and only a stricter one. | none: nothing on main lets a business change a table |
| Behavior | The first answer kept for a step of a run stays its answer. | none: the row that keeps an answer is not on main |
| Structure | A table is a file of the release. An answer is one row, kept beside the decisions of people. | `B6:decision` |
| Derivation | The version of a table is worked out from its rows. | none: no DMN table is on main |
| Effects | Asking a table changes nothing outside. | none: this layer has no effect outside |
| Observation | The span of a decision names the table, its version and the row, and no fact. | none: no such span is on main |

The tables, columns, guards and functions each requirement rests on are listed in [the parts](requirements.md#the-parts).

## Relationships

| From and to | What passes | Requirements |
|---|---|---|
| [order](../D13-2-order/README.md) to decisions | the facts of a step, in single words; back: the answer, in single words, which the gateway compares | [5](requirements.md#order-to-decisions) |
| decisions to [records](../D13-7-records/README.md) | the table, its version, the row, the facts and the answer; the run and the step; back: the answer that was kept first | [7](requirements.md#decisions-to-records) |
| decisions to [screens](../D13-9-screens/README.md) | the table's own file; the id of the row that was used | [3](requirements.md#decisions-to-screens) |
| decisions to [traces](../D13-15-traces/README.md) | one span: the table, its version and the row | [3](requirements.md#decisions-to-traces) |

## The table that says which mail leaves from where

The seven rows were decided in [Email for a founder](../C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md), and were words on a page. In the proposal they are one file, `mail.dmn`, which bpmn.io opens and the engine reads:

| # | mail | own_domain | asked_for_it | leaves_from | says_yes |
|---|---|---|---|---|---|
| 1 | naive-to-its-user | - | - | naive | nobody |
| 2 | one-to-one | false | - | the-founders-mailbox | the-founder |
| 3 | one-to-one | true | - | the-founders-mailbox-at-the-business | the-founder |
| 4 | after-a-purchase | true | - | the-email-service | the-limits |
| 5 | to-many | true | true | the-email-service | the-limits |
| 6 | by-an-agent | true | - | the-agents-address | the-limits |
| 7 | - | - | - | nowhere | nobody |

The first row that fits counts. An invitation from a founder with no domain is row 2. A second table, `reply.dmn`, says what a reply makes happen: a clear no stops all mail to that person, whoever read it, and anything else that an AI read goes to the founder.

## What is kept of a decision

One row in the business's own database, `decided`:

| run | step | table | version | row | facts | answer | person | via |
|---|---|---|---|---|---|---|---|---|
| r1 | reply/1 | reply | bd44480fc590 | row-3 | `{"read_as":"later","read_by":"person"}` | `{"what":"write-again-later"}` | d1-ada | |

`via` is empty when the person decided in person, and names the AI or the run when one did it for them.

## Runtime view: a reply is read, and the table changes in between

```mermaid
sequenceDiagram
  participant R as Run
  participant T as reply.dmn
  participant P as Postgres
  participant F as Founder
  R->>T: read_as = later, read_by = person
  alt a fact is missing, or a word is not on the list
    T-->>R: CannotDecide, with the names of the facts
  end
  T-->>R: write-again-later, row 3, version bd44
  R->>P: decide_keep(run, step, table, version, row, facts, answer)
  P-->>R: write-again-later
  Note over R,T: the program dies, and a release changes the table
  R->>T: the same facts
  T-->>R: stop-all-mail-to-them, row 3, another version
  R->>P: decide_keep, the same run and step
  P-->>R: write-again-later, which was decided first
  F->>P: what was decided, and by which row?
```

1. **Start.** A step has its facts and asks the table.
2. **It is kept.** The answer becomes a row before anything is done with it. The run node stays `running`.
3. **Failure path.** The program dies after that, and the table is changed. The step runs again and gets the answer that was kept first.
4. **Failure path.** A fact is missing: nothing is decided, and the names of the missing facts come back.
5. **End.** The answer is the word the chart's gateway compares, and the founder can read the row.

## What was found by running it

Dated evidence, from runs on 2026-12-25 and 2026-12-26. A draft named here is on no branch unless a pull request is named.

| What | Found |
|---|---|
| Does the small TypeScript engine read a table rightly | 200 tables drawn by chance were asked 7,299 questions. It and Apache KIE 10.2.0, an older engine in Java, gave the same answer to every one |
| Is a table safe to use as it is written | not by itself. "Under 50" and "over 50" leave exactly 50 with no answer, and no engine warns. The draft asks a table every case it can have, and refuses one with a hole, a double or a dead row |
| Does a file that an engine reads also open in bpmn.io | not always: with one id used twice both engines answered, and bpmn.io showed nothing. That is refused now too |
| Can a model talk a table into something | a word that is not on the list decides nothing |

## Models

No TLA+ or Lean model belongs to this view yet. The runs above are its evidence.

## Quality

The four questions beyond "does it work", for the layer itself ([ISO/IEC 25010](ref:iso-iec-25010)). Those of each connection stand with it in [the requirements](requirements.md).

| Characteristic | Question | What must hold |
|---|---|---|
| Reliability: fault tolerance | What happens on each error? | When a fact is missing nothing is decided, and the missing facts are named, so that somebody can be asked for them. (DEC-4) A word that a model made up decides nothing. (DEC-10) A build stops when one of its tables is refused. (DEC-16) |
| Functional suitability and capacity | What happens at the edges? | No rule that a table holds is written a second time in code. (DEC-2) Every case there can be has one answer. A table with a hole, two rows for one case or a row nobody reaches is refused before it is used. (DEC-5) Both tables of an invitation answer each of their cases, and need all their rows. (DEC-6) And 3 more in [the requirements](requirements.md#the-decisions-layer-itself). |
| Functional correctness, side by side | What if two happen at once? | Twenty programs that make one decision at once keep one, and all get that answer. (DEC-14) |
| Reliability: recoverability | What if it dies halfway? | A step that runs again keeps the answer it had, also when the table has changed since. (DEC-13) |

## Standards

- [DMN](https://www.omg.org/spec/DMN/) (OMG): the file format of a table and what its cells mean. Adopted by EE-550; its catalogue record is open work below.
- Compared with: Apache KIE 10.2.0, an older engine other people wrote, as a second reading of the same tables.

## Decisions

Settled:

| Point | Settled by |
|---|---|
| Decisions a rule can make are DMN tables, run by an engine that exists | [EE-550](../../decisions/EE-550.json) |
| Naive decides within the business's limits, and keeps who or what decided, on which inputs | [EE-542](../../decisions/EE-542.json) |
| Which mail leaves from where is a table every business starts with and may make stricter | [EE-555](../../decisions/EE-555.json) |
| A clear no counts at once, whoever read it, and the founder confirms the rest | [EE-561](../../decisions/EE-561.json) |
| The tables run on `@smarthorizon-labs/dmn` 0.1.0, Apache 2.0 | [EE-592](../../decisions/EE-592.json) |

Proposed, and not decided:

| Point | Recommendation |
|---|---|
| How the engine can be replaced | It is kept behind one file. It is young, from October 2026, with one company behind it, so a test holds its answers against Apache KIE's. KIE itself is the way out, at the price of a Java service. |
| What a business may change | Stricter only, for every table, and only by a founder in person. |
| Every case is asked before a table is used | A table with a hole, two rows for one case or a row nobody reaches stops the build. |
| What is kept of a decision | One row that is never changed. Its facts are single words, so no guest is named in it. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for the decisions layer.

| # | State | Answer |
|---|---|---|
| 1 | answered | a missing or unknown fact decides nothing and is named: [the decisions layer itself](requirements.md#the-decisions-layer-itself) |
| 2 | answered | a step asks with the facts it has then, and that answer stays: [the runtime view](#runtime-view-a-reply-is-read-and-the-table-changes-in-between) |
| 3 | answered | a step of a run asks: [the runtime view](#runtime-view-a-reply-is-read-and-the-table-changes-in-between) |
| 4 | answered | the last row says what holds when nothing else fits, or every case has its row: [the table](#the-table-that-says-which-mail-leaves-from-where) |
| 5 | not applicable | a table answers at once |
| 6 | answered | the same step a second time gets the first answer: [the runtime view](#runtime-view-a-reply-is-read-and-the-table-changes-in-between) |
| 7 | open | not built: a founder who gives the business a stricter table: [the decisions layer itself](requirements.md#the-decisions-layer-itself) |
| 8 | answered | a table with more than 20,000 cases is refused: [the decisions layer itself](requirements.md#the-decisions-layer-itself) |
| 9 | answered | a decision is not taken back; the step after it is, in its own way: [what is kept](#what-is-kept-of-a-decision) |
| 10 | answered | twenty at once keep one row: [the decisions layer itself](requirements.md#the-decisions-layer-itself) |
| 11 | answered | the row is written before anything is done: [the runtime view](#runtime-view-a-reply-is-read-and-the-table-changes-in-between) |
| 12 | answered | each row names the version that decided: [what is kept](#what-is-kept-of-a-decision) |

## Open work

| What | Who has it |
|---|---|
| Choose the engine | Torian, asked on 2026-12-26 |
| Bring the two tables, the check of their cases and the kept row to main | the build of this layer |
| Let a founder give the business a stricter table | the build of this layer |
| Give DMN a record in the standards catalogue | the terms unit |

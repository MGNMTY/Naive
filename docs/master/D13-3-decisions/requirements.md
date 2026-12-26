# D13.3 The hosted Naive platform: what the decisions layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 35 requirements of the decisions layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The decisions layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| DEC-1 | purpose | works | A choice that rules can make is read from one table that a founder can read too, and is written nowhere else. | `MAIL`, `decide` |
| DEC-2 | purpose | edges | No rule that a table holds is written a second time in code. | `MAIL`, `REPLY` |
| DEC-3 | function | works | Facts go in, and one answer comes out, with the row that gave it and the version of the table. | `decide`, `Answer` |
| DEC-4 | function | each error | When a fact is missing nothing is decided, and the missing facts are named, so that somebody can be asked for them. | `CannotDecide` |
| DEC-5 | function | edges | Every case there can be has one answer. A table with a hole, two rows for one case or a row nobody reaches is refused before it is used. | `readTable`, `casesOf`, `BadTable` |
| DEC-6 | function | edges | Both tables of an invitation answer each of their cases, and need all their rows. | `MAIL`, `REPLY`, `casesOf` |
| DEC-7 | function | edges | A table too large to be asked in every case is refused and not trusted. | `casesOf` |
| DEC-8 | function | edges | Our engine reads a table as Apache KIE does, an older engine that other people wrote. | `asked` |
| DEC-9 | authority | works | A business may make an answer stricter with a table of its own, and can never make one looser. | `stricter` |
| DEC-10 | authority | each error | A word that a model made up decides nothing. | `CannotDecide`, `decide` |
| DEC-11 | authority | edges | Only a founder, in person, gives a business a table of its own or changes it. | `stricter` |
| DEC-12 | behavior | works | The same facts and the same version of a table always give the same answer. | `decide`, `Table` |
| DEC-13 | behavior | dies halfway | A step that runs again keeps the answer it had, also when the table has changed since. | `decide_keep` |
| DEC-14 | behavior | two at once | Twenty programs that make one decision at once keep one, and all get that answer. | `decide_keep` |
| DEC-15 | structure | works | A table is a DMN file of the release, with a version made from its rows. | `dmnOf`, `Table` |
| DEC-16 | structure | each error | A build stops when one of its tables is refused. | `readTable` |
| DEC-17 | observation | works | Whoever reads a decision can see the row that gave it, and the reason written beside that row. | `Answer`, `dmnOf` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: A table is for one choice, whatever becomes of the step that asked.
- function, two at once, dies halfway: To ask a table changes nothing, so it can be asked again at any time.
- authority, two at once, dies halfway: Who may read what was decided is asked where it is kept.
- behavior, each error, edges: A table has no states. It answers, or it says what it lacks.
- structure, edges, two at once, dies halfway: Two hit policies, and one table in a file: anything beyond that is refused when it is read.
- derivation, works, each error, edges, two at once, dies halfway: The whole layer is derivation. Its answers are asked under function.
- effects, works, each error, edges, two at once, dies halfway: A decision does nothing by itself. The step that asked for it does.
- observation, each error, edges, two at once, dies halfway: What is kept of a decision, and its span, are asked on the two connections below.

## Order to decisions

What passes:

- the facts of a step, in single words
- back: the answer, in single words, which the gateway compares

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ORD-DEC-1 | purpose | works | The chart draws where the ways part, and a table says which one is taken. | `inOrder`, `decide` |
| ORD-DEC-2 | function | works | The answer of a table becomes the word that the gateway compares. | `inOrder`, `Answer` |
| ORD-DEC-3 | function | each error | Every word a table can answer has a way in the chart, or falls to the default on purpose. | `inOrder`, `Table` |
| ORD-DEC-4 | function | each error | When a fact is missing the run waits for it and does not take the default. | `CannotDecide`, `inOrder` |
| ORD-DEC-5 | structure | works | The task that asks a table names the table in the chart's file, in BPMN's own way. | `inOrder` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The two have the same parts to play in every run.
- function, edges, two at once, dies halfway: What holds for one word holds for any other.
- authority, works, each error, edges, two at once, dies halfway: The chart only follows the answer. It has no right that the table lacks.
- behavior, works, each error, edges, two at once, dies halfway: A table answers at once, so the chart never waits for one.
- structure, each error, edges, two at once, dies halfway: An unknown name is refused like any step that no program knows.
- derivation, works, each error, edges, two at once, dies halfway: The chart works nothing out from the answer.
- effects, works, each error, edges, two at once, dies halfway: Nothing leaves Naive between a chart and a table.
- observation, works, each error, edges, two at once, dies halfway: The row that was used is in the span of the decision, inside the span of the step.

## Decisions to records

What passes:

- the table, its version, the row, the facts and the answer
- the run and the step
- back: the answer that was kept first

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| DEC-REC-1 | purpose | works | What Naive decided by itself can be read afterwards, by whoever may read it. | `decided` |
| DEC-REC-2 | function | works | A decision is one row: table, version, row, facts, answer, run, step, and the person or AI it was made for. | `decided`, `decide_keep` |
| DEC-REC-3 | function | each error | What the table says of a reply and what the database lets through are the same. | `REPLY`, `read_not_decided` |
| DEC-REC-4 | authority | works | Another business sees none of it, and a helper with no right to it neither. | `decided` |
| DEC-REC-5 | behavior | works | A decision that was made is never changed or taken away. A new one stands beside it. | `decided` |
| DEC-REC-6 | structure | edges | The facts of a decision hold single words and numbers, and no name, address or sentence of a guest. | `Facts`, `decided` |
| DEC-REC-7 | derivation | works | What became of an invitation can be followed back to the decision that led to it. | `decided`, `outreach` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A decision is kept for the same reason whatever came of it.
- function, edges, two at once, dies halfway: The row is written in one transaction, and its key is the run and the step.
- authority, each error, edges, two at once, dies halfway: The guard is the same that every table of a business has.
- behavior, each error, edges, two at once, dies halfway: Two at once and a step that runs again are asked in the decisions layer itself.
- structure, works, each error, two at once, dies halfway: It is one table with one key.
- derivation, each error, edges, two at once, dies halfway: It is a question to two tables that do not change.
- effects, works, each error, edges, two at once, dies halfway: To keep a decision touches nothing outside.
- observation, works, each error, edges, two at once, dies halfway: The row is itself what is there to be seen.

## Decisions to screens

What passes:

- the table's own file
- the id of the row that was used

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| DEC-SCR-1 | purpose | works | A founder can read the table that decides for them, and see which row was used. | `PAGE`, `decided` |
| DEC-SCR-2 | function | works | bpmn.io opens the very file that decides, with all its rows. | `dmnOf`, `MAIL` |
| DEC-SCR-3 | function | each error | A file that bpmn.io cannot show is refused when it is read. | `readTable` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: To read a table is the same act in every case.
- function, edges, two at once, dies halfway: A table is a page to look at. A founder does not edit it there.
- authority, works, each error, edges, two at once, dies halfway: Naive's tables are the same for every business and hold no secret. A business's own table is seen by whoever may see its records.
- behavior, works, each error, edges, two at once, dies halfway: The page of a table never changes while it is open, since a table changes with a release.
- structure, works, each error, edges, two at once, dies halfway: The page adds no shape. The logo of bpmn.io stays on it, as on the charts.
- derivation, works, each error, edges, two at once, dies halfway: The page marks the row that was kept, and asks no table again.
- effects, works, each error, edges, two at once, dies halfway: A look at a table has no effect outside.
- observation, works, each error, edges, two at once, dies halfway: That somebody looked is asked in the screens layer, for every page alike.

## Decisions to traces

What passes:

- one span: the table, its version and the row

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| DEC-TRA-1 | purpose | works | Somebody who follows a run sees each choice that was made on the way. | `decide`, `naiveTracer` |
| DEC-TRA-2 | function | works | The span of a decision holds the table, its version and the row. | `decide` |
| DEC-TRA-3 | authority | works | The span holds no fact, since a fact can tell of a guest. | `decide`, `Facts` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A choice is looked up in the same way however the run went on.
- function, each error, edges, two at once, dies halfway: When a fact is missing the span ends with that error, like any span.
- authority, each error, edges, two at once, dies halfway: Who opens the trace of a run is asked in the traces layer, and a decision is inside that trace.
- behavior, works, each error, edges, two at once, dies halfway: The span of a decision is over in the moment the table answers.
- structure, works, each error, edges, two at once, dies halfway: The span of a decision has the one shape every span has, with three words more.
- derivation, works, each error, edges, two at once, dies halfway: How often each row was used is counted from the kept rows and not from spans.
- effects, works, each error, edges, two at once, dies halfway: The span goes where all spans go.
- observation, works, each error, edges, two at once, dies halfway: This connection is nothing but observation.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| invitation/decide.ts | `readTable`, `decide`, `asked`, `casesOf`, `stricter`, `Table`, `Answer`, `Facts`, `BadTable`, `CannotDecide` | a draft, on no branch |
| invitation/decide-file.ts | `MAIL`, `REPLY`, `dmnOf` | a draft, on no branch |
| invitation/decided.sql | `decided`, `decide_keep` | a draft, on no branch |
| invitation/order.ts | `inOrder` | a draft, on no branch |
| invitation/choices.sql | `read_not_decided` | a draft, on no branch |
| invitation/tables.sql | `outreach` | a draft, on no branch |
| interfaces/page/browser/html.ts | `PAGE` | pull request 1710 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |

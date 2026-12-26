# D13.4 The hosted Naive platform: what the rules layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 33 requirements of the rules layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The rules layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUL-1 | purpose | works | What is wrong between records that are each right by themselves is found, and said in words a founder can act on. | `check`, `Found` |
| RUL-2 | purpose | edges | What may never be broken, not for a moment, is a guard in Postgres, and a rule here only looks for the rest. | `check`, `still_welcome` |
| RUL-3 | function | works | Each finding names one record, one rule and what to do, and says whether it must be mended or is only good to know. | `Found` |
| RUL-4 | function | each error | A file with no rule, a rule about nothing, a rule with no words, or a column that is not there is refused, with every fault named. | `readRules`, `BadRules` |
| RUL-5 | function | edges | A business where all is right hears nothing, and one with no records neither. | `check` |
| RUL-6 | function | edges | The engine finds what Apache Jena finds, an older engine that other people wrote, and what the same rules in plain code find. | `check` |
| RUL-7 | function | edges | Five thousand rows are checked in under five seconds. | `check` |
| RUL-8 | function | edges | A word with quotes, line breaks or brackets in it stays a word, and never becomes part of the graph. | `graphOf` |
| RUL-9 | authority | works | Nobody can turn off a rule for their own business, and a founder can say of one finding that it is all right, with a reason. | `Found` |
| RUL-10 | behavior | works | A finding is gone as soon as the record is mended. Nobody ticks it off. | `check` |
| RUL-11 | behavior | two at once | Two writes at once, each right when it was asked about, are found afterwards when they are wrong together. | `check` |
| RUL-12 | structure | works | The rules are one file of the release, in SHACL, with a version made from its text, and each rule has a name. | `readRules`, `Rules` |
| RUL-13 | structure | each error | A build stops when its rules ask for a table or a column that the tables do not have. | `readRules` |
| RUL-14 | derivation | works | What is found is worked out from the records each time, and is kept in no table. | `check`, `reading` |
| RUL-15 | derivation | edges | What a run lacks before it can start is worked out in one place, and no rule here says it a second time. | `Rules` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: A rule is there for one thing, whatever became of the program that wrote the records.
- function, two at once, dies halfway: To check changes nothing, so it can be done again at any time, and side by side.
- authority, each error, edges, two at once, dies halfway: Who sees which records is asked where the records are read.
- behavior, each error, edges, dies halfway: A finding has no states of its own. It is there or it is not.
- structure, edges, two at once, dies halfway: The file is read whole or refused whole.
- derivation, each error, two at once, dies halfway: There is nothing kept that could be out of date.
- effects, works, each error, edges, two at once, dies halfway: A check touches nothing, inside or outside.
- observation, works, each error, edges, two at once, dies halfway: What can be seen of a check is asked on the connection to the traces.

## Rules to harness

What passes:

- the findings about a record, beside the record

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUL-HAR-1 | purpose | works | The founder's AI hears what is wrong with a record when it reads it, and can put it right with the founder. | `Found`, `TOOLS` |
| RUL-HAR-2 | function | works | The findings come with the record, in the words of the rule, and the AI asks for nothing extra. | `Found`, `TOOLS` |
| RUL-HAR-3 | authority | works | The AI gets findings only about records that it may read itself. | `reading`, `TOOLS` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The AI hears a finding for that reason only.
- function, each error, edges, two at once, dies halfway: An answer that is too long is asked in the harness layer.
- authority, each error, edges, two at once, dies halfway: The rights of an AI are asked on the connection from identity to the harness.
- behavior, works, each error, edges, two at once, dies halfway: The AI hears of a finding when it reads, and is never called because of one.
- structure, works, each error, edges, two at once, dies halfway: A finding has the same four things for an AI as for a person.
- derivation, works, each error, edges, two at once, dies halfway: The AI works out nothing. Code has checked already.
- effects, works, each error, edges, two at once, dies halfway: What the AI then does is a write like any other.
- observation, works, each error, edges, two at once, dies halfway: The call of the tool has its span, and the check is inside it.

## Records to rules

What passes:

- the rows of the tables a rule names, with only the columns it names
- the foreign keys, as links

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| REC-RUL-1 | purpose | works | The rules are asked of the real rows, and of no copy that could be older. | `reading`, `interview`, `contact`, `outreach` |
| REC-RUL-2 | function | works | A row becomes a thing, its table the kind of thing, and a foreign key a link from one to the other. | `graphOf`, `Line`, `interview_need`, `need` |
| REC-RUL-3 | function | each error | When the rows cannot be read it says so, and never that nothing is wrong. | `reading`, `check` |
| REC-RUL-4 | authority | works | The rows of another business are never in it. | `reading` |
| REC-RUL-5 | authority | edges | Somebody who may read only some records gets findings about those alone, and is told that not all was looked at. | `reading`, `need` |
| REC-RUL-6 | authority | edges | Only the columns that a rule names are read, so no name, address or sentence of a guest is. | `Asks`, `reading` |
| REC-RUL-7 | behavior | works | The rows are of one moment, since one statement reads them all. | `reading` |
| REC-RUL-8 | structure | works | Which columns are read is taken from the rules themselves, and is listed nowhere else. | `Asks`, `readRules` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The records are read for the same reason every time.
- function, edges, two at once, dies halfway: Rows with odd words in them are asked in the rules layer itself.
- authority, each error, two at once, dies halfway: The rights are those that every read of these tables has.
- behavior, each error, edges, two at once, dies halfway: A read has no steps that could be left half done.
- structure, each error, edges, two at once, dies halfway: A column that is not there is refused before any row is read.
- derivation, works, each error, edges, two at once, dies halfway: The graph is made for one check and thrown away.
- effects, works, each error, edges, two at once, dies halfway: To read rows changes nothing outside.
- observation, works, each error, edges, two at once, dies halfway: The read is in the span of the check.

## Rules to screens

What passes:

- findings: the record, the rule, what to do, and whether it must be mended

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUL-SCR-1 | purpose | works | A founder sees what is wrong next to the record it is about, and not on a page of its own. | `PAGE`, `Found` |
| RUL-SCR-2 | function | works | The page shows the words of the rule and the step that mends it, and never the name of the rule. | `PAGE`, `Found` |
| RUL-SCR-3 | function | edges | Many findings of one rule are shown as one line with a count. | `PAGE` |
| RUL-SCR-4 | behavior | works | After a founder mends a record the page checks again by itself. | `PAGE`, `check` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A finding is shown to be mended, whichever it is.
- function, each error, two at once, dies halfway: A page that cannot load is asked in the screens layer.
- authority, works, each error, edges, two at once, dies halfway: The page shows a finding to whoever may open the record.
- behavior, each error, edges, two at once, dies halfway: The page keeps no finding, so none can be left standing.
- structure, works, each error, edges, two at once, dies halfway: The page adds nothing to the four things a finding has.
- derivation, works, each error, edges, two at once, dies halfway: The count is taken from the findings that are on the page.
- effects, works, each error, edges, two at once, dies halfway: Nothing leaves Naive when a finding is shown.
- observation, works, each error, edges, two at once, dies halfway: That a founder looked at a finding is asked in the screens layer, like any look.

## Rules to traces

What passes:

- one span: the version of the rules, how many records, how many findings

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| RUL-TRA-1 | purpose | works | Somebody who asks why a founder was told something can see which version of the rules said it. | `check`, `naiveTracer` |
| RUL-TRA-2 | function | works | The span of a check holds the version of the rules, how many records it read and how many findings it had. | `check` |
| RUL-TRA-3 | authority | works | The span names no record. | `check` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: It is the same question whatever was found.
- function, each error, edges, two at once, dies halfway: A check that fails ends its span with the error, like any span.
- authority, each error, edges, two at once, dies halfway: Who opens a trace is asked in the traces layer.
- behavior, works, each error, edges, two at once, dies halfway: The span is as long as the check.
- structure, works, each error, edges, two at once, dies halfway: The span has the shape of every other, with three numbers more.
- derivation, works, each error, edges, two at once, dies halfway: Nothing is worked out from these spans.
- effects, works, each error, edges, two at once, dies halfway: The span of a check goes the way of all spans.
- observation, works, each error, edges, two at once, dies halfway: This connection is itself how a check is observed.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| invitation/rules.ts | `readRules`, `check`, `reading`, `graphOf`, `Rules`, `Found`, `Asks`, `Line`, `BadRules` | a draft, on no branch |
| invitation/tables.sql | `contact`, `outreach`, `interview`, `need`, `interview_need`, `still_welcome` | a draft, on no branch |
| interfaces/page/browser/html.ts | `PAGE` | pull request 1710 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |
| interfaces/mcp/server.ts | `TOOLS` | on main, with parts of it changed in open pull requests |

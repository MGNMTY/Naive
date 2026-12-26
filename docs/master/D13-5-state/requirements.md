# D13.5 The hosted Naive platform: what the state layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 36 requirements of the state layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The state layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| STA-1 | purpose | works | The states of a thing are written once, as a chart, and Postgres, the screens and the runs all follow that one chart. | `outreach`, `interview`, `tableOf` |
| STA-2 | purpose | edges | Every kind of record that has a state has a chart, contacts and needs too. | `kindProblems` |
| STA-3 | function | works | An event takes a thing from one state to one other, or it is refused and nothing changes. | `step` |
| STA-4 | function | each error | A refused move says why: there is no such move, it is not yours to say, or it is too early. | `may_move` |
| STA-5 | function | edges | From every state a thing can come to an end, and every state can be reached. | `kindProblems`, `outreach` |
| STA-6 | authority | works | Only the tool says that a mail left, only a person says that they sent one themselves, and only the clock ends a wait. | `move`, `may_move` |
| STA-7 | authority | each error | Who may make a move is the same in the chart and in Postgres, for every move and everybody. | `move`, `goes` |
| STA-8 | behavior | works | An invitation with no answer is given up after 14 days, and a late answer still counts. | `DAYS_FOR_AN_ANSWER`, `replay` |
| STA-9 | behavior | works | The 14 days end by themselves: the business's own timers write the silence down. | `DAYS_FOR_AN_ANSWER`, `move` |
| STA-10 | behavior | two at once | When an answer and the end of the wait come at the same moment, the answer is what stays. | `may_move` |
| STA-11 | behavior | each error | The machine does what the standard for statecharts says, for states inside states too. | `step`, `configOf` |
| STA-12 | structure | works | The chart is code that a studio can open and show, and nobody changes it there. | `configOf` |
| STA-13 | structure | each error | A chart that is written wrong does not build. | `kindProblems` |
| STA-14 | structure | edges | A release that takes a state away is stopped while a row stands in it, and the rows are named. | `astray`, `tableOf` |
| STA-15 | derivation | works | What a screen offers is worked out from the chart: what this person may do, from this state, now. | `mayNow` |
| STA-16 | derivation | each error | The state of a row is what its history leads to, step by step on the chart. | `replay`, `goes` |
| STA-17 | observation | works | One can count how many things stand in each state, and how long they have. | `outreach` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: What a chart is for does not change with an error. What it then refuses is asked under function.
- function, two at once, dies halfway: One move is one transaction on one row. Two at once are asked under behavior.
- authority, edges, two at once, dies halfway: Whether somebody may write the record at all is asked in the records layer, and comes first.
- behavior, edges, dies halfway: The edges of a chart are its first state and its last ones, which are asked under function.
- structure, two at once, dies halfway: The list of moves changes with a release, in one transaction.
- derivation, edges, two at once, dies halfway: The same answer comes out however often it is worked out.
- effects, works, each error, edges, two at once, dies halfway: A move changes nothing outside. What a state starts, such as a mail, belongs to the runtime.
- observation, each error, edges, two at once, dies halfway: A refused move is seen in its trace, which is asked under records to traces.

## State to records

What passes:

- the list of moves: kind, state before, event, state after, and who may
- back: the versions of a row, as a walk

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| STA-REC-1 | purpose | works | Postgres lets a row change its state only as the chart of its kind allows, whoever writes. | `move`, `may_move`, `version` |
| STA-REC-2 | function | works | The list of moves in the database is written out from the charts, and nobody keeps it by hand. | `tableOf`, `move`, `version` |
| STA-REC-3 | function | edges | A kind of row that has no chart, such as a contact or a need, takes any change of its state. | `contact`, `need`, `move` |
| STA-REC-4 | behavior | two at once | Two writes that move one row at once leave it where one of them put it, and the history shows both or one. | `may_move`, `version` |
| STA-REC-5 | structure | edges | A release changes the list of moves and the tables in one transaction. | `tableOf`, `astray`, `version` |
| STA-REC-6 | derivation | works | The versions of a row, read in order, are a walk on its chart. | `replay`, `version` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The guard is there for every write alike.
- function, each error, two at once, dies halfway: What a refused move says is asked in the state layer itself.
- authority, works, each error, edges, two at once, dies halfway: Who may make a move is asked in the state layer. Who may write the row at all is asked in the records layer.
- behavior, works, each error, edges, dies halfway: A move is part of the write that carries it, so it is kept or lost with it.
- structure, works, each error, two at once, dies halfway: The state is one column of the row.
- derivation, each error, edges, two at once, dies halfway: The walk is read from rows that never change.
- effects, works, each error, edges, two at once, dies halfway: A state in a table does nothing outside by itself.
- observation, works, each error, edges, two at once, dies halfway: How long things stand in a state is asked in the state layer.

## State to screens

What passes:

- the state of a thing
- what this person may do with it now

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| STA-SCR-1 | purpose | works | A founder is offered only what can be done with a thing now. | `mayNow`, `PAGE` |
| STA-SCR-2 | function | works | The buttons of a thing are the moves of its chart for the person who looks, and no button is written by hand. | `mayNow`, `PAGE` |
| STA-SCR-3 | function | edges | A thing that is over offers nothing. | `mayNow` |
| STA-SCR-4 | function | two at once | A button that was right when the page opened, and is not any more, says what has happened since. | `may_move`, `PAGE` |
| STA-SCR-5 | structure | works | Each state has words that a founder reads in place of its name in the code. | `outreach`, `PAGE` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The offer has one use, on every page.
- function, each error, dies halfway: A press that does not get through is asked in the screens layer.
- authority, works, each error, edges, two at once, dies halfway: A button gives no right. Postgres asks again when it is pressed.
- behavior, works, each error, edges, two at once, dies halfway: The page follows the row, and has no state of the thing of its own.
- structure, each error, edges, two at once, dies halfway: The words belong to the state, whatever led there.
- derivation, works, each error, edges, two at once, dies halfway: That the offer is worked out from the chart is asked in the state layer.
- effects, works, each error, edges, two at once, dies halfway: To offer a button does nothing.
- observation, works, each error, edges, two at once, dies halfway: A press is a write, and is seen as one.

## State to order

What passes:

- the state in which each end of the order leaves the thing
- the events that move it

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| STA-ORD-1 | purpose | works | The order of the work and the state of the thing it works on never tell two stories. | `outreach`, `readChart` |
| STA-ORD-2 | function | works | Every way through the order is a walk that the thing can make, and at each end the thing is in the state that the end means. | `goes`, `readChart`, `inOrder` |
| STA-ORD-3 | function | edges | For every state that a thing can be in, the order says what comes next. | `outreach`, `readChart` |
| STA-ORD-4 | behavior | works | What somebody does to the thing by hand is heard by the order, which then goes on from there. | `outreach`, `inOrder` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: It is a comparison of two charts, made before anything runs.
- function, each error, two at once, dies halfway: A step that fails is drawn in the order, and is one of the ways.
- authority, works, each error, edges, two at once, dies halfway: The order moves a thing only through the same guard as everybody.
- behavior, each error, edges, two at once, dies halfway: What the order does with a word it hears is asked in the order layer.
- structure, works, each error, edges, two at once, dies halfway: The two charts stay two files, in BPMN and in code.
- derivation, works, each error, edges, two at once, dies halfway: Neither chart is worked out from the other.
- effects, works, each error, edges, two at once, dies halfway: To compare two charts sends nothing.
- observation, works, each error, edges, two at once, dies halfway: The step of a run and the state of its row are both kept, each in its place.

## State to runtime

What passes:

- how long a wait lasts, and the move that ends it

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| STA-RUN-1 | purpose | works | A wait that a chart draws ends by itself, with nobody there. | `DAYS_FOR_AN_ANSWER`, `Invite` |
| STA-RUN-2 | function | works | The run and the chart use one number of days, which is written once. | `DAYS_FOR_AN_ANSWER`, `Invite` |
| STA-RUN-3 | function | two at once | An answer that comes while the wait ends wins, also over the clock. | `may_move` |
| STA-RUN-4 | authority | works | Only the clock ends a wait. A person who tries is refused. | `may_move`, `goes` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: A wait has the one purpose, to end.
- function, each error, edges, dies halfway: A timer that is late or was asleep is asked in the runtime layer.
- authority, each error, edges, two at once, dies halfway: The clock of a business has that one right.
- behavior, works, each error, edges, two at once, dies halfway: How a timer lives through a crash is asked in the runtime layer.
- structure, works, each error, edges, two at once, dies halfway: The timer is a part of the chart, beside the state it ends.
- derivation, works, each error, edges, two at once, dies halfway: When a wait ends is counted from the time of the version that began it.
- effects, works, each error, edges, two at once, dies halfway: The end of a wait sends no mail. The reminder is a step of the order.
- observation, works, each error, edges, two at once, dies halfway: The move that the clock makes is a version like any other, with the clock as its writer.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| packages/kernel/src/machine/machine.ts | `step`, `replay`, `kindProblems` | on main, with parts of it changed in open pull requests |
| packages/kernel/src/machine/macrostep.ts | `configOf` | on main, with parts of it changed in open pull requests |
| invitation/states.ts | `outreach`, `interview`, `goes`, `mayNow`, `tableOf`, `DAYS_FOR_AN_ANSWER` | a draft, on no branch |
| invitation/states.sql | `move`, `may_move`, `astray` | a draft, on no branch |
| invitation/tables.sql | `contact`, `need` | a draft, on no branch |
| store/postgres/tables.sql | `version` | pull request 1709 |
| interfaces/page/browser/html.ts | `PAGE` | pull request 1710 |
| invitation/order.ts | `readChart`, `inOrder` | a draft, on no branch |
| invitation/invite.ts | `Invite` | a draft, on no branch |

# D13.2 The hosted Naive platform: what the order layer must do

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table).

These are the 35 requirements of the order layer and of the connections that are drafted with it, asked in every aspect and with the same five questions (EE-556). They are proposed, except where [the view's decisions](README.md#decisions) name what settled a point. Whether one holds is never written here. It is worked out from recorded runs of its proof (EE-558).

## The order layer itself

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ORD-1 | purpose | works | What has to follow what in a process is drawn in one chart, and the run follows the chart. | `readChart`, `inOrder` |
| ORD-2 | purpose | edges | An activity that nothing has to come before is in no chart. It begins when its inputs are there. | `Chart` |
| ORD-3 | function | works | Every way through the chart leads to the end it draws, and the run says which end it reached. | `inOrder`, `Node` |
| ORD-4 | function | each error | A chart with a part that Naive does not run is refused by the id of that part, before any run begins. | `readChart`, `BadChart` |
| ORD-5 | function | each error | A chart that is wrong in itself is refused with everything that is wrong at once: a circle with no way out, a step nothing leads to, a choice with no default, a step no program knows. | `BadChart`, `joinOf` |
| ORD-6 | function | edges | Charts put together by chance do exactly the steps they were put together from. | `inOrder`, `joinOf` |
| ORD-7 | function | edges | An engine that other people wrote takes the same way through the same file. | `readChart`, `inOrder` |
| ORD-8 | authority | works | A person's task goes on when that person has answered in person, and an AI's word is not taken for it. | `heard` |
| ORD-9 | authority | edges | Only a release of Naive changes a chart. A founder chooses where to begin and what to do next. | `versionOf` |
| ORD-10 | behavior | works | Two activities that do not need each other run at the same time, and what follows waits for both. | `joinOf`, `inOrder` |
| ORD-11 | behavior | each error | A step that ends in a way the chart draws takes that way. One that ends in a way the chart does not draw ends the run, with the reason. | `TurnedDown`, `Steps` |
| ORD-12 | behavior | edges | A chart never begins an activity whose inputs are not there. It waits, and looks again when it is told. | `Lacks`, `lookAgain` |
| ORD-13 | behavior | edges | An activity in a circle is done anew each time round. | `inOrder` |
| ORD-14 | behavior | two at once | When a reply and the end of the wait come in the same moment, one way is taken, and the other does nothing more. | `firstOf` |
| ORD-15 | behavior | dies halfway | A run whose program died goes on from where it waited, in the same chart, and does no finished step again. | `inOrder`, `heard` |
| ORD-16 | structure | works | A run keeps the version of the chart it began with. A new run takes the newest. | `versionOf`, `chartOf` |
| ORD-17 | structure | each error | A program that no longer carries the chart of an open run says so and does nothing. | `ChartGone`, `chartOf` |
| ORD-18 | structure | each error | A release that takes out a chart is stopped while a run is still open in it. | `versionOf` |
| ORD-19 | structure | edges | Moving the boxes of a chart makes no new version of it. | `versionOf`, `withPicture` |
| ORD-20 | derivation | works | Which way is taken at a choice comes from what the steps gave back, by a rule in the chart, and never from a model's advice. | `Facts`, `Node` |
| ORD-21 | derivation | edges | A choice that no condition fits takes the way drawn as the default. | `Node` |
| ORD-22 | observation | works | Where a run stands can be said in the words of the chart. | `heard`, `Node` |

What does not apply here, and why:

- purpose, each error, two at once, dies halfway: The chart has one purpose, and an ending or a second run does not change it.
- function, two at once, dies halfway: One run is one walk through the chart. Two activities at once are asked under behavior.
- authority, each error, two at once, dies halfway: A chart gives nobody a right. What a step may do is asked where it reads, writes or sends.
- structure, two at once, dies halfway: A chart is a file of the release. Two programs of one release carry the same one.
- derivation, each error, two at once, dies halfway: A condition compares one word with another. It cannot fail, and it reads only its own run.
- effects, works, each error, edges, two at once, dies halfway: A chart does nothing outside. Its steps do, each through its own port.
- observation, each error, edges, two at once, dies halfway: How a run ended, and that it ended once, is asked in the runtime layer.

## Order to runtime

What passes:

- steps, each named by its id in the chart and its visit
- waits for a message, a person or a time
- back: the end that was reached, and what is known then, in single words

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ORD-RUN-1 | purpose | works | The order of an invitation is taken from its chart, and is not written a second time in the program. | `inOrder`, `Invite` |
| ORD-RUN-2 | function | works | Each service task becomes one step the runtime remembers, and each wait one that survives a program. | `inOrder`, `engine` |
| ORD-RUN-3 | function | edges | A message that comes before the run waits for it is kept, and used when the run gets there. | `heard` |
| ORD-RUN-4 | behavior | each error | A step that is taking too long is stopped by its own time limit, and the chart then takes the way drawn for it or ends. | `Steps` |
| ORD-RUN-5 | behavior | dies halfway | A release with a changed chart leaves every open run in its old one, on Postgres too. | `chartOf`, `engine` |
| ORD-RUN-6 | structure | works | A step's name in the journal is its id in the chart and the number of the visit, so changing its title loses nothing. | `inOrder`, `Node` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: What the runtime is for is asked in its own layer.
- function, each error, two at once, dies halfway: A step that fails, runs twice or is cut off is the runtime's own concern, chart or no chart.
- authority, works, each error, edges, two at once, dies halfway: A run has the rights its starter gave it, and a chart cannot add to them.
- behavior, works, edges, two at once: Waiting, waking and one program at a time are the runtime's.
- structure, each error, edges, two at once, dies halfway: The journal's own rows are asked in the runtime layer.
- derivation, works, each error, edges, two at once, dies halfway: The runtime works nothing out from a chart.
- effects, works, each error, edges, two at once, dies halfway: Between the two nothing leaves Naive.
- observation, works, each error, edges, two at once, dies halfway: What the runtime tells of a step goes to the traces, and is asked there.

## Order to screens

What passes:

- the chart's own file, with the place of every box
- the id of the place where the run waits

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ORD-SCR-1 | purpose | works | A founder sees the process as a picture, with the place where the run waits marked. | `Chart`, `PAGE` |
| ORD-SCR-2 | function | works | bpmn.io opens the chart that runs, with no second drawing of it anywhere. | `readChart`, `undrawn` |
| ORD-SCR-3 | function | each error | A chart with no picture in its file is found before it is released, and gets one. | `undrawn`, `withPicture` |
| ORD-SCR-4 | authority | works | The page shows a run's place only to somebody who may see the run. | `PAGE` |
| ORD-SCR-5 | structure | works | bpmn.io's logo stays in sight on every picture, as its licence asks. | `PAGE`, `withPicture` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The picture is for looking at. Nothing depends on it.
- function, edges, two at once, dies halfway: A picture is made once from a file, before anybody asks for it.
- authority, each error, edges, two at once, dies halfway: The chart by itself is the same for every business and tells nothing about one.
- behavior, works, each error, edges, two at once, dies halfway: The picture shows the place a run is in when it is opened, and moves nothing.
- structure, each error, edges, two at once, dies halfway: The places of the boxes are in the chart's file, and are asked under function.
- derivation, works, each error, edges, two at once, dies halfway: The mark is the run's own place. The page works nothing out.
- effects, works, each error, edges, two at once, dies halfway: Looking at a chart changes nothing outside.
- observation, works, each error, edges, two at once, dies halfway: Who opened a page is asked in the screens layer.

## Order to traces

What passes:

- one span for each step: its id, the chart, the version and the visit

| Id | Aspect | Question | What must hold | Rests on |
|---|---|---|---|---|
| ORD-TRA-1 | purpose | works | Somebody who asks why a run took a way finds which step gave which word. | `Facts`, `naiveTracer` |
| ORD-TRA-2 | function | works | Each step a run did is one span, named by its id in the chart, with the chart, its version and the visit. | `inOrder`, `versionOf`, `naiveTracer` |

What does not apply here, and why:

- purpose, each error, edges, two at once, dies halfway: The question is the same for a run that failed, waited or was cut off.
- function, each error, edges, two at once, dies halfway: A step that is turned down is in the same case. The other endings belong to every span alike.
- authority, works, each error, edges, two at once, dies halfway: The span of a step may be opened by whoever may open the run's trace.
- behavior, works, each error, edges, two at once, dies halfway: The span of a step begins and ends with it.
- structure, works, each error, edges, two at once, dies halfway: Three words are added to the span, and no new shape.
- derivation, works, each error, edges, two at once, dies halfway: How long each step takes is read from its spans, in the traces layer.
- effects, works, each error, edges, two at once, dies halfway: Where spans are kept is asked in the traces layer.
- observation, works, each error, edges, two at once, dies halfway: The span is the observation.

## The parts

Every part of the code a requirement rests on. Where it stood is as of 2026-12-26.

| File | Parts | Where it stood |
|---|---|---|
| invitation/order.ts | `readChart`, `inOrder`, `joinOf`, `firstOf`, `heard`, `lookAgain`, `versionOf`, `chartOf`, `undrawn`, `Chart`, `Node`, `Facts`, `Steps`, `Lacks`, `BadChart`, `TurnedDown`, `ChartGone` | a draft, on no branch |
| invitation/order-draw.ts | `withPicture` | a draft, on no branch |
| store/postgres/jobs.ts | `engine` | pull request 1709 |
| invitation/invite.ts | `Invite` | a draft, on no branch |
| interfaces/page/browser/html.ts | `PAGE` | pull request 1710 |
| core/effect/tracer.ts | `naiveTracer` | on main, with parts of it changed in open pull requests |

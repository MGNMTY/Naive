# order

Up: [engine](../README.md)

## What this is

Runs a BPMN chart: which activity has to follow which inside one process (EE-550). The chart says only that. What an activity needs is in its inputs, and a chart never begins one before they are there.
No process on main runs from a chart yet: not built.

```mermaid
flowchart LR
  file["name.bpmn"] --> read["readChart"]
  read -->|"a part Naive does not run"| bad["BadChart: everything that is wrong, by the id of each part"]
  read --> chart["Chart"] --> run["inOrder: one Effect workflow"]
  steps["what each step does, from the program"] --> run
  run --> ended["the end it reached, and what it knows"]
```

## Where things are

| Path | Holds |
|---|---|
| [`chart.ts`](./chart.ts) | Reads a chart and refuses one Naive cannot run. `versionOf` names a version by what its parts do, so moving a box makes no new one. |
| [`walk.ts`](./walk.ts) | Runs a chart. Each step is an activity and each wait a durable one, so the engine's journal can carry a run past the end of a program. |
| [`try-chart.ts`](./try-chart.ts) | The command for whoever draws a chart. |
| [`invite.bpmn`](./invite.bpmn) | One invitation to an interview, with its picture. It is the chart the tests run. |
| [`order.design.ts`](./order.design.ts) | What must be true of this layer, and what proves each part. |
| [`order.use.ts`](./order.use.ts), [`order.recording.md`](./order.recording.md) | Somebody trying their chart, and what they saw. |
| [`charts-for-tests.ts`](./charts-for-tests.ts) | Charts put together by chance, and the same chart on bpmn-engine, which only the tests use. |

## What it runs

| BPMN | What Naive does |
|---|---|
| One start, any number of ends | The run says which end it reached. |
| Service task | A step the program gives. The words it returns decide the choices after it. |
| User task | Waits for a person's answer. |
| Exclusive gateway | Takes the way whose condition fits, written `field = "word"`, or the default. |
| Parallel gateway | Runs its ways side by side. They come together again in one place. |
| Event-based gateway | Waits for the first of several messages or times. |
| A message or a time, in the way or on the edge of a task | Goes on when it comes. On an edge, it ends the task. |
| An error on the edge of a service task | Taken when the step is turned down. |

Every other part is refused by its id, before a run begins.
So is a part that points at something Naive does not run, such as an operation. A message that is named apart from its event, or an error with its own code, is refused too: a message goes by the id of its event, and an error is any error.
So is a chart with a circle nobody can leave, a step nothing leads to, or ways side by side that do not meet.

## Run and test

- `node packages/naive/src/engine/order/try-chart.ts <file.bpmn> [<place>[:<word>=<value>] | <step>!<reason>] ...` says what is wrong with a chart, or takes one way through it. Its steps do nothing.
- `node packages/naive/src/engine/order/order-test.ts` runs every case, in memory. `SEED=<n>` draws other charts. `node test.ts` runs it.
- `node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/engine/order/order.use.ts --write` plays the use again.

## How it connects

- Called by: nothing on main yet.
- Calls: `bpmn-moddle`, which reads the file, and Effect's own workflow engine.
- Records: none. A run's journal belongs to the engine it is given.
  A run that goes on after its program died is not tried on main, which has no journal on Postgres: not built.

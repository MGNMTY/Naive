# The element runs

Up: [the element contract view](README.md). Beside: [the rewritten element](the-rewritten-element.md).

This page states how an element's contract and the code that performs it are bound, so that an element cannot claim an input, a control, an output or a computation that no code stands behind.

Agreed by Torian on 2026-12-21: every part of the contract "should actually be code. Real code, not faux code" (message cmsg_01TRojivaFzywKqAKrsycdv8CN4Y5C5MEKCqnha8yDHCXH), and the contract and its code live in one module, bound so they cannot disagree (message cmsg_01TRojivaFzywKqAKrsycdv8NvExUrM6r1AL5FiS2j9g7L). Decision EE-484 records it.

State: design. Nothing on this page is built. The builds are listed under Open builds.

## 1. What was wrong

An element module declared its contract as data: `outputs: [{ record: EngagementMargin, type: "computed" }]`. That line claims a computation and holds none. The code that performs a process was a second file, its program, which named what it reads and writes by string. Nothing compared the two files. Measured on main on 2026-12-21:

- 363 processes have a program file, and 1 is written (Strategy 1.1.1). The other 362 say `entry: unwritten, tasks: {}`.
- No computed output of any element names a function.
- Every activity and task exists twice: as an element module with holes, and as an entry inside its process's program.

The engine that runs a program is real and is kept as it is: a durable run on Effect's workflow module, a version pin per run, typed triggers, a wait on a person, steps where a model drafts or answers one closed question and never decides. [The programs view](../B15-programs/README.md) owns it.

## 2. Two shapes, and the one chosen

| Shape | Each fact has one owner | Design before code | Reuses the engine |
|---|---|---|---|
| A. The code is everything, and the contract is read off it by a tool | yes | no: 2,000 elements need a contract long before they have code | no: free-running code replaces the step grammar |
| B. The contract is data, and the steps that perform it may name only what it declares | yes: a step points at the contract's entry and never repeats it | yes | yes |

Shape B is chosen. Shape A loses the rule that the program owns the order and a model never decides, because a free function can do anything between two lines.

```mermaid
flowchart TD
  C[Contract: inputs, controls, outputs, mechanism, trigger, conditions] -- the only names a step may use --> S[Steps: generate, compute, judge, person, send]
  S -- run by --> E[The program engine, a durable workflow run]
  E -- reads declared inputs, writes declared outputs --> D[The one door]
  F[A computation module: sources and a pure function] -- named by --> C
  C -- printed --> P[Name, definition, output types, arrows]
  K[Checks] -- every declared stored output has a writing step, or is counted as not written --> C
  K -- no step names what the contract does not declare --> S
```

## 3. The module

One module per process holds the process, its activities and tasks, and their steps. Worked on activity 5.1.1.2. The names it uses are imports.

```ts
// A computation is a module of its own: its sources and a pure function. Never stored, run on read.
export const EngagementMargin = computation({
  id: "engagement-margin",
  from: { engagement: ServiceEngagement, sheets: many(Timesheet), rate: CostRate },
  compute: ({ engagement, sheets, rate }) => {
    const price = (engagement.budget ?? 0) + engagement.changes.filter((c) => c.status === "approved").reduce((n, c) => n + c.price_impact, 0);
    const hours = sheets.flatMap((s) => s.entries).filter((x) => x.customer === engagement.client && x.billable).reduce((n, x) => n + x.hours, 0);
    return price === 0 ? 0 : (price - hours * rate.per_hour) / price;
  },
});

export const e5_1_1_2: Element = {
  id: "5.1.1.2", level: 4, parent: E5_1_1, pcf_id: 20029,
  verb: ..., object: ...,
  subject: ServiceOffer,                                       // one run per service offer
  inputs:    [{ record: ServiceEngagement, place: "inside" }, { record: Timesheet, place: "inside" }],
  controls:  [{ ref: DecisionRights, source: BUSINESS, holds: mayDecide("service-level") }],
  mechanism: { role: DeliveryLead, place: "inside" },
  outputs:   [{ record: ServiceLevel, type: "stored", place: "inside" }, { record: EngagementMargin, type: "computed", place: "inside" }],
  trigger:   [{ kind: "record-state", ref: ServiceOffer, state: "approved" }],
  conditions: { entry: has(ServiceEngagement), exit: every(ServiceLevel, "has a target", hasTarget) },
  purpose:   DeliveryGoal,
};

export const steps = performs(e5_1_1_2, {
  "5.1.1.2.N1": task.code.compute({ reads: [ServiceEngagement], writes: ServiceLevel, compute: draftLevel }),
  "5.1.1.2.N2": task.person({ reads: [ServiceLevel], writes: ServiceLevel, asks: prompts.signLevel, confirm: { status: "approved" } }),
});
```

`performs(element, tasks)` refuses, when the module loads, a task that reads a record the element does not declare as an input or an output, or writes one it does not declare as an output. A refused module cannot be imported, so every test and every check that touches it fails. A record type that does not exist does not compile.

`CostRate` in the example does not exist. Writing the margin as real arithmetic found that a timesheet holds hours and no cost per hour, so the inputs the element declared before could not have produced the margin. Such a find is written as an owed input and counted.

## 4. Each part of the contract, and the code behind it

| Part | Before | After | Refused when |
|---|---|---|---|
| input | a record name | an imported record type that a step reads | a step reads a record the element does not declare |
| control | a name and a source | an imported record and a guard function the engine runs before the steps | a control has no guard |
| output, stored | a record name | an imported record type that a step writes, with the fields it owns when it writes a part | no step writes it and it is not counted as not written |
| output, computed | a name | an imported computation: its sources and a pure function, with a test | the name is not a computation, or it has no test |
| output, compiled | a name | an imported document kind and its view | the name is not a document kind |
| mechanism | a role name | an imported role, which fixes whose worker or which person performs | a step's performer is not the role's |
| trigger | a phrase | a request, a schedule, or an imported record type reaching a named state | the state is not in that record type's lifecycle |
| conditions | a hole | an entry guard and an exit check, pure functions over the declared inputs | they read a record the element does not declare |
| purpose | a phrase | an imported, signed goal record | the name is not a goal |
| subject | absent | the imported record type one run is for | absent on an element that has steps |
| output types, arrows | stored lists | printed from outputs and from the imports, never stored | a stored copy exists |

A part with no module of its own yet is an owed name, as on [the rewritten element](the-rewritten-element.md): explicit, with its kind and reason, and counted on a list that only shrinks.

An element nobody has given steps says so: it has no `performs`, and a list that only shrinks counts it. On the day this is built the count is every element but the activities of Strategy 1.1.1.

## 5. Levels

- A task (level 5) is one step group with one performer. Its reads and writes are checked against its activity.
- An activity (level 4) performs nothing itself: it is its contract, its entry guard and its exit check, and it holds its tasks.
- A process (level 3) is the order of its activities, which the engine works out from their guards. Its inputs are what its activities read and no sibling activity writes; its outputs are what its activities write. Both are printed from the activities and compared with what the process declares.
- A process group (level 2), a function (level 1) and the business (level 0) run nothing. Each is the wiring of its children: a check proves every child input is produced by a sibling or handed down by the parent, and only level 1 names another function.

## 6. Runtime view: a step names what its element does not declare

Trigger: a pull request adds a task to activity 5.1.1.2 that reads the price list. Where: the repository and its checks. Nodes: the element 5.1.1.2 and its `inputs` slot, on the element-slot machine of [the levels view](../B1-levels-0-to-6/README.md). No run starts, so no workflow run node is touched.

```mermaid
sequenceDiagram
  participant A as Author (agent or person)
  participant M as Element module
  participant K as Checks
  participant P as Person
  A->>M: add task N3, reads PriceList
  M->>M: performs(e5_1_1_2, tasks) at load
  alt PriceList is not a declared input
    M-->>K: Refused: 5.1.1.2.N3 reads price-list, which 5.1.1.2 does not declare
    K-->>A: every test and check that imports the module fails
    A->>M: declare the input as a suggestion, or remove the read
  end
  M->>K: module loads
  K->>K: every declared stored output has a writing step or is counted
  K->>K: every computation has a test, and its function reads no clock and no file
  K-->>A: pass
  P->>K: reads the new input suggestion and confirms it
```

1. The author adds the task. Element 5.1.1.2, slot inputs: unchanged.
2. The module loads and `performs` compares the task with the contract. Failure path: the read is refused by name, and nothing merges.
3. The author declares the input. Slot inputs: its value changes, state proposed.
4. The checks pass. A person confirms. Slot inputs: proposed to verified, method person.
5. End: the contract and the steps name the same records, and the definition printed above the element now states the new input.

How a run itself behaves (a wait nobody answers, a program that changes while a person waits, an event that arrives twice, a model budget) is unchanged and is owned by the runtime views of [the programs view](../B15-programs/README.md). This page adds no state of its own: whether an element is written is worked out from its steps on every read, so there is no statechart to check here.

## 7. Conditions

| Id | Condition | Test | Binding |
|---|---|---|---|
| ER-1 | If a step reads a record, then its element declares that record as an input or an output. | code predicate | `none: not built` |
| ER-2 | If a step writes a record, then its element declares that record as an output. | code predicate | `none: not built` |
| ER-3 | If an element declares a stored output, then a step of it writes that record, or the element is counted as not written. | code predicate | `none: not built` |
| ER-4 | If an element declares a computed output, then it names a computation with sources, a pure function and a test. | code predicate | `none: not built` |
| ER-5 | If a computation's function runs, then it reads only its declared sources: no clock, no file, no service. | code predicate | `none: not built` |
| ER-6 | If an element declares a control, then the control has a guard the engine runs before the element's steps. | code predicate | `none: not built` |
| ER-7 | If an element has steps, then it names the record type one run is for. | code predicate | `none: not built` |
| ER-8 | If a process declares an input or an output, then it equals what its activities read and write. | code predicate | `none: not built` |
| ER-9 | If an element is below level 1, then every input of it is produced by a sibling or handed down by its parent. | code predicate | `none: not built` |
| ER-10 | If an output leaves the box, then the engine writes it only after a person's signed act. | code predicate | `none: not built` |
| ER-11 | If an element stores output types or arrows, then the check fails: both are printed. | code predicate | `none: not built` |
| ER-12 | If a trigger names a record state, then no chain of triggers leads an element back to itself. | model invariant | `none: not built` |

Not built: every condition on this page, and the builds under Open builds.

## 8. Open builds

In order, after the element shape build and the printed definition build. Each is cut as an open build with a frozen spec.

1. The computation module: `computation({ id, from, compute })`, a handle an output names, the test rule and the purity rule (ER-4, ER-5).
2. `performs(element, tasks)`: steps name records by import and are refused outside the contract; the not written list (ER-1, ER-2, ER-3, ER-7).
3. Strategy 1.1.1 moved from its program file into its element module as the proof, its string names replaced by imports.
4. Controls with guards, conditions as entry and exit, purpose as a goal import (ER-6).
5. Output types and arrows printed, not stored (ER-11).
6. The wiring checks for levels 0 to 3 (ER-8, ER-9), the outside rule (ER-10) and the trigger cycle model (ER-12).
7. The other 362 program files moved, function by function, with the element rewrite.

# Master design 24: the levels, defined from first principles, and how they run in Effect

> MOVED 2026-12-15: this section's pieces now live in [A2](views/A2-terms.md), [B1](views/B1-levels-0-to-6.md), [B10](views/B10-wiring-hand-off-and-resource-lifetime.md), [D1](views/D1-the-levels-in-effect.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md), [plans](outside-the-design/plans.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design only, nothing built. Torian verified the level definitions (02:48Z) and agreed the Effect mapping (03:00Z).
Date: 2026-12-15, agreed in chat 01:53Z to 03:00Z. Replaces the withdrawn section 23.

## Method

- Each level is defined before looking at any function.
- Our authored definition is kept separate from the APQC text, which sits beside it as a note only.
- **Rule (02:20Z):** every definition names its immediate children, each with what it adds to the parent's end. Code checks that the named children match the tree.
- **ICOM:** first authored at level 3. Levels 1 and 2 compute theirs from their children. Levels 4 to 6 refine their parent's ICOM, and never add to it.

## Terms (decided 02:06Z)

| Term | Meaning | Source |
|---|---|---|
| organization | the people and their roles; outside the box, inside only as roles and pointers | ISO 9000:2015 3.2.1 |
| enterprise | the whole undertaking being modelled, possibly several legal entities | ISO 15704 |
| company | a legal entity; outside, pointed to | law |
| firm | not used as a name; cited for why functions exist | Coase 1937 |
| business | the word users see | decided earlier |
| venture | level 0, the versioned model of one enterprise | decided 02:06Z |

## Level 0: venture

- **Is:** the versioned model of one enterprise: records, rules, roles and one timeline. It is not the company, the people, the platform or the harness.
- **Names:** its functions, each with what it adds.
- **ICOM:** the A-0 context diagram. Every crossing arrow crosses here.
- **End:** authored by the person (open).
- **Ontology fix owed:** "venture" is filed under party. The company is the party; the venture is the box.

## Level 1: function

**A lasting division of the enterprise's work by the kind of result it secures, with one accountable owner.** APQC calls this a "category", a grouping in its catalog.

Tests:
- **Distinct end:** it secures a kind of result no other function secures.
- **Jointly exhaustive:** together, the functions cover all of the enterprise's work.
- **Lasting:** it exists in every phase, or is switched off with a reason.
- **One owner:** one accountable role.
- **Own records:** it owns the record types that only its own elements write.
- **Sealed:** it crosses only through the venture.

Holds:
- name (APQC, verbatim);
- end (person);
- domain (head noun);
- members (process groups, from the tree, each with what it adds);
- boundary (stated exclusions only);
- owner role;
- APQC text (note).

ICOM: computed from its children. Its declaration to the venture is the set of child needs that nothing inside it can supply.

## Level 2: process group

**One coherent part of a function's work, securing one part of its end.**

Tests:
- **Part of the parent's end.**
- **Distinct and jointly exhaustive** among its siblings.
- **Accountable for one body of output, of any type.** It keeps at least the stored specification of that output, and that specification is its master record. A compute-and-compile group's specification holds its targets, selections and views. Work with no choice of its own is a platform derivation, not a process group.
- **One master document,** titled by its head noun.
- **The lowest level that owns records.**
- **Sealed:** it asks only its function.
- **Lasting.**

Holds:
- name;
- end (as its share of the function's end);
- domain (which also names its master record and document);
- members (processes, each with what it adds);
- boundary;
- accountable role;
- APQC text (note).

ICOM: computed.

## Level 3: process

**A repeatable transformation inside one process group, started by a trigger, delivering one intended result.** APQC's overview: "a series of interrelated activities that convert inputs into results (outputs) ... consume resources ... require standards ... respond to control systems". Wording to verify against APQC.

Tests:
- **Part of its group's end.**
- **Distinct and jointly exhaustive.**
- **Repeatable:** a trigger and an end state. The process is an Effect program, and each run is a workflow-run node.
- **One primary intended result,** typed.
- **Measured:** quality, rate and cost.
- **Sealed.**

Holds:
- name;
- end;
- trigger;
- end state;
- members (activities, each with what it adds);
- boundary;
- measures;
- **ICOM, authored here first;**
- APQC text (note).

## Level 4: activity

**One key event in a run of its process: one state the process run passes through.** Activities that happen at the same time are parallel regions of the run's statechart. APQC: "key events performed when executing a process".

Tests:
- **Its output is used:** the process wires it to a sibling or carries it up.
- **Distinct and jointly exhaustive.**
- **One milestone:** one run state.
- **Refines its parent's ICOM, never adds to it.**
- **Writes but does not own.**
- **Its order comes from the process program.**

Holds:
- name;
- end (its milestone);
- the run state it moves to;
- members (tasks, each with what it adds);
- refined ICOM;
- APQC text (note).

Note: most decisions in the PCF sit here.

## Level 5: task

**The smallest piece of an activity that can be handed to one performer and checked as done.** APQC: tasks "may vary widely across industries".

Tests:
- **Its output is used** toward the activity's milestone.
- **Distinct and jointly exhaustive.**
- **One performer:** handoffs happen between tasks, never inside one.
- **Checkable done:** a done condition code can check.
- **Refines its parent's ICOM, never adds to it.**
- **Keeps its context forever,** keyed by run and step.

Holds:
- name (APQC, or ours if an amendment);
- end;
- performer role;
- done condition;
- members (steps, each with what it adds);
- refined ICOM;
- APQC text (note).

Agreed points:
- **An activity with no tasks is one implicit task** until it needs a second performer.
- **Tasks are the level most open to customization:** levels 1 to 4 are shared, and tasks may vary per business through 13.1.2.
- **Generated plans (decided 02:44Z):**
  - A model may propose a task and step plan, as data.
  - Code checks the plan against the parent's contract before the program runs it. The contract covers must-have outputs, controls (which only tighten), budget and done conditions.
  - Person-only acts stay the person's.
  - A generated plan cannot invent record types. A missing type becomes a need.
  - Plans that deliver verified outcomes cheaply become candidate templates, promoted through 13.1.2.
- **Research suggestions (02:48Z to 02:51Z):**
  - Every research task's contract requires suggestions: candidate record types, document types, computations and compilations that are missing.
  - Each suggestion enters as a need (section 22, source 5) and is ranked in one store.
  - **The three loops:** research produces candidates; accepted candidates improve the framework; research plans whose candidates are accepted get promoted.
  - **Stopping:** theoretical saturation (several rounds in a row add nothing new after duplicates are removed) or the budget, whichever comes first.
  - **Duplicates** are removed through the term engine.
  - **Evidence** is graded: standards body, filings, practitioner, then the model's own idea. Independent confirmation raises rank.
  - **Scope:** keyed by industry (NAICS). A candidate becomes cross-industry when confirmed in 3 or more.
  - **Promotion is gated** by 13.1.2, with a person deciding.
  - **Sharing:** only abstract suggestions leave the box (type shapes, formulas, citations to public sources), after a redaction check, and never a business's records. Each business is asked at its first research run whether to share, and the answer is kept (decided 02:51Z).
  - **Confidential:** this is the research engine, so it stays out of public docs.

## Level 6: step

**One act on one node, by one engine** (code, the judge, a model generating, or a person). Decomposition stops here.

Allowed pairs of operation and engine:

| Operation | Allowed engines |
|---|---|
| store | code (captured source), model (draft accepted by a person or the gate), person |
| compute | code only |
| compile | code only |
| judge | the judge, answering a written question; code reads the answer at a line |
| decide | person; code only when a rule settles it and it is not a one-way door |
| communicate | code sends only what a person approved, or what falls under a standing approval |

Tests:
- **One act, one node, one engine.**
- **Typed output,** with its context kept.
- **Idempotent on retry** (evidence first).
- **Refines its task's ICOM.**
- **Generated steps use only the allowed pairs.**

Holds:
- act;
- engine;
- typed output;
- done condition;
- prompt text, for judge and model steps (this is all a skill shrinks to).

It has no members.

## How each level runs in Effect (agreed 03:00Z)

Reference: the vendored Effect 4.2.1 (`repos/effect/packages/effect/src/workflow/`, `Graph.ts`, `Effect.ts`).

**Naming trap.** Effect's `Activity` is one memoized side effect with an idempotency key. That is our level 6 step, not our level 4 activity. Code keeps the two names apart.

| Level | Effect form | Notes |
|---|---|---|
| 0 venture | the runtime: `WorkflowEngine`, the router (one door), the timeline, the Layer supplying every service | Effects run only at entry points (CLI, MCP, HTTP API). From outside: a signed person act completes a `DurableDeferred` token; source data arrives through connection services; outbound messages leave through a `DurableQueue` to the sender |
| 1 function | a module and a `Layer` (grouping, not a running program) | **The climb is type inference.** Unmet needs bubble up through the `R` type parameter. What the function cannot provide stays in its `R`, and the venture must provide it or the program does not compile. At run time the same gap is a `RecordMissing` request |
| 2 process group | a module and a `Layer` | provides the only write handle to its master record as a service |
| 3 process | `Workflow.make`, durable | payload = trigger; success = intended result; errors tagged; the body only wires the children |
| 4 activity | a region of the workflow body | entering and finishing it are timeline events that move the run's state |
| 5 task | `Effect.fn` with one performer | person = `DurableDeferred` waiting for a signed act; worker = `DurableQueue` item (at least once, so idempotent); a generated plan is data run by a fixed interpreter |
| 6 step | side effects (store, model, judge, send) = Effect `Activity`, memoized by run and step (evidence first); compute and compile = pure, recomputed on replay | one constructor per allowed pair of operation and engine, so a disallowed pair does not type-check |

## Siblings: order from wiring, hand-off per output (agreed 03:00Z)

1. **Order is computed from the wiring, never declared.**
   - The parent's wiring of child outputs to child inputs is an Effect `Graph`.
   - `topo` gives the order, and each layer of it can run at once.
   - `isAcyclic` refuses accidental cycles. A real loop must use a loop pattern with an exit condition.
   - An ordering with no data behind it (approve before send) must be a typed control arrow carrying its reason.
2. **Hand-off is per output, not per child.**
   - The parent creates one durable deferred per wired output.
   - The producing task completes that deferred the moment its output exists (`DurableDeferred.into`), even while the rest of its activity runs on.
   - The waiting sibling starts then.
   - Siblings never reference each other, only the parent's handles. That is "send it up to the parent the moment it's done".
3. **The allowed vocabulary is the Workflow Patterns catalog** (van der Aalst et al.). A parent may wire only these shapes:

| Pattern | Effect |
|---|---|
| sequence | data dependency (await the deferred) |
| parallel split, synchronization | `Effect.all` with concurrency |
| exclusive choice, simple merge | a code step choosing the branch |
| multi-choice | `Effect.all` over the chosen branches |
| first of n (discriminator) | `Effect.raceAll`, `Activity.raceAll` |
| deferred choice (person or timeout) | `DurableDeferred.raceAll` with `DurableClock.sleep` |
| milestone | await a run-state event |
| cancellation | interrupt with compensation (`Workflow.withCompensation`) |
| multiple instances | `Effect.forEach` with concurrency |
| structured loop | `Activity.retry` or a loop with a typed exit |

Enumeration is code. For any process, the graph yields its chains (sequential), its layers (concurrent), and its joins and races.

```ts
// a process body (shape, not built): the parent wires, children never see each other
export const reviewCompetitors = Workflow.make({ name: "1.1.1.3", payload: Trigger, success: Review, error: StepFailed })
const body = Effect.fn("1.1.1.3")(function* (trigger) {
  const sources = yield* outputSlot(Sources)        // one durable deferred per wired output
  const profiles = yield* outputSlot(Profiles)
  yield* Effect.all([
    gatherSources(trigger).pipe(fills(sources)),           // completes `sources` the moment it exists
    profileCompetitors(awaiting(sources)).pipe(fills(profiles)),
    summarize(awaiting(profiles)),                         // starts as soon as profiles exist
  ], { concurrency: "unbounded" })                         // order emerges from the awaits
})
```

## Model check: the per-output hand-off

`models/wiring/Wiring.tla`. A producer's output comes from a model step, so a rerun may produce a different value. A sibling waits on it, and the run may crash once.
- Invariant `SawWhatWasKept`: the sibling acted on exactly the value the run keeps.
- `durable.cfg` (record, then wake, as `DurableDeferred.into` does): no error, 14 distinct states.
- `memory.cfg` (an in-memory deferred wakes first and records later): violated.

**Bug path:**
1. The producer makes v2.
2. The sibling wakes on v2.
3. The run crashes before v2 is recorded.
4. On replay the producer makes v1, and v1 is recorded.
5. The sibling has acted on a value the run no longer has.

**Rule:** a hand-off between siblings is always a durable deferred, recorded before the waiter wakes. A plain `Deferred` never crosses between siblings inside a durable run.

```mermaid
sequenceDiagram
  participant P as Process run (level 3, parent)
  participant A as Task in activity A (producer)
  participant B as Activity B (waiting sibling)
  P->>P: create durable deferred for output o (wiring)
  P->>A: start
  P->>B: start; B awaits o
  A->>P: DurableDeferred.into(o): value recorded on the timeline
  Note over P: run state: o recorded (before any wake)
  P-->>B: wake with the recorded o
  Note over A: A keeps working on its other tasks
  alt crash before o was recorded
    P->>A: replay: A runs again; B never woke, so nothing acted on a lost value
  end
```

## Scope: where resources live (agreed 03:10Z)

A level's boundary (what it may read and write) is not Effect's `Scope` (when a resource is released). Each level holds resources in exactly one Effect scope:

| Level | Effect scope | Holds |
|---|---|---|
| 0 venture | the runtime's scope | the engine, router, timeline, store connections |
| 1 function, 2 process group | the Layer's scope | the services the function or group provides |
| 3 process | `Workflow.scope` (durable, closes only when the run completes; `Workflow.addFinalizer`) | anything that must outlive a wait on a person or a clock |
| 4 activity | none of its own | compensations register at the process body, because `Workflow.withCompensation` works only on top-level effects |
| 5 task, 6 step | one scope per attempt | anything used within one attempt |

Rules: a child scope closes before its parent's; a child only narrows what its parent grants; anything a task needs after a suspension (a `DurableDeferred` wait or a `DurableClock.sleep`) is acquired in `Workflow.scope`, never in the task's scope.

### Model check: suspension

`models/scope/Scope.tla`. A run acquires a resource, waits on a person, resumes and uses it.

- `workflow.cfg` (resource in `Workflow.scope`): no error, 6 distinct states; released once, at completion.
- `task.cfg` (resource in the task's per-attempt scope): `UsedOpen` violated. Bug path: acquire, suspend (the attempt ends, its scope closes, the resource is released), resume, use a released resource.

Runtime view of the failure: a founder approves a draft two days after the task began; the task's file handle or model session was closed when the run suspended; the resumed step fails. Refused by the rule above: the check that builds a process body fails any resource acquired below level 3 that is read after a wait (not built).

## Not built

None of this is built:
- the level modules;
- the `level1` and `level2` Layers;
- the per-output slots;
- the pattern vocabulary;
- the graph enumeration;
- the step constructors per pair.

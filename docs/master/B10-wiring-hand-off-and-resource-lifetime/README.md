# B10 Wiring, hand-off and resource lifetime

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Serves | FD1, FD3, FD4 |
| Verification method | analysis |
| Evidence | [Wiring](models/wiring/Wiring.tla), [Scope](../D1-the-levels-in-effect/models/scope/Scope.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 24 Siblings: order from wiring, hand-off per output (agreed 2026-12-15 03:00Z); 24 Resource lifetime (agreed 2026-12-15 03:10Z); 24 Model check: the per-output hand-off; EE-338; R1 and R3 gap triage 2026-12-15 |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; 13-section spec pass 2026-12-19 |

## 2. Stakeholders and concerns

- **Process and program authors** want execution order computed from data wiring rather than hand-maintained sequence lists, want accidental cycles rejected before a run starts, and want a fixed catalog of control-flow patterns so every process has a predictable shape.
- **Founders and functional owners** want functions to meet only at the venture boundary so teams stay decoupled, and want every cancellation or early exit to unwind compensations and release resources cleanly.
- **Naive platform and runtime builders** want exact rules for when a waiting sibling may wake after a crash or replay, want durable waits reserved strictly for waits that cross a run boundary (EE-338), and want unambiguous resource lifetimes per level so handles are never used after suspension.
- **Auditors and verifiers** want every ordering dependency (including data-free control arrows) explicitly typed with a reason, and want model-checked guarantees that a sibling never acts on a value lost on crash and a run never uses a released resource.

## 3. Context

Elements in Naive are nested across levels 0 to 6 ([B1](../B1-levels-0-to-6/README.md)), and their runs are orchestrated by process programs ([B15](../B15-programs/README.md)). This view defines the platform-independent rules that govern how outputs cross between elements, how execution order and concurrency are derived from a parent's wiring graph, when a waiting sibling wakes on a producer's output, which control-flow shapes are legal, and how long each level holds external resources across waits, cancellations, and endings.

This view does not define the six element levels themselves ([B1](../B1-levels-0-to-6/README.md)), the box's zone boundaries ([A1](../A1-the-box-and-its-zones/README.md)), per-section write conflict rules ([B7](../B7-ownership-and-master-records/README.md)), run version pinning, activity exit checks, or retire mechanics ([B15](../B15-programs/README.md)), or how Effect realizes the Workflow Patterns catalog, resource scopes, and worker dead-letter races ([D1](../D1-the-levels-in-effect/README.md)).

## 4. Black box

| Aspect | Contract |
|---|---|
| Purpose | Derive execution order and concurrency from parent-owned wiring, guarantee crash-safe per-output sibling hand-off, restrict control flow to the Workflow Patterns catalog, and bind every resource handle to a single level lifetime that survives durable waits safely. |
| Function | Given a parent's wiring graph of child outputs to child inputs and typed control arrows, compute topological execution chains, concurrent layers, joins, and races; reject accidental cycles and non-sibling crossings; wake waiting siblings only on recorded or recomputable values; and manage resource acquire, re-acquire after durable waits, and reverse-order compensation on exit. |
| Authority | Parent elements declare wiring and hold output handles; siblings never reference each other directly; a child only narrows what its parent grants and never widens authority or resource lifetime; non-compensable external actions hold for a person's approval ([B15](../B15-programs/README.md) 8.4). |
| Behavior | A producing task fills its parent's output handle as soon as its output exists and recorded (or recomputable), waking waiting siblings immediately while the producer's activity continues; durable waits cross run boundaries and force process-level resource re-acquisition upon resume; cancellation or early exit unwinds compensations in reverse order before releasing resources. |
| Structure | Parent-owned directed wiring graph (data arrows and typed control arrows with reasons), Workflow Pattern tags from the 10-pattern catalog, parent output handles, and per-level resource lifetime scopes (levels 0 to 6). No standalone node kind is encoded in this view yet; wiring graphs live inside process programs ([B15](../B15-programs/README.md)). |
| Derivation | Execution chains, concurrent layers, joins, and races are derived deterministically in code by topological sort over the parent's wiring graph; non-sibling crossings derive their path through the lowest common ancestor ([IDEF0](ref:idef0) tunneling). |
| Effects | Emits sibling wake signals, durable wait suspensions and resumes, resource acquire and release actions, reverse-order compensation runs, and `workflow-run` abandonment on early exit or cancellation. |
| Observation | Verified statically by cycle, tunneling, and Workflow Pattern membership checks and at runtime by run-journal recording of handed-off outputs, resource lifecycle events, and compensation completion on the `workflow-run` timeline. |

## 5. White box

| Aspect | Internal design |
|---|---|
| Purpose | Realize platform-independent crossing rules, per-output sibling hand-off, Workflow Pattern constraints, and level-scoped resource lifetimes over `B1:element` and `B15:workflow-run` without leaking Effect primitives into the metamodel (Effect bindings live in [D1](../D1-the-levels-in-effect/README.md)). |
| Function | Section 5.1 enforces lowest common ancestor tunneling across `B1:element`; Section 5.2 computes topological layers, enforces record-before-wake hand-off ([Wiring](models/wiring/Wiring.tla)), and restricts control flow to the 10 Workflow Patterns; Section 5.3 maps each level 0 to 6 to one resource lifetime ([Scope](../D1-the-levels-in-effect/models/scope/Scope.tla)); Section 5.4 binds cancellation and early exit to reverse-order compensation on `B15:workflow-run`. |
| Authority | Parent elements (`B1:element`) own all handles and wiring between their children; level 4 activities hold no resources of their own and register compensations at level 3 (`B15:workflow-run`); level 5 and 6 attempts hold resources only for one attempt and never across durable waits; concurrent record writers serialize at `B7:route`. |
| Behavior | On output completion, the producer records the value in the `B15:workflow-run` journal (or relies on pure deterministic recomputation) before filling the parent's in-memory handle (EE-338, [Wiring](models/wiring/Wiring.tla)); on durable wait resume, the level 3 process run re-acquires any needed handle ([Scope](../D1-the-levels-in-effect/models/scope/Scope.tla)); on cancel or retire, compensations run LIFO before release ([Retire](../B15-programs/models/retire/Retire.tla)). |
| Structure | Four internal rule blocks bound to `B1:element` and `B15:workflow-run`: (1) crossing topology (parent-child and sibling arrows with LCA tunneling), (2) wiring graph and handle table with Workflow Pattern vocabulary, (3) 6-level resource lifetime table, and (4) wait/ending unwind rules (none: no standalone kind encoded in this view yet). |
| Derivation | Topological sort of child output-to-input arrows and typed control arrows over `B1:element` yields sequential chains and concurrent layers in code; static cycle checks reject accidental cycles while structured loops require explicit exit conditions (none: static wiring validator is an open build in section 13). |
| Effects | Recording output values to the `B15:workflow-run` journal before wake prevents phantom sibling work after crash replay ([Wiring](models/wiring/Wiring.tla), `SawWhatWasKept`); re-acquiring resources at level 3 after every durable wait prevents use-after-release ([Scope](../D1-the-levels-in-effect/models/scope/Scope.tla), `UsedOpen`). |
| Observation | Formally checked by [Wiring](models/wiring/Wiring.tla) and [Scope](../D1-the-levels-in-effect/models/scope/Scope.tla); see section 8 for passing and bug configurations. |

### 5.1 Where a crossing goes

Declared arrows run only between a parent and its child or between siblings. A crossing between elements that are not siblings rises to their lowest common ancestor and comes back down ([IDEF0](ref:idef0) tunneling). Functions therefore meet only at the venture (decided 2026-12-14 02:02Z; see [A1](../A1-the-box-and-its-zones/README.md) and [B1](../B1-levels-0-to-6/README.md)).

### 5.2 Siblings: order from wiring, hand-off per output (agreed 2026-12-15 03:00Z)

1. **Order is computed from the wiring, never declared.**
   - The parent's wiring of child outputs to child inputs is a directed graph.
   - A topological order of that graph gives execution order, and each layer of the topological sort can run concurrently.
   - A static cycle check refuses accidental cycles. A real loop must use a structured loop pattern with an explicit exit condition.
   - An ordering with no data behind it (for example, approve before send) must be declared as a typed control arrow carrying its reason.
2. **Hand-off is per output, not per child.**
   - The parent holds one handle per wired output.
   - The producing task fills that handle the moment its output exists, and the rest of its activity continues running.
   - The waiting sibling starts as soon as its handle is filled. It sees only a value the run keeps: one already recorded in the run's journal, or one that a pure step recomputes to the same value on replay.
   - A wait that crosses the run (a person's act, another run, an outside event, a deadline) is a durable wait. A hand-off inside one run is not a durable wait, because completing a durable wait that the run itself is waiting on restarts the run (Torian, 2026-12-15 13:45Z, EE-338).
   - Siblings never reference each other. They reference only the parent's handles, so each output rises to the parent the moment it is produced.
3. **Allowed control-flow vocabulary: the Workflow Patterns catalog** (van der Aalst et al.). A parent may wire only these shapes:
   - Sequence
   - Parallel split and synchronization
   - Exclusive choice and simple merge
   - Multi-choice
   - First of n (discriminator)
   - Deferred choice (person or timeout)
   - Milestone
   - Cancellation (with compensation)
   - Multiple instances
   - Structured loop

   How each pattern is written in Effect is specified in [D1](../D1-the-levels-in-effect/README.md).

Enumeration of chains (sequential), layers (concurrent), joins, and races is performed by code directly over the wiring graph, never by hand-maintained metadata or model judgment.

### 5.3 Resource lifetime (agreed 2026-12-15 03:10Z)

A level's boundary (what it may read and write) is distinct from the lifetime of the resources it holds. Each level holds a resource for exactly one lifetime:

| Level | Holds a resource for |
|---|---|
| 0 venture | the whole runtime |
| 1 function, 2 process group | the services the function or group provides |
| 3 process | the whole run: anything that must outlive a wait on a person or a clock |
| 4 activity | none of its own; compensations register at the process |
| 5 task, 6 step | one attempt |

Rules:
- A child's lifetime ends before its parent's.
- A child only narrows what its parent grants; it never widens authority or lifetime.
- Anything a task needs after a durable wait is held by the process run, never by the task's attempt. The run acquires the resource again after every wait and never trusts an in-memory handle held from before the wait. The Effect scopes that realize these lifetimes are in [D1](../D1-the-levels-in-effect/README.md).

### 5.4 Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view:

1. Ending a run part way ([B15 8.4](../B15-programs/README.md#84-the-other-rules) rule 8) or cancelling it closes its resource lifetime exactly as normal completion does: registered compensations run in reverse order of registration, and then all held resources are released. The run ends abandoned ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)).

## 6. Relationships

| Related view | Direction | Interface / dependency |
|---|---|---|
| [A1 The box and its zones](../A1-the-box-and-its-zones/README.md) | uses (off-graph) | Functions meet only at the venture boundary; LCA tunneling preserves zone separation. |
| [B1 Levels 0 to 6](../B1-levels-0-to-6/README.md) | uses (`B1:element`) | Defines the level 0 to 6 hierarchy over which parent-child wiring, LCA tunneling, and per-level resource lifetimes apply. |
| [B7 Ownership and master records](../B7-ownership-and-master-records/README.md) | uses (`B7:route`) | Concurrent siblings writing to one record meet the per-section base check. |
| [B15 Programs](../B15-programs/README.md) | uses (`B15:workflow-run`) | Pins wiring to the run's starting version, governs activity exit checks, person waits, run budgets, and reverse-order compensation on retire. |
| [D1 The levels in Effect](../D1-the-levels-in-effect/README.md) | bound by (off-graph) | Realizes the Workflow Patterns catalog, resource scopes ([Scope](../D1-the-levels-in-effect/models/scope/Scope.tla)), and worker dead-letter deadline racing (EE-338) in Effect. |

## 7. Runtime view

### 7.1 A sibling wakes on a value the run keeps

Trigger: a process run wires output `o` of activity A to activity B. A task in A produces `o` with a model step (whose value may differ on replay), and B waits on `o`. The run also holds a resource that B uses after a wait on a person. Graph node: the run's `workflow-run`, running throughout.

```mermaid
sequenceDiagram
  participant P as Process run (level 3, parent; workflow-run: running)
  participant A as Task in activity A (producer)
  participant B as Activity B (waiting sibling)
  P->>P: create a handle for output o (wiring)
  P->>A: start
  P->>B: start; B awaits o
  A->>P: complete o: value recorded on the timeline
  Note over P: o recorded (before any wake)
  P-->>B: wake with the recorded o
  Note over A: A keeps working on its other tasks
  alt the sibling wakes before o is recorded (memory.cfg)
    P-->>B: wake with o = v1, not recorded
    Note over P: the run crashes, and v1 is lost
    P->>A: replay: A runs again and makes v2, which is recorded
    Note over B: B acted on v1, which the run no longer has
  end
  B->>P: wait on a person, then resume
  P->>P: acquire the resource again, then B uses it
  alt the resource is kept across the wait (once.cfg)
    Note over P: the engine released it during the wait, and B uses a released resource
  end
  alt the resource is held by one task attempt (attempt.cfg)
    Note over P: the attempt ended at the wait and released it, and B uses a released resource
  end
```

End state: B acted on the exact value the run keeps, and the resource B used was acquired fresh after the wait.

Failure paths: each bug config is one `alt` block. The `memory.cfg` path breaks `SawWhatWasKept`: the producer makes `v1`, the sibling wakes on it, the run crashes before `v1` is recorded, and on replay the producer makes `v2`. The `once.cfg` path breaks `UsedOpen`, because the run keeps a handle across a wait that ended its activation. The `attempt.cfg` path breaks `UsedOpen`, because the resource lived only as long as one task attempt. The design refuses all three: the wake comes only after the record, and the process run acquires the resource again after every wait.

### 7.2 Cancellation and early ending

Trigger: a person cancels or retires a running process, or a budget or deadline ends it part way.

1. The process stops dispatching new tasks in the wiring graph.
2. All compensations registered by level 4 activities execute in reverse order of registration at level 3.
3. Non-compensable external actions (such as a sent message) are never dispatched before a person's approval gate ([B15](../B15-programs/README.md) 8.4).
4. Process-held resources release, child lifetimes close before the parent's, and the `workflow-run` ends abandoned ([B15](../B15-programs/README.md) 8.7).

## 8. Models

All configurations below were verified with TLC.

### 8.1 Per-output hand-off ([Wiring](models/wiring/Wiring.tla))

One producer task and one waiting sibling. The producer's output comes from a model step, so a rerun may produce a different value (`v1` or `v2`). The run may crash once.

- Invariant: `SawWhatWasKept == (saw # "none" /\ rec # "none") => saw = rec` (the sibling acted on exactly the value the run keeps).
- `durable.cfg` (`Durable = TRUE`: the value is recorded, then the sibling wakes): **holds** (14 distinct states, passes).
- `memory.cfg` (`Durable = FALSE`: the sibling wakes on a value not yet recorded): **breaks** (`SawWhatWasKept` violated in 6 states: producer makes `v1`, sibling wakes on `v1`, run crashes before recording, replay produces and records `v2`, leaving sibling having acted on `v1`).

Rule proven: a sibling wakes only on a value the run keeps (recorded before wake, or recomputed identically by a pure step). Inside one run the handle itself need not be durable (EE-338).

### 8.2 Resource lifetime across durable waits ([Scope](../D1-the-levels-in-effect/models/scope/Scope.tla))

A run acquires a resource, waits on a person, resumes, and uses the resource. While it waits, the engine may release what the run held in memory (on Effect, the run's activation ends; see [D1](../D1-the-levels-in-effect/README.md)).

- Invariant: `UsedOpen` (every resource use observes an open, non-released resource; nothing leaks on exit; release runs once).
- `replay.cfg` (held by the process run and acquired again after the wait): **holds** (9 distinct states, passes).
- `once.cfg` (acquired once and kept across the wait): **breaks** (`UsedOpen` violated: acquire, suspend, engine releases, resume, use released resource).
- `attempt.cfg` (held for one task attempt): **breaks** (`UsedOpen` violated: acquire, suspend ends attempt and releases resource, resume, use released resource).

## 9. Quality

| Attribute | Target and verification |
|---|---|
| Replay consistency | Every sibling hand-off satisfies `SawWhatWasKept` across single or repeated crashes; verified by [Wiring](models/wiring/Wiring.tla) (`durable.cfg`). |
| Resource safety | Every resource access across durable waits satisfies `UsedOpen`, and every exit runs registered compensations in reverse order before release; verified by [Scope](../D1-the-levels-in-effect/models/scope/Scope.tla) (`replay.cfg`) and [Retire](../B15-programs/models/retire/Retire.tla). |
| Static graph validity | Wiring cycle checks, LCA tunneling checks, and Workflow Pattern membership checks run as deterministic code before execution (open build in section 13). |
| Concurrency without hidden coupling | Siblings never reference each other; concurrent layers are derived by topological sort of the parent's wiring graph, and concurrent record writers serialize only at per-section base checks ([B7](../B7-ownership-and-master-records/README.md)). |

## 10. Standards

| Standard | How this view uses it |
|---|---|
| [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint classification (Metamodel) and stakeholder-concern-model structure. |
| [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage classification (design definition) and analysis verification method. |
| [IDEF0](ref:idef0) | Lowest common ancestor arrow tunneling rule for crossings between non-sibling elements. |
| [TLA+](ref:tla-plus) | Formal state-machine verification of `Wiring.tla` and `Scope.tla` with TLC. |
| Workflow Patterns (van der Aalst et al.) | Fixed control-flow vocabulary permitted in parent wiring graphs (external catalog; no local standard record yet). |

## 11. Decisions

### Agreed decisions

- **Lowest common ancestor tunneling (2026-12-14 02:02Z):** arrows run only between parent and child or between siblings; non-sibling crossings tunnel up to the lowest common ancestor, so functions meet only at the venture.
- **Order from wiring and per-output hand-off (2026-12-15 03:00Z):** execution order and concurrency are computed by topological sort of the parent's wiring graph; hand-off is per output through parent handles; control-flow shapes are restricted to the Workflow Patterns catalog.
- **Resource lifetime per level (2026-12-15 03:10Z):** each level holds resources for one exact lifetime; child lifetime ends before parent; process runs re-acquire resources after every durable wait.
- **EE-338 (2026-12-15 13:45Z):** durable waits are only for waits that cross a run boundary; in-run sibling hand-off uses a plain in-memory handle fed only after the value is recorded (or from a pure recomputable step), because completing a durable wait inside the same run restarts the run.
- **Gap triage R1 and R3 (2026-12-15):** early exit and cancellation run registered compensations in reverse order and release resources exactly as normal completion does, ending the run abandoned.

### Proposed decisions (for Torian's yes)

- **Proposed EE (wiring graph validator and schema):** encode the wiring graph (data arrows, typed control arrows with reason, and Workflow Pattern tags) as a validated schema inside process programs so static cycle checks, LCA tunneling checks, and Workflow Pattern checks run automatically before any run starts.
- **Proposed EE (Workflow Patterns catalog record):** add a standard record for van der Aalst's Workflow Patterns in the standard terms registry so every view citing the catalog uses a checked citation.

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | The wiring is part of the process program, and a live run is pinned to the version it started on ([B15](../B15-programs/README.md) 8.1, model [RunVersion](../B15-programs/models/run-lifecycle/RunVersion.tla)). |
| 2 | answered | Section 5.2 rule 2 and model [Wiring](models/wiring/Wiring.tla) (`SawWhatWasKept`: a sibling acts only on a value the run keeps); a source record changing later reaches outputs through `basedOn` ([B15](../B15-programs/README.md) 8.2). |
| 3 | answered | [Section 5.2](#52-siblings-order-from-wiring-hand-off-per-output-agreed-2026-12-15-0300z) rule 1 (order is computed from the wiring; a cycle check refuses accidental cycles; a real loop uses a loop pattern with an exit condition) and rule 2 (a sibling starts when its handle is filled). |
| 4 | answered | A handle that is never filled leaves its producer's activity unmet, which goes back to its tasks or is ended by a person ([B15](../B15-programs/README.md) section 5, model [Activity](../B15-programs/models/activity/Activity.tla)); every wait on a worker races a deadline ([D1](../D1-the-levels-in-effect/README.md) dead-letter model, EE-338). |
| 5 | answered | Section 5.2 rule 2 (a wait on a person or outside event is a durable wait), rule 3 (deferred choice: person or timeout), and [B15](../B15-programs/README.md) 8.4 rule 5. The escalation's statechart is open in [B15](../B15-programs/README.md) (owner F-master). |
| 6 | answered | Section 5.2 rule 2 and the [Wiring](models/wiring/Wiring.tla) bug path: a replayed producer never wakes a sibling twice on a lost value, because the value is recorded before the wake. |
| 7 | answered | The activity exit check over node states ([B15](../B15-programs/README.md) section 5); a model's rerun cannot change what a sibling saw (`SawWhatWasKept`). |
| 8 | answered | Section 5.3 resource lifetime table (each level holds a resource for one lifetime) and the run budget in tokens, money, and wall time ([B15](../B15-programs/README.md) 8.4 rule 7). |
| 9 | answered | Section 5.2 rule 3 (cancellation with compensation); what cannot be compensated, such as a sent message, holds for a person's approval ([B15](../B15-programs/README.md) 8.4 smaller rules). |
| 10 | answered | Section 5.2 rule 1 (each layer runs at once by design), rule 2 (siblings never reference each other), two writers to one section meet the per-section base check ([B7](../B7-ownership-and-master-records/README.md) section 3), and one run per process and subject ([B15](../B15-programs/README.md) 8.4). |
| 11 | answered | Section 5.4 rule 1, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), and model [Retire](../B15-programs/models/retire/Retire.tla). |
| 12 | answered | Section 5.2 rule 1 (the parent declares the wiring; order is computed by code; an ordering with no data behind it is a typed control arrow with its reason) and [B15](../B15-programs/README.md) section 1 rule 4 (one performer per task, by rule). |

## 13. Open work

### Concrete open builds enabled by this spec

1. **Wiring graph schema and static validator:** encode parent wiring graphs (data arrows, typed control arrows with required reason, and Workflow Pattern tags) and implement the static topological sort, cycle check, LCA tunneling check, and pattern-membership check.
2. **Per-output record-then-wake runtime handle:** implement the in-run parent output handle in Effect (per [D1](../D1-the-levels-in-effect/README.md) and EE-338) that wakes waiting siblings only after journal recording or for pure recomputable steps, with crash-replay tests covering `Wiring.tla`'s `memory.cfg` bug path.
3. **Process-level resource scope and reverse compensation runner:** implement per-level resource lifetime scopes (matching [Scope](../D1-the-levels-in-effect/models/scope/Scope.tla) `replay.cfg`) that re-acquire handles after durable waits and unwind registered activity compensations in reverse order on cancel or retire.
4. **Workflow Patterns table and code sketches in D1:** complete the fold-out noted below by adding the Effect bindings for all ten Workflow Patterns to [D1](../D1-the-levels-in-effect/README.md).

### Folded out of this view

- 2026-12-15 review (EE-338): the hand-off rule originally said "always a durable deferred" with one durable deferred per output. Measured on Effect 4.2.1, completing a durable wait the run is waiting on interrupts and replays the run. The rule now states what the model checks: the sibling sees only a recorded or recomputable value, and durable waits are reserved for waits that cross the run.
- The Effect column of the Workflow Patterns table, the process body code sketch, and the Effect names for the wiring graph, its topological order, its cycle check, and the durable wait moved to [D1](../D1-the-levels-in-effect/README.md) (confirmed by Torian 04:18Z). This view keeps the platform-independent patterns and rules only.
- Added "Where a crossing goes" (lowest common ancestor tunneling, decided 2026-12-14 02:02Z), which [B1](../B1-levels-0-to-6/README.md) links here.
- Added "Resource lifetime" (agreed 2026-12-15 03:10Z), stated without Effect scope names (which stay in [D1](../D1-the-levels-in-effect/README.md)); the `Scope.tla` model check summary is kept here as evidence.

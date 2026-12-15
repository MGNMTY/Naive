# Master design 16: the functions as Effect modules (2026-12-14)

> MOVED 2026-12-15: this section's pieces now live in [B2](views/B2-the-element-contract-icom.md), [B7](views/B7-ownership-and-master-records.md), [B8](views/B8-inputs-import-fail-request.md), [D2](views/D2-element-and-record-type-modules-in-effect.md), [decisions-pending](outside-the-design/decisions-pending.md), [plans](outside-the-design/plans.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Status: design only. Nothing here is built. Decided with Torian in thread "Fold APQC scaffold into graph machine", 12:58Z to 13:17Z.

## 1. Why this section

Today the PCF is data (`packages/naive/src/functions/pcf.json`). There are 400 workflow TypeScript modules with step builders, but their code steps have no bodies, and no APQC element is a module. Sections 1, 12 and 13 say what an element is (IDEF0 ICOM, sandboxed levels, placement by T8, derive-not-read). This section is the method that writes all 13 functions that way, top down.

## 2. The element module

Every APQC element, from level 1 to level 5, becomes one TypeScript module. A level 6 step is a builder call inside its parent's Effect program. Shape only, not built:

```ts
// functions/finance/9.2/9.2.1.ts
export default element({
  id: "9.2.1",
  inputs:   [importRef("strategy/goal"), importRef("finance/budget")], // record types it reads or derives
  controls: [importRef("governance/decision-rights")],                 // records that govern it
  outputs:  ["finance/budget-line"],                                    // record types it writes; T8 places them
  mechanism:{ role: "finance-agent", engine: "generate" },
  children: [a1, a2, a3],
})
```

APQC names and ids stay verbatim. Our own activities and tasks are added only after the membership test passes (section 1).

## 3. Method, top down

For each function, in this order:

1. Level 1 module: the category, with its boundary ICOM (what crosses into and out of the function).
2. Level 2 process groups.
3. Level 3 processes, each with its target outputs table (section 7).
4. Level 4 activities and level 5 tasks, as steps of the process's Effect program.
5. Step prompts, only for generate and judge steps.

A function is sealed when `tsc` and the checks for T1 to T8 pass. Strategy is the pilot. After it, the other 12 run in parallel, and the dependency order (strategy, then finance, then products) decides which reviews come first.

## 4. Operating against management and support

PCF 8.0 categories 1 to 6 are operating processes, and 7 to 13 are management and support. This sets the default kind of each arrow:

- What an operating function makes, another operating function reads as an input.
- What a management or support function makes is mostly a control (rules, budgets, policies) or a mechanism (people, systems, tools) for others.

An arrow that goes against its default (a support output read as a plain input, for example) is reported for a person to confirm. It is not refused.

## 5. Who owns a record (decided 13:28Z, replaces 13:17Z)

The owner is the lowest common ancestor of the record type's writers (T8), never below level 2. Written inside one process group: that process group owns it. Across process groups: the function. Across functions: the venture. A process is a program and owns no records. Each process group owns a folder (a namespace), and every record is still its own file, with its own schema, provenance line, lock and sync merge. One file per process group was considered and refused, because two writers of different records would collide on it. See section 17 for what each level owns.

## 6. Inputs: import a record, fail, request (decided 13:11Z to 13:16Z)

- Only level 1 declares what crosses the function boundary (section 17). A process imports only a record type its function declared as an input or that its own function owns, and a child imports only what its parent hands it.
- An element declares only the record type it imports. The producer is not declared, because the write edges and T8 already name the owner and the place the record is stored. Declaring it twice would let the two drift apart.
- The import is an Effect. When the record is missing it fails with a tagged error:

```ts
const budget = yield* importRecord("finance/budget")
class RecordMissing extends Schema.TaggedError<RecordMissing>()("RecordMissing", {
  type: Schema.String,        // finance/budget
  owner: Schema.String,       // the owning element and its role
  ready: Schema.Boolean,      // owner's requirements met?
  missing: Schema.Array(Ref), // what blocks it
}) {}
```

- The failure does not call an agent directly. It raises one request node addressed to the owner. A second import of the same missing record joins that request and raises no new one.
- The owner's workflow starts only when the prerequisites lock (EE-217) says its requirements are met. Until then the request waits, and it raises requests for each missing requirement. That chain of blockers is the explanation: why the import failed, and what it would take to succeed.
- A person-only record (values, a commitment, a decision) is requested from that person as a decision card. An agent never produces it.
- A cycle (A waits on B and B waits on A) never resolves, so a static check refuses a requirement cycle before anything runs (`check-functions.ts` already refuses workflow cycles; it extends to record requirements).
- The request node, the tagged error and every message about it go into the run event stream (SSE and `mentura_run_events`), so a person can watch the reasoning as it happens.
- The handling is code: the Effect program and the kind tables decide what a failure is, who is asked, when work may start, and when a person is needed. Skills stay the words for one step (decided 12:45Z: harness skills at the function level, process guidance served on demand).

The many ways this is communicated, and its edge cases, get a section of their own (not written).

### 6.1 Model check

`models/import-request/ImportRequest.tla`, run with TLC (`-deadlock`, since the end state with every record made has no next step).

| Config | Result | Rule |
|---|---|---|
| `Design.cfg` | no error, 15 distinct states | OneRequest, PersonOnlyPerson, ProducedWhenReady, RequestsMet |
| `NoDedupe.cfg` | OneRequest violated | an import raises a second request for the same record |
| `AgentProducesPersonRecord.cfg` | PersonOnlyPerson violated | an agent makes a person-only record |
| `NoLock.cfg` | ProducedWhenReady violated | the owner starts before its requirements exist |
| `Cycle.cfg` | RequestsMet violated | b and c wait on each other forever, so the cycle must be refused statically |

```mermaid
stateDiagram-v2
  [*] --> missing
  missing --> requested: import fails (RecordMissing)
  requested --> requested: import again (joins, no new request)
  requested --> waiting: requirements missing (request each blocker)
  waiting --> ready: every requirement exists
  requested --> ready: requirements met
  ready --> made: owner produces (person if person-only)
  made --> [*]
```

## 7. Runtime view: a process imports a missing budget

Trigger: the 9.2.1 program runs and imports `finance/budget`, which no one has written. The budget's owner needs `strategy/goal`, which exists, and a person's approval of the spending limit.

```mermaid
sequenceDiagram
  box Hosted (platform)
    participant P as 9.2.1 program
    participant R as router / request node
    participant O as owner workflow (budget)
    participant S as run event stream
  end
  box Outside
    participant F as founder
  end
  P->>R: importRecord("finance/budget")
  R-->>P: fail RecordMissing{owner, ready:false, missing:[limit]}
  Note over R: request node budget: none to requested; route finance/budget: locked
  R->>S: requested, blocked by spending limit
  R->>F: decision card: set the spending limit (person-only)
  F->>R: signed act: limit decided
  Note over R: decision limit: open to decided; request: waiting to ready
  R->>O: start (prerequisites met)
  O->>R: write finance/budget
  Note over R: route finance/budget: open; request: made
  R->>S: made; 9.2.1 may run again
  R->>P: resume
  alt a requirement cycle
    Note over R: refused before running by the static cycle check
  end
```

Failure path (from `NoLock.cfg`): if the owner started before the limit was decided, it would write a budget with no approved limit. The prerequisites lock refuses that start, and the request stays waiting, which shows in the stream.

Built or not: the router, the prerequisites lock, decision cards and the run event stream are built. `element()`, `importRef`, `importRecord`, `RecordMissing`, the request node kind and the requirement cycle check are not built.

## 8. Next

1. The Strategy pilot as element modules (design first, shown before any PR).
2. The communication and edge-case section for requests.
3. Later: the 270 SKILL.md files reconciled with function-level skills.

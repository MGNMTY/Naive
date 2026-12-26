# C1 The venture and the 13 functions

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD1 (one live model across level 0 and the 13 functions), FD3 (person-only acts at level 0 and phase gates) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel |
| Verification method | analysis: R3 by TLC (prerequisite-lock model); `phase` and `start` by TLC (Models section); R1, R5, R6, R7 and R10 by the cross-function check over the 13 function tables and the venture table |
| Evidence | the cross-function check of review C (2026-12-15) over the 13 function tables and the level 0 table, run outside the repository, exit 0; that check in the repository is not built (owner F-master) |
| Encoded as schema | no |
| Implemented | partly: `phase` and `start` kinds exist; the cross-function table checker and founder-only `start` claim restriction are listed under Open work |
| Sources | 10 1. The whole venture; 10 2. The rules decided so far (sections 6 to 9), as one list; 11 10. Result across the nine; 11 11. Edge cases no rule settles |
| Fold pass | folded 2026-12-15, verified by Torian 04:32Z; group C review fixes verified by Torian 14:51Z |

## 1. What this view holds

What spans functions: the rules every function's contract follows, level 0 (the venture itself and its node kinds), and the edge cases between functions. Each function's own contract is its C2 view. The per-function measurement of 2026-12-14 (naive main `c45ceaf`: 150 of 363 processes with no own output, 673 of 2,531 inputs with no producer) is an assessment, not design, and is not kept.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and board members | Starting a business cleanly once, advancing or recycling lifecycle phases through explicit gates, and keeping level 0 governance strictly under person acts. |
| Function spec authors (C2.1 to C2.13) | One shared set of contract rules (R1 to R10) so no two function tables claim the same owner or leave a read without a producer. |
| Builders of Naive | Concrete level 0 node contracts (`phase`, `start`, `board-meeting`) and a single cross-function check that proves all 13 function tables and level 0 agree. |
| Auditors | Clear ownership boundaries (T5 and T8), explicit boundary requests instead of hidden cross-function writes, and signed person acts at level 0. |

## Context

The entity of interest is level 0 (the venture) and the cross-function contract governing all 13 APQC functions. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and board members | Outside the box | Signed person acts for intake, governance, board meetings, and lifecycle phase changes. |
| The 13 functions (C2.1 to C2.13) | Inside the box, level 1 and below | Function contract tables obeying R1 to R10, and boundary requests raised when work crosses owners. |
| The door and graph machine | Inside the box | Level 0 writes (`activity`, `party`, `ask`, `request`, `need`), phase lock checks, and request routing. |
| Business folder scaffold (`naive new`) | Local CLI, outside the box | The `start` lock and folder scaffold that creates an empty business folder ([B18](../B18-the-business-folder/README.md)). |
| External rails | Outside the box | Synced mirrors of external systems of record (R8: payments, payroll, tax, ledger). |

```mermaid
flowchart LR
  FB[Founders and board] -- signed acts: intake, governance, phase --> L0[Level 0: the venture]
  L0 -- R1 to R10 contract rules --> F13[13 APQC functions C2.1 to C2.13]
  F13 -- B8 requests across owners --> DOOR[Door and graph machine]
  DOOR -- level 0 writes and phase lock --> L0
  CLI[naive new CLI] -- start claim and re-check --> BF[Business folder]
  RAILS[External rails] -- R8 synced mirrors --> F13
```

## Black box

What this view provides to views written against it, and what it requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | One venture-wide contract (R1 to R10) aligning level 0 and all 13 APQC functions around the business's goals and lifecycle phases. | None. |
| Function | Level 0 acts (intake, governance, door writes), the 10 cross-function contract rules (R1 to R10), and settled cross-function edge cases (E1 to E5). | Single-owner routes: `B7:route`. Boundary requests: `B8:request`. Need and membership test: `B5:idea-slot`. External rail mirror example: `C2.9:payment`. |
| Authority | Only founders, board members (person acts), and the door (code) write at level 0; phase advances and recycles require a person act and a decided recycle decision on rewind. | Signed person acts and door authority checks: `B12:permission`. |
| Behavior | Three level 0 node kinds: `phase` (ordered five-phase progression and gated recycle under compare-and-write lock), `start` (exclusive folder scaffold claim with re-check and safe stale-lock takeover), and `board-meeting`. | Pinned program versions and bounded runs below level 0: `B15:workflow-run`. |
| Structure | Level 0 ownership of cross-function records (`relationship`, `project`, `policy`, `control`, `control-test`, `activity`, `board-meeting`) and the 13-function partition. | None. |
| Derivation | Level 0 computed views: `activity-summary`, the stakeholder list ([C6](../C6-the-stakeholder-list/README.md)), and `contracts` (union of each function's contract class), all computed on read (R6). | Computed output rules from [B4](../B4-output-types-and-derivation/README.md). |
| Effects | `start` claims and writes an empty local business folder; level 0 door writes append to the box graph; external rails sync only through R8 mirrors. | None. |
| Observation | Cross-function table consistency (R10) and phase/start state transitions recorded on the box timeline. | None. |

## White box

How level 0 and the cross-function contract meet each aspect, one row per aspect, with concrete bindings.

| Aspect | How |
|---|---|
| Purpose | The venture record holds the business identity and goal; the five phases track maturity from discovery to the fifth phase. Binding: [the phase contract](kinds/phase.json). |
| Function | The 10 rules (R1 to R10) govern the 13 function tables and level 0 table; the cross-function check verifies them together. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Authority | Person-only senders on `phase` transitions and `board-meeting` governance events; door-only writes for `activity`, `party`, `ask`, `request`, `need`. Binding: [phase.ts](../../../packages/naive/src/engine/kinds/phase.ts) and [the board-meeting contract](kinds/board-meeting.json). |
| Behavior | `phase` enforces compare-and-write under a lock (`Phase.tla`); `start` enforces claim, re-check, and empty-stale takeover (`Start.tla`). Binding: [phase.ts](../../../packages/naive/src/engine/kinds/phase.ts), [start.ts](../../../packages/naive/src/engine/kinds/start.ts), [the start contract](kinds/start.json). |
| Structure | One owner per record type placed at the lowest common ancestor of its writers (T5, T8), placing multi-function records at level 0. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | `activity-summary`, stakeholder list, and `contracts` are computed on read and never stored as written master records (R6). Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Effects | `start` claims a local folder path and scaffolds files for `naive new` without creating a hosted box. Binding: [start.ts](../../../packages/naive/src/engine/kinds/start.ts). |
| Observation | Phase transitions and board-meeting lifecycle events emit graph acts on the box timeline; R10 computes producer counts rather than storing hand-typed counts. Binding: [phase.ts](../../../packages/naive/src/engine/kinds/phase.ts). |

## 2. Rules for every function's contract

1. **R1 One owner** per record type (T5). The owner is the lowest common ancestor of the record type's writers, never below level 2 (T8; [B3](../B3-theorems-t1-to-t8/README.md), [B7](../B7-ownership-and-master-records/README.md). Confirmed by Torian 04:18Z).
2. **R2 Person steps declare their writes** like any step (decided).
3. **R3 The first producer is unblocked:** every record type has at least one declared writer whose prerequisites the venture can meet from nothing, so declaring writes never locks a route behind itself (TLC checked, `models/prereq-lock/`).
4. **R4 Boundary processes:** a process whose work produces another function's record does not write it. It raises the request of [B8](../B8-inputs-import-fail-request/README.md), which rises to the lowest common ancestor ([B10](../B10-wiring-hand-off-and-resource-lifetime/README.md)). The owning function writes the record. "Handoff" is not a concept of its own (confirmed by Torian 04:32Z).
5. **R5 Bind every owned type:** every record type a function owns gets a producing process. Catch-all outputs are replaced by the precise record type that exists for them. None is deleted, and a business switches off processes it does not run (decided for Finance and Marketing).
6. **R6 Summaries are derived**, computed on read, never written (decided for money-summary). They are Computed outputs ([B4](../B4-output-types-and-derivation/README.md)).
7. **R7 One record per concept:** where two record types name one thing, keep the one APQC names and steps write, retire the other with a migration (decided: opportunity stays, deal goes).
8. **R8 Mirrors of rails are synced, not original:** a record whose custody is a rail's (payments, payroll, tax, ledger) has system of record external or synced ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md), [C2.9](../C2-9-finance-apqc-9-0/README.md)).
9. **R9 New activities pass the membership test** (record type plus writes edge) before they are added. The test is the last gate of the need procedure ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). Values under 1.2.1 is the first.

## 3. Level 0: the venture

The venture is level 0, the box itself. It has no APQC element. Only person acts and the door write at level 0. The derived records are computed there on read. Its table follows.

| Act at level 0 | Trigger | By | Writes |
|---|---|---|---|
| Intake | the founder starts the business | the founder (person act) | venture (name, location, form, industry), venture-goal, party |
| Governance | a founder or the board acts | founders, board members (person acts) | function-switch, founder-agreement, decision-rights, delegation, publication-policy, board, board-meeting |
| The door | an event arrives, an import misses, a need is raised | code | activity, party, ask, request, need |

Owned at level 0 by T8, because writers sit in two or more functions: relationship (3, 7, 12), project (13, 8), policy, control and control-test (9, 11). Their writers stay in the function tables.

Computed at level 0: activity-summary, the stakeholder list ([C6](../C6-the-stakeholder-list/README.md)), and `contracts`, the union of each function's contract class.

R10 **One table set, checked together.** The 13 function tables and the venture table are checked as one: a record type has one function and one kind everywhere, an owner equal to T8 over every writer in every table, and every read has a writer, a computing element, a request or a need somewhere. A count of producers is computed, never typed into a table.


### The venture's contract

Confirmed by Torian on 2026-12-21 06:52Z (message cmsg_01TRojivaFzywKqAKrsycdv8FjUrPT7PwXNMq1b9XVCkpz).

| Slot | What crosses the venture's boundary |
|---|---|
| Inputs | Signed acts from people. Events that arrive through channels and connections, each graded original, relayed or stated. Mirrors synced from rails. A business folder replayed through the door. |
| Controls | The phase and its gate. Signed goals and weights. Decision rights, delegations and the publication policy. The constraint register (law and contracts, each with its source, owner and lift path). The pinned version of the Naive platform. |
| Outputs | Only what leaves the box: issued documents and exports, messages sent, asks and decision cards put to people, requests to outside parties. |
| Mechanisms | People in roles. Agents and models. The Naive platform (door, graph, timeline). Connections and rails. Harnesses. |

A record inside the box is state, not an output. The venture's outputs are only what leaves it (condition `C1-OUT`).

**Level 0 cross-function processes and supersets (decided 2026-12-15):**

- **Raising capital** is a level 0 end-to-end process performed by people (founders and board members), with the functions holding its byproducts: Strategy writes goals and strategic plans (`1.1`, `1.2`), Finance writes financial plans, treasury cash and cap-table records (`9.1`, `9.7`), and External relationships writes investor relationships and deal/legal instruments (`12.1`, `12.4`).
- **The stakeholder superset** is owned at the venture (level 0) as the lowest common ancestor (T8) of its classes' writers: Marketing and sales (`3.4.2`, `3.5`), Human capital (`7.2`, `7.4`), and External relationships (`12.1`, `12.2`, `12.5`). Nobody writes the whole list; it is derived on read from every function's `relationship` records grouped by `party` ([C6](../C6-the-stakeholder-list/README.md)).

### 3a. Level 0's node kinds: phase, start and board-meeting

Three kinds carry level 0 on the graph today. Their build contracts are [the phase contract](kinds/phase.json), [the start contract](kinds/start.json), and [the board-meeting contract](kinds/board-meeting.json) (D11, EE-348).

- **phase.** The business's lifecycle phase: one of the five phases in order (`discovery`, `validation`, `beachhead`, `scale`, `platform`), from discovery to the last (B1), held in the venture record. The rename of `platform` to Ecosystem is decided and not built (roadmap item [ecosystem-phase-rename](../roadmap/items/ecosystem-phase-rename.json), PR 1229). A person advances through the gate of the phase being left, or recycles to an earlier phase with a reason and a decided recycle decision. Every move checks that the phase the person read is the phase the business is in now.
- **start.** The claim a run of `naive new` takes on a folder before it scaffolds an empty business folder there ([B18](../B18-the-business-folder/README.md)): `unclaimed`, `writing`, `done`, `undone`, `stale` or `filled`. Only one run can take the lock, and the folder is read again once the lock is taken. The start makes a folder, not a box: a box exists only on the hosted Naive platform, from the founding act ([D13 section 11](../D13-hosted-platform/README.md#11-provisioning-from-a-business-folder-and-the-box-kind)).
- **board-meeting.** The governance meeting record at level 0, created by code and activated, paused, resumed, completed or archived by person acts.

C1 gives intake to the founder. The code opens the start's `claim` to anyone who runs `naive new`.

Not built (owner F-master): the founder as the only sender of the start's `claim`.

### 3.1 Revisiting a record at a phase gate

A business locks a record in during a phase and looks at it again at the next one.
At a gate each master record the gate names is presented, and the founder confirms it
(looked at, still true), supersedes it (a new version holding from today, [B7](../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held))
or skips it. All three are recorded, because silence cannot be told from neglect: a
business that never touches its business plan ends with a clean record of deciding
that at each gate rather than five blanks. A skip never refuses the phase change.

The review is lighter in Discovery, where the content moves most, and stricter from
Beachhead on, where people and money rest on the record. The gate's own strictness is
already data ([gate-policies.json](../../../packages/naive/src/phases/README.md)); what a
revisit adds is that a record which already exists is put in front of a person again
rather than only measured.

[The gate revisit](models/gate-revisit/README.md) model-checks it, and its bug path is
the race a founder really meets: the gate shows version 1, a run writes version 2 while
they read, and a confirm records agreement to words they never saw. So the gate carries
the version it showed and a confirm is about that version.

The revisit is not built: the gate scores items from the venture folder today and
records no revisit at all.

## 4. Edge cases, settled

- **E1 The venture's own machinery.** `activity` and `activity-summary` are owned by the venture; `activity-summary` is derived. The `handoff` record type is deleted: its 439 writing steps become B8 requests (R4).
- **E2 One promise, three homes** and **E3 Surveys.** Reopened by T8 ([B3](../B3-theorems-t1-to-t8/README.md)): split by service and by audience, each part owned where its writers' lowest common ancestor is. (Their first answers, one `service-level` owned by Service delivery and one `survey` owned by Customer service, are superseded.)
- **E4 Legal.** Contracts split by counterparty role and live with their functions; `legal-matter` goes to Risk and compliance, `ip-asset` to Products, `board-meeting` to the venture, and function 12 compiles.
- **E5 Product registration has no record type.** 6.3.1 Register products records which customer holds which unit (an installed base). No schema holds it. Under [B5](../B5-needs-amendments-and-the-membership-test/README.md) this gap is a need when a business raises it.

## Runtime view

### Scenario 1: two people change the phase at once (the Phase bug path)

Trigger: two founders each run a phase change while the business is in `discovery`. Actors: two people outside, the door, and the `phase` node.

1. Founder A advances to `validation`. The door takes the phase lock, confirms `discovery` matches what A read, and admits the move (`discovery` to `validation`).
2. Founder B advances to `validation` from the same read. The door finds `validation`, not `discovery`, and refuses the move with the current phase.
3. Failure path (`Phase.cfg`): with no lock, both compares pass and both moves land, so the business moves two phases on one read (`OneStepMoves` breaks).
4. The start has the same shape: two runs of `naive new` on one folder. The lock lets one run write and refuses the other (`StartRace` without it), and the re-check refuses a folder that filled after the check (`StartClaimOnly` without it).

```mermaid
sequenceDiagram
  box Outside
    participant A as Founder A (person)
    participant B as Founder B (person)
  end
  box Hosted
    participant D as Door
    participant P as phase node
  end
  A->>D: advance, read discovery (signed act)
  Note over P: discovery to validation
  B->>D: advance, read discovery (signed act)
  D-->>B: refused: the phase is validation now
  alt Phase (no lock)
    B->>D: advance, read discovery
    Note over P: second move lands: OneStepMoves breaks
  end
```

End state: one phase change per read, decided by a person.

### Scenario 2: concurrent `naive new` scaffold and stale-lock takeover (the Start bug paths)

Trigger: two runs of `naive new` target the same local folder, or a run crashes after claiming the lock. Actors: two CLI runs, the local filesystem, and the `start` node.

1. Run 1 checks that the folder is absent or empty, acquires the exclusive lock, re-checks the folder after acquiring the lock, writes the scaffold files, and transitions `start` from `unclaimed` to `writing` to `done`.
2. Run 2 finds the live lock and is refused without writing (`StartFixed.cfg` holds).
3. If Run 1 crashes before writing any files (empty folder with a dead lock), Run 2 verifies the claimant is dead, verifies the folder is still empty, swaps the lock atomically, re-checks the folder, and completes the scaffold (`StartStale.cfg` holds).
4. If Run 1 crashed after writing partial files, Run 2 refuses takeover and marks the folder `stale` so partial files are never silently overwritten.
5. Failure paths: `Start.cfg` and `StartRace.cfg` (no claim: `NoHalfBusiness` and `OneRunPerFolder` break); `StartClaimOnly.cfg` (no re-check after claim: `OnlyOneWriterEver` breaks); `StartStuck.cfg` (dead lock treated as live: `NeverStuck` breaks); `StartTakeLive.cfg` (takeover without checking liveness: `OneRunPerFolder` breaks); `StartTakeBlind.cfg` (blindly removing another taker's lock: `OneRunPerFolder` breaks); `StartTakeNorecheck.cfg` (takeover without re-checking folder emptiness: `NeverTouchesStale` breaks).

## Relationships

| View | Relationship |
|---|---|
| The outside boundary view ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)) | System of record rules for external and synced rails (R8). |
| The theorems view ([B3](../B3-theorems-t1-to-t8/README.md)) | T5 and T8 ownership theorems behind R1 and E2 to E4. |
| The output types view ([B4](../B4-output-types-and-derivation/README.md)) | Computed output semantics for R6 summaries. |
| The needs and amendments view ([B5](../B5-needs-amendments-and-the-membership-test/README.md)) | Membership test (R9) and handling missing record types like E5. |
| The ownership view ([B7](../B7-ownership-and-master-records/README.md)) | Single-owner routes enforced across all 13 functions and level 0. |
| The inputs and requests view ([B8](../B8-inputs-import-fail-request/README.md)) | Boundary requests replacing `handoff` (R4, E1). |
| The wiring view ([B10](../B10-wiring-hand-off-and-resource-lifetime/README.md)) | Routing boundary requests up to the lowest common ancestor (R4). |
| The authority view ([B12](../B12-authority-and-threat-model/README.md)) | Signed person acts and door authority at level 0. |
| The programs view ([B15](../B15-programs/README.md)) | Version pinning and run budgets for function runs below level 0. |
| The business folder view ([B18](../B18-the-business-folder/README.md)) | Empty folder scaffolded by `start` and checked offline. |
| The Finance view ([C2.9](../C2-9-finance-apqc-9-0/README.md)) | External/synced rail mirrors (R8) and multi-function policy/control writers. |
| The stakeholder list view ([C6](../C6-the-stakeholder-list/README.md)) | Derived view computed at level 0 (R6). |

## Models

Two TLA+ models sit under this view and have been verified with TLC (all 11 configurations checked):

A third, [the gate revisit](models/gate-revisit/README.md), was added on 2026-12-26 with four configurations of its own, checked on TLC 1.7.4 that day. Its rows come first in the table.

| Model and config | What it allows | Result (TLC, 2026-12-16) |
|---|---|---|
| [`GateRevisit.tla`](models/gate-revisit/README.md) `GateRevisit.cfg` | a master record presented at a phase gate: confirm, supersede or skip, each recorded, with a run writing it while the founder reads | holds |
| `GateRevisitSilence.cfg` | a phase may be left with nothing recorded | breaks (`EveryPhaseLeftIsAnswered`) |
| `GateRevisitStaleConfirm.cfg` | a confirm records whatever is current, not the version the founder had open | breaks (`ConfirmRecordsWhatWasOpen`) |
| `GateRevisitBlocking.cfg` | a skip refuses the phase change | breaks (`NotStuckOnASkip`) |
| [`Phase.tla`](models/phase/Phase.tla) `PhaseLock.cfg` | compare and write are one step under a lock | holds, 1,604 distinct states |
| `Phase.cfg` | two people change the phase from the same read | breaks (`OneStepMoves`) |
| [`Start.tla`](models/start/Start.tla) `StartFixed.cfg`, `StartStale.cfg` | exclusive claim, re-check, and takeover only of an empty stale folder | hold |
| `Start.cfg`, `StartRace.cfg` | no claim | break (`NoHalfBusiness`, `OneRunPerFolder`) |
| `StartClaimOnly.cfg` | claim with no re-check | breaks (`OnlyOneWriterEver`) |
| `StartStuck.cfg` | every lock counts as live, so a dead run blocks the folder | breaks (`NeverStuck`) |
| `StartTakeLive.cfg` | takeover without checking claimant liveness | breaks (`OneRunPerFolder`) |
| `StartTakeBlind.cfg` | takeover removing a lock another taker just made | breaks (`OneRunPerFolder`) |
| `StartTakeNorecheck.cfg` | takeover without reading the folder again | breaks (`NeverTouchesStale`) |

R3 (first producer unblocked) is checked by the separate prerequisite-lock model (`models/prereq-lock`).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| Cross-function consistency | Zero duplicate owners, zero orphan reads, zero hand-typed producer counts across all 13 functions and level 0 (R10). | Cross-function check (pending in-repository port; see Evidence row). |
| Phase serialization | At most one lifecycle phase transition per read. | `PhaseLock.cfg` holds in TLC; `phase-test.ts`. |
| Safe folder scaffolding | At most one active writer per folder; partial stale folders are never overwritten; dead empty locks never wedge a folder. | `StartFixed.cfg` and `StartStale.cfg` hold in TLC; `start-test.ts`. |


### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| C1-OUT | A record inside the box is state, not an output; the venture's outputs are only what leaves it. | code predicate | `none: not built` |
| C1-R1 | Every record type has one owner at the lowest common ancestor of its writers, never below level 2 (T5, T8). | code predicate | `none: not built` |
| C1-R2 | Every element contract declares its inputs, controls, outputs and mechanisms (ICOM). | code predicate | `none: not built` |
| C1-R3 | Every route's first producer is unblocked so no circular prerequisite lock exists. | model invariant | [PrereqLock.cfg](../B7-ownership-and-master-records/models/prereq-lock/PrereqLock.cfg) (`NoDeadlock`) |
| C1-R4 | Cross-function handoffs enter as `B8:request` nodes rising to the lowest common ancestor, never as direct writes across owners. | code predicate | `none: not built` |
| C1-R5 | Every record read in a function table has a declared writer, computing element, request or need. | code predicate | `none: not built` |
| C1-R6 | Level 0 summaries (`activity-summary`, stakeholder list, `contracts`) are computed on read and never stored as written master records. | code predicate | `none: not built` |
| C1-R7 | Record types shared across functions are named identically everywhere in the tables. | code predicate | `none: not built` |
| C1-R8 | Mirrors of external rails (payments, payroll, tax, ledger) are marked external or synced rather than original. | code predicate | `none: not built` |
| C1-R9 | A new activity enters only after passing the B5 membership test. | person's act | `none: not built` |
| C1-R10 | All 13 function tables and the venture table agree when checked together as one set, with producer counts computed rather than hand-typed. | code predicate | `none: not built` |
| C1-E1 | The `handoff` record type is deleted and its writing steps are `B8:request` nodes. | code predicate | `none: not built` |
| C1-E2 | `service-level` splits by service and each part is owned at the T8 lowest common ancestor of its writers. | code predicate | `none: not built` |
| C1-E3 | `survey` splits by audience and each part is owned at the T8 lowest common ancestor of its writers. | code predicate | `none: not built` |
| C1-E4 | Contracts split by counterparty role with their owning functions; `legal-matter` belongs to Risk and compliance, `ip-asset` to Products, `board-meeting` to the venture. | code predicate | `none: not built` |
| C1-E5 | Missing product registration schema (6.3.1) enters through B5 as a need when a business raises it. | person's act | `none: not built` |
| C1-P1 | At most one lifecycle phase transition may land per read, gated by compare-and-write under a lock. | model invariant | [PhaseLock.cfg](models/phase/PhaseLock.cfg) (`OneStepMoves`) |
| C1-S1 | At most one active `naive new` run writes a local folder, partial stale folders are never overwritten, and empty dead locks never wedge a folder. | model invariant | [StartFixed.cfg](models/start/StartFixed.cfg), [StartStale.cfg](models/start/StartStale.cfg) (`OneRunPerFolder`, `NoHalfBusiness`, `OnlyOneWriterEver`, `NeverStuck`, `NeverTouchesStale`) |

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): model view framing for the venture and 13-function contract.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design-definition stage lifecycle framing.
- [APQC PCF](ref:apqc-pcf): the 13-function process classification structure below level 0.
- [TLA+](ref:tla-plus): formal verification of `Phase.tla` and `Start.tla`.
- [arc42](ref:arc42): runtime view structure for phase locking and start-claim scenarios.

## Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| R1 to R10 (2026-12-15) | One owner at LCA (T5, T8), boundary requests instead of handoffs, derived summaries, synced rail mirrors, membership test, and one combined cross-function table check. | Cross-function check (pending in-repository port) |
| E1 to E5 (2026-12-15) | `handoff` deleted; `service-level` and `survey` split by T8; legal contracts split by counterparty role with `board-meeting` at level 0; product registration handled as a B5 need. | Function tables and `data-model.json` |
| EE-348 | Build contracts for level 0 kinds (`phase`, `start`, `board-meeting`). | the `phase` and `start` kind modules |
| EE-350 | `start` scaffolds an offline business folder; a box exists only on the hosted Naive platform from the founding act. | `start.ts` and `check-folder.ts` |
| Venture contract (2026-12-21 06:52Z, message cmsg_01TRojivaFzywKqAKrsycdv8FjUrPT7PwXNMq1b9XVCkpz) | Confirmed the venture's A-0 inputs, controls, outputs and mechanisms table and the rule that a record inside the box is state while outputs are only what leaves it. | `C1-OUT` (not built) |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | each process run is pinned to its program's version ([B15](../B15-programs/README.md) 8.1); a table change reaches runs only through that |
| 2 | answered | derived records are computed on read (R6); a stored record that a run read is handled by [B15](../B15-programs/README.md) 8.2 |
| 3 | answered | [section 3](#3-level-0-the-venture): only person acts and the door write at level 0; level 0 never starts itself |
| 4 | answered | [R4](#2-rules-for-every-functions-contract) and [R10](#3-level-0-the-venture): a missing read raises a B8 request, and every read has a writer, a computing element, a request or a need |
| 5 | open | not built (owner F-master): an intake the founder starts and never finishes |
| 6 | open | not built (owner F-master): a second intake for the same business |
| 7 | answered | [R10](#3-level-0-the-venture), checked together over all tables; a person confirms each drafted item |
| 8 | not applicable | at level 0: acts are person acts and door code; runs below are bounded by [B15](../B15-programs/README.md) 8.4 rule 7 |
| 9 | not applicable | at level 0: what leaves the box is a C5 delivery |
| 10 | answered | [R1](#2-rules-for-every-functions-contract) and [T8](../B3-theorems-t1-to-t8/README.md): one owner per record type, so two writers in two functions place the owner at level 0 |
| 11 | open | not built (owner F-master): closing the business part way |
| 12 | answered | section 3: founders and board members by person acts, the door by code ([B12](../B12-authority-and-threat-model/README.md)) |

## Open work

- Not built (owner F-master): port the cross-function table check (R1, R5, R6, R7, R10) into the repository so CI checks all 13 function tables and level 0 together.
- Not built (owner F-master): restrict `start`'s `claim` sender to the founder or align the intake contract with offline local scaffolding.
- Not built (owner F-master): define and model incomplete intake recovery (Gap row 5), duplicate intake rejection (Gap row 6), and mid-flight business close (Gap row 11).

## Folded out of this view
- Section 10 part 1's table (counts per function at `c45ceaf`) moves to assessments: it measures code from before the metamodel.
- R1's "one function or the venture" is replaced by the confirmed T5 and T8 wording (04:18Z).
- R4 rewritten: the boundary handoff is the B8 request rising to the lowest common ancestor; "handoff" dropped as a concept (confirmed by Torian 04:32Z).
- R6, R8 and R9 now link the views that define them; R9 places the membership test as the last gate of the need procedure.
- E2 and E3's first decisions (one `service-level`, one `survey`) are superseded by the T8 splits; E4's original recommendation (contract and legal-matter in 12) is withdrawn and replaced by the T8 line. Section 11 part 11's history lines are folded into each case.
- "The coverage check of section 6" now points to the planned check in the not-built list.

## Folded out of this view (pstack review of group C, 2026-12-15, to verify)
- Section 3, the target across nine functions, is removed: all 13 are re-derived, and a target is a plan.
- New section 3: level 0, the venture, with its own table. Before, 51 requests went to venture types that no table wrote.
- R10 added: the tables are checked together. Each per-function check had passed while the tables contradicted each other.
- E1: the `handoff` record type is deleted (R4 had already dropped the concept).
- E5's recommendation is removed. The gap is a need when a business raises it.
- Header: verification method and evidence now name the TLC model for R3 and the cross-function check.

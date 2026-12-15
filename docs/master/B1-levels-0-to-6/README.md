# B1 Levels 0 to 6

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | inspection (Torian verified 02:48Z) |
| Evidence | `packages/naive/src/functions/metamodel/element-test.ts`, `packages/naive/src/checks/check-pcf-elements-test.ts` |
| Encoded as schema | partly: `functions/metamodel/element.ts` (levels, slots, the level 1 contract rules) |
| Implemented | partly: `check-pcf-elements` runs the level 1 contract check; no level 1 contract is verified yet |
| Sources | 24 Level 0: venture; 24 Level 1: function; 24 Level 2: process group; 24 Level 3: process; 24 Level 4: activity; 24 Level 5: task; 24 Level 6: step; 17 1. The rule; 17 2. The levels; 1 4. Levels |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z |

## The rule

Levels nest. Only level 1 declares arrows that cross a function's boundary: inputs from and outputs to other functions, controls and mechanisms (roles). Every lower level receives only what its parent hands it and returns its outputs to its parent. The parent declares the wiring between its children; a child never names a sibling or anything outside its parent (IDEF0, IEEE 1320.1: a parent diagram is the boundary of its children). Functions talk only through the venture, and a crossing rises only to the lowest common ancestor ([B10](../B10-wiring-hand-off-and-resource-lifetime/README.md)). Every level's definition names its immediate children and what each adds, checked against the tree.

Each contract has one authored source. The level 1 contract, what crosses the function boundary, is authored, confirmed by a person and versioned, and it changes only through a need and an amendment ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). Level 3 is authored. Level 2 is computed from its processes, and a check compares it with level 1: an input or output that the level 1 contract lacks is a static error, found before anything runs. A contract computed from its children could never refuse a child, so level 1 is not computed.

## The levels at a glance

| Level | Is | Names from | Owns records | ICOM |
|---|---|---|---|---|
| 0 Venture | the versioned model of one enterprise (A-0 context and A0 wiring) | Naive | records owned across functions ([B7](../B7-ownership-and-master-records/README.md)) | A-0: the arrows between the venture and the outside. A0: the arrows between functions |
| 1 Function | a lasting division of work by kind of result | APQC PCF 8.0 category, verbatim (13) | records owned across its process groups | authored and confirmed by a person; its process groups must fit inside it |
| 2 Process group | one coherent part of a function's work | APQC, verbatim | the lowest level that owns records; one master record | computed from its processes, checked against level 1 |
| 3 Process | a repeatable transformation with a trigger | APQC, verbatim | none | authored here first |
| 4 Activity | one state a process run passes through | APQC, or Naive's own after the membership test | none (writes, does not own) | refines its parent's |
| 5 Task | the smallest piece for one performer | APQC, or Naive's own after the membership test | none | refines its parent's |
| 6 Step | one act on one node by one engine | Naive | none | refines its task's |

APQC names and definitions stay word for word as reference notes; authored definitions are kept separate from them. Naive extends activities and tasks before it adds a process, and never adds an element without the membership test ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).

## Level 0: venture

- **Is:** the versioned model of one enterprise: records, rules, roles and one timeline. It is not the company, the people, the Naive platform or a harness.
- **Names:** its functions, each with what it adds.
- **ICOM:** two IDEF0 diagrams. The A-0 context diagram holds the arrows between the venture and the outside. The A0 diagram wires the functions to each other.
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

ICOM: authored, confirmed by a person and versioned. It declares every arrow that crosses the function boundary. The computed ICOM of its process groups must fit inside it. A process that needs more is a static error, fixed by a need and an amendment ([B5](../B5-needs-amendments-and-the-membership-test/README.md)) or by changing the process.

## Level 2: process group

**One coherent part of a function's work, securing one part of its end.**

Tests:
- **Part of the parent's end.**
- **Distinct and jointly exhaustive** among its siblings.
- **Accountable for one body of output, of any type.** It keeps at least the stored specification of that output, and that specification is its master record. A compute-and-compile group's specification holds its targets, selections and views. Work with no choice of its own is a derivation run by the Naive platform, not a process group.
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

ICOM: computed from its processes, and checked against its function's level 1 contract.

## Level 3: process

**A repeatable transformation inside one process group, started by a trigger, delivering one intended result.** APQC's overview: "a series of interrelated activities that convert inputs into results (outputs) ... consume resources ... require standards ... respond to control systems". Wording confirmed by Torian 04:18Z against APQC.

Tests:
- **Part of its group's end.**
- **Distinct and jointly exhaustive.**
- **Repeatable:** a trigger and an end state. Each run is a workflow-run node with its own statechart.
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

An activity performs nothing: it is a definition, an entry guard and an exit check, and its tasks and steps do the work ([B15](../B15-programs/README.md)). Every activity has at least one task, and every task at least one step.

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
- **Research suggestions:** every research task's contract requires suggestions of missing record types, document types, computations and compilations. Each enters as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md), source 5).

## Level 6: step

**One act on one node, by one engine** (code, the judge, a model generating, or a person). Decomposition stops here.

Allowed pairs of operation and engine:

| Operation | Allowed engines |
|---|---|
| store | code (captured source), model (draft accepted by a person or the gate), person |
| compute | code only |
| compile | code only |
| judge | the judge, answering a written question; code reads the answer at a line |
| decide | person only. When a rule settles the answer, the step is a compute, not a decide |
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

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view.

1. A level 1 contract or the level 0 end waiting for a person's confirmation is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla)). Until it is answered the contract is a held draft at the gate, and processes build against the last confirmed version only.
2. Switching a function off, or an amendment that removes an element, is a retire ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla)). It is refused while a live run is pinned under the element or a request addressed to it is open. A person ends or migrates those first, and open requests go back to their asker as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). The element's stored records stay readable, frozen under their last owner. Ending one run part way is [B15 8.4](../B15-programs/README.md#84-the-other-rules) rule 8.

## Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | open | [B15](../B15-programs/README.md) 8.1 pins a run to its program version, but B1 does not say whether an amendment to the level 1 contract (or a recomputed level 2 contract) is part of that version, or what a live run does when the amended contract drops an arrow it imports. The fix is not built: it follows rule R5 of the gap triage of 2026-12-15 (everything versioned is pinned, and changes migrate), written by its own pull request. |
| 2 | answered | B1 ["The rule"](#the-rule), paragraph 2 (level 2 is recomputed from its processes and checked against level 1 before anything runs); for run outputs, [B15](../B15-programs/README.md) 8.2 and model [Staleness](../models/run-lifecycle/Staleness.tla). |
| 3 | answered | B1 level 3 tests ("Repeatable: a trigger and an end state"); [B15](../B15-programs/README.md) 8.3 (three typed triggers, the trigger-cycle check) and model [TriggerCycle](../models/run-lifecycle/TriggerCycle.tla); activities open by their entry guard ([B15](../B15-programs/README.md) section 5). |
| 4 | answered | B1 ["The rule"](#the-rule) (an input the level 1 contract lacks is a static error); at run time [B8](../B8-inputs-import-fail-request/README.md) (`RecordMissing`, one request) and [B15](../B15-programs/README.md) 8.4 rule 4 (required or optional inputs). |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../models/person-wait/PersonWait.tla) |
| 6 | answered | B1 level 6 tests ("Idempotent on retry (evidence first)"); [B15](../B15-programs/README.md) 8.4 smaller rules (idempotency key is process plus subject). |
| 7 | answered | B1 level 5 ("Checkable done: a done condition code can check"), level 6 allowed pairs, and "Generated plans" (code checks a model's plan against the parent's contract); [B15](../B15-programs/README.md) section 5 (exit check, unmet goes back) and 8.4 rule 6 (fixtures and evaluation sets). |
| 8 | answered | B1 level 3 ("Measured: quality, rate and cost") and "Generated plans" (the contract covers budget); [B15](../B15-programs/README.md) 8.4 rule 7 and [B11](../B11-outcomes-and-cost-metering/README.md) section 5. |
| 9 | answered | B1 level 6 table, row "communicate" (code sends only what a person approved or a standing approval covers); [B15](../B15-programs/README.md) 8.4 smaller rules (send holds until a person approves); [B4](../B4-output-types-and-derivation/README.md) rule 2 (what leaves is snapshotted). |
| 10 | answered | [B15](../B15-programs/README.md) 8.4 smaller rules (one run per process and subject); [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) rule 1 (concurrent layers come from the wiring); [B7](../B7-ownership-and-master-records/README.md) section 3 (per-section base check when two writers meet). |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../models/retire/Retire.tla) |
| 12 | answered | B1 level 1 and level 2 tests (one accountable owner role), level 5 (one performer role), level 6 (decide is person only); [B15](../B15-programs/README.md) section 1 rule 4 (performer by rule); the operator layer resolves the role to a person holder at decide time ([B14](../B14-operators/README.md)). |

## Folded out of this view
- Torian's yes 2026-12-15 13:45Z (pstack review choice 1): the level 1 contract is authored and confirmed by a person; level 2 is computed and checked against it. "Computed from children" for level 1 is gone.
- pstack review 2026-12-15: the research suggestions block was cut to one line (it was confidential and this repository is public; kept in private project files); the decide row says person only (a rule-settled answer is a compute); level 0 names both IDEF0 diagrams, A-0 and A0; the stale evidence note and the `check-pcf` name were dropped.
- Section 17's level table is replaced by the table above. Its line "level 0 owns the router, decision queue and timeline" is dropped: under the 12-14 box versus platform decision the router and the decision queue are the Naive platform; the venture holds only their records and its timeline (confirmed by Torian 04:18Z).
- "The process is an Effect program" moves to [D1](../D1-the-levels-in-effect/README.md), so this view stays independent of the Effect platform.
- Owner placement (lowest common ancestor, never below level 2) lives in [B7](../B7-ownership-and-master-records/README.md); documents as rendered views live in [B9](../B9-documents-and-snapshots/README.md).
- Section 1's level table is merged into the table above (its source and leaf-rule columns).

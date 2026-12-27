# B2. The element contract (ICOM)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | inspection (Torian verified 04:18Z) and analysis: TLA+ models [MechanismBinding](models/mechanism-binding/MechanismBinding.tla), [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) and [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| Evidence | [element tests](../../../packages/naive/src/functions/metamodel/element-test.ts), [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla), [MechanismBinding](models/mechanism-binding/README.md) |
| Encoded as schema | partly: inputs, outputs, controls and mechanism with a place in [element.ts](../../../packages/naive/src/functions/metamodel/element.ts); the parsed definition is not encoded |
| Implemented | partly: level 2 computed ICOM fit check runs in [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts); holdings check, contract versions in program hash and parsed definition schema remain open (see Open work) |
| Sources | 17 3. From an APQC definition to ICOM; 17 5. Example: Finance 9.2 (shape only); 16 4. Operating against management and support; 1 5. Types (sketch) (moved from B4) |
| Fold pass | folded 2026-12-15, verified by Torian 04:18Z; complete-spec shape and the mechanism binding added 2026-12-17, spec pass 2026-12-19, not yet verified |
| Serves | FD1 (every element contract is a stateful graph boundary), FD3 (a person confirms level 1 contracts and parses, and who decides), FD4 (levels 0 to 6 each carry an ICOM contract) |

## 2. Stakeholders and concerns

This view says what an element promises: its contract, in [IDEF0](ref:idef0)'s inputs, controls, outputs and mechanisms (ICOM). Every element of levels 1 to 6 has one, every program is generated from one, and every view that wires work between elements reads one.

| Stakeholder | Concern |
|---|---|
| Founder and the people of a business | What each element reads, is governed by, writes and is performed by; that a level 1 contract changes only by a person's act. |
| Role holders | Which elements their role performs, through the mechanism arrow, and that a decide act is theirs alone. |
| Actors (people, digital workers, Claude threads, Hermes) | That they perform an element only while they hold its role, and lose the work the moment the holding ends. |
| Builders of Naive | One shape to encode: the box, its arrows and their endpoints, and the checks that seal a function (the theorems view). |
| Authors of every other view | One contract to cite for what crosses an element's edge, and one rule for where a missing input goes (a need at level 1). |
| Auditors | Every contract version pinned in the program's hash, every parse confirmed by a named person. |

## 3. Context

The entity of interest is one element's contract. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| The parent element | Inside the box, the modules zone | The inputs, controls and mechanisms it hands down; the outputs it wires to siblings. |
| Child elements | Inside the box | The refinements of this contract, which never add to it. |
| The record store | Inside the box, the store zone | The record types each arrow names, read and written through the door. |
| Roles and holdings (the operators view) | Inside the box | The role a mechanism names, and the holding that binds an actor to it. |
| Actors | Outside | The work they perform under a held holding. |
| APQC's framework | Outside, reference data | The verbatim name and definition a model parses into a draft. |
| People | Outside | The confirmation of each parse and each level 1 contract. |
| The program (the programs view) | Inside the box | Generated from the contract; its reads and writes equal the contract's slots. |

```mermaid
flowchart LR
  subgraph Outside
    PE[People]
    AC[Actors]
    APQC[APQC definition]
  end
  subgraph Box
    PA[Parent element]
    EL[Element contract: inputs, controls, outputs, mechanism]
    CH[Child elements]
    RT[Record types]
    RO[Role and holdings]
    PR[Program]
  end
  APQC -- drafted parse --> EL
  PE -- confirms parse and level 1 --> EL
  PA -- hands down inputs, controls, mechanism --> EL
  EL -- refined by --> CH
  EL -- arrows name --> RT
  EL -- mechanism names --> RO
  AC -- holds --> RO
  EL -- generates --> PR
```

## 4. Black box

What this view provides to the views written against it, and what it requires, one row per aspect. The required members are declared as `uses` edges in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Each element's purpose slot: the outputs it exists to make. | None: goals and weights are the Decisions view's records, which steps that rank read. |
| Function | The ICOM of every element: authored at levels 1 and 3, computed at level 2, refined below (["Where an element's ICOM comes from"](#where-an-elements-icom-comes-from)). | The element tree and its slots: `B1:element`. |
| Authority | A level 1 contract and every parse are confirmed by a person; the mechanism names a role, never an actor, and a holder decides within the business's limits (["Mechanism"](#mechanism-a-role-bound-to-an-actor-by-a-holding)). | Roles and their holdings: `B14:role`. Every confirmation is an act the door admits: `B12:permission`. |
| Behavior | A new contract version on every change, live runs draining on the old one ([Contract versions](#contract-versions-r5)); a parse waiting on a person is a person wait. | Each slot's states (hole, proposed, declared, verified): `B1:element-slot`. |
| Structure | The box, its four arrow kinds and their endpoints ([Types](#types-sketch)); the graph edges reads, governed-by, writes and performed-by. | The element tree: `B1:element`. |
| Derivation | A level 2 contract computed from its processes and checked against level 1; each arrow's default kind from the PCF category (["Operating against management and support"](#operating-against-management-and-support)). | None. |
| Effects | The contract is the type of the element's own Effect: its inputs, controls, outputs and mechanisms are what that Effect needs, checks, returns and calls (EE-542). Not built (owner F-master): today a program file and one runner hold the logic. | A run of the generated program: `B15:workflow-run`. A missing input raises a request by type: `B8:request`. An outside mechanism reaches its system through `C5:connection`. |
| Observation | Each confirmation and each contract version is an act on the timeline, with the person who made it. | None: the timeline is the store's. |

## 5. White box

How the contract meets each face, one row per aspect. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | The purpose slot, a hole until filled. Binding: [element.ts](../../../packages/naive/src/functions/metamodel/element.ts). |
| Function | The verb and nine slots ([The explicit element](#the-explicit-element)), each a hole, a proposal, a declared or a verified value. Binding: [the element contract](../B1-levels-0-to-6/kinds/element.json). |
| Authority | The mechanism slot holds a role; a task resolves its performer from the role's held holdings, and the door checks the holding again at the act. Binding: [the role contract](../B14-operators/kinds/role.json). |
| Behavior | A slot moves hole, proposed, declared, verified; a person verifies a level 1 slot. Binding: [the element-slot contract](../B1-levels-0-to-6/kinds/element-slot.json). |
| Structure | The Element schema, which encodes the slots of [the explicit element](#the-explicit-element), and the endpoint and parsed definition of the [types sketch](#types-sketch). Binding: [element.ts](../../../packages/naive/src/functions/metamodel/element.ts). |
| Derivation | The level 2 fit check computes each process group's contract from its processes. Binding: [check-pcf-elements.ts](../../../packages/naive/src/checks/check-pcf-elements.ts). |
| Effects | Whatever the element changes outside the business, such as an email sent. Binding: none: the element's own Effect is not built (owner F-master). |
| Observation | Binding: none: confirmations are acts the store's timeline already keeps; this view adds no trace. |

### The explicit element

Of APQC's 2,017 elements, the text clearly states a trigger for 9, a control for 49, a mechanism for 53, an input for 211 and a concrete output for 286. 1,032 state no slot clearly. Our element states every slot. APQC's name and definition stay verbatim beside it as a note, and are never parsed to decide anything. The shape every element is rewritten to, with our own name, definition and object, is on [the rewritten element](the-rewritten-element.md).

| Slot | Holds | Rule |
|---|---|---|
| verb | a generic verb (one of the eight MIT Process Handbook verbs) and a content verb | the content verb resolves a light verb: "conduct testing" is test |
| outputs | record type, output type, place | one output type and one place per output |
| output types | the set of stored, computed, compiled | exactly one at a step; a set above it |
| inputs | record type, place, and for an outside input its origin grade | never names a connector |
| controls | a record type or rule, and its source | tighten only, going down |
| mechanism | a role and a place | never a person |
| trigger | an event, a schedule or a request | starts the work |
| conditions | rules | code predicates |
| purpose | the parent output this serves | one parent output |
| arrows | input, control or mechanism arrows to siblings | carried through the parent |

Output types are granted downward. A parent's set is a control on its children. A child type the parent lacks is refused (`granted`). A type the children produce that the parent does not list is `undeclared` and fails. A type the parent lists that no child produces is `phantom`, and is reported for a person to keep or remove. A step has exactly one output type, and each of its outputs has that type. Built: `stepRule` and `familyRule` in [element.ts](../../../packages/naive/src/functions/metamodel/element.ts).

Place says where an output is kept or worked out. Inside means the box. Outside means an outside system of record or computation, where the box holds a mirror or a pointer and reaches it through a connection. Place follows the record type's system of record answer in the outside boundary view (A3).

An input, an output or a mechanism at place outside is a connection requirement: a record type, an operation (read, write or compute) and, for an input, its origin grade. Which level declares, defines and executes it is in [the programs view](../B15-programs/grammar-and-packs.md). A connection requirement has no stored state. Its state is derived from the `connection` kind: unmet when no connected connection covers it, bound when one does, degraded when that connection is failing. The connectors that could cover an unmet requirement are a computed list on the decision card, and choosing one is a person's decision, kept as a decision record. No code derives this state yet ([Open work](#13-open-work)).

### Where an element's ICOM comes from

The ICOM is our definition of an element and its only authored form. It is authored at level 1 (what crosses the function boundary, confirmed by a person) and at level 3. Level 2 is computed from its processes and checked against level 1. Levels 4 to 6 refine their parent's ICOM and never add to it ([B1](../B1-levels-0-to-6/README.md)). The APQC text stays verbatim beside it as a note, and a one-sentence definition in our conventions is generated from the ICOM ([B4](../B4-output-types-and-derivation/README.md), definitions inside the modules).

The APQC definition is parsed to help draft it: the verb is the transformation (the box), the head noun is the output, the modifiers are controls. A model drafts the parse and a person confirms it. Inputs are what that output needs, and each one must be supplied by the parent. A definition that needs an input the level 1 contract does not supply is a gap at the level 1 contract. It is a static error, raised as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)), not patched below.

The ICOM roles (box, mechanism, control, output) and the output types are in [B4](../B4-output-types-and-derivation/README.md).

### Operating against management and support

PCF 8.0 categories 1 to 6 are operating processes, and 7 to 13 are management and support. This sets the default kind of each arrow:

- What an operating function makes, another operating function reads as an input.
- What a management or support function makes is mostly a control (rules, budgets, policies) or a mechanism (people, systems, tools) for others.

An arrow that goes against its default (a support output read as a plain input, for example) is reported for a person to confirm. It is not refused.

Graph edges: input = reads, control = governed-by, output = writes, mechanism = performed-by.

### Mechanism: a role, bound to an actor by a holding

The mechanism arrow names a role, never an actor (EE-411). Who performs is worked out when a task starts, from the role's holdings in [the operators view](../B14-operators/README.md):

1. **The contract names a role.** The mechanism slot of an element holds a role and its place. A contract never names a person, a worker, a Claude thread or Hermes.
2. **A task resolves its performer when it starts.** The performer is an actor whose holding of that role is held at that moment. No such holding is a person wait with a deadline and a delegate ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step)).
3. **The door checks the holding again at the act.** An actor whose holding was suspended or ended mid-task has its act refused, and the task goes back to resolve a performer again.
4. **A person holder decides, or Naive within a limit the business set (EE-542).** Until the limits exist, a worker may hold the same role and draft, and a decide act is admitted only from a person whose holding of the role is held (the operators view, rule 4).
5. **A mechanism at place outside is an outside system the role reaches through a connection** ([C5](../C5-channels-activities-conversations-identity-and-con/README.md)); the role is still the performer of record.

The model is [MechanismBinding](models/mechanism-binding/README.md): MechanismBinding-design holds; MechanismBinding-nodoorcheck breaks `NoActWithoutHolding` and MechanismBinding-anyholder breaks `OnlyAPersonDecides`.

Not built: holdings as records the door reads, so resolving a performer from a role and the door's holding check have no code yet; today the door holds a non-person actor's write to an open decision as a draft, by actor kind.

### Types (sketch)

The encoded shape of an element is the slot table in [The explicit element](#the-explicit-element). This sketch adds what the schema does not hold yet: the endpoint of an arrow and the parsed definition (Open work). Platform-independent shape of a box, its arrows, endpoints and parsed definition (bound to Effect Schema in [the Effect binding of element modules](../D2-element-and-record-type-modules-in-effect/README.md)):

| Shape | Fields | Rule |
|---|---|---|
| Level | integer `0` to `6` | Matches the seven levels of the element tree. |
| Origin | `apqc` number and verbatim `text`, or `naive` decision id | Records whether the element came from APQC or a Naive extension. |
| ParsedDefinition | `verb` (fixed verb list), `head` (ontology noun), `modifiers` (adjectives and noun adjuncts), `objects` (ontology nouns), `origin`, `confirmedBy` (person id) | Only `head` counts for membership; modifiers never count; a model drafts and a person confirms. |
| Endpoint | `box` (child element in same diagram), `boundary` (edge of parent box), or `outside` (level 0 only) | Enforces local wiring; siblings never reach across parents. |

### Example: Finance 9.2 (shape only)

```mermaid
flowchart LR
  subgraph V[0 Venture]
    S[1 Strategy] -- goal --> F
    subgraph F[1 Finance 9.0]
      direction LR
      PG[2 Process group 9.2 owns finance/budget-line]
      PG --> P1[3 9.2.1 program]
      P1 -- budget-line --> P3[3 9.2.3 program]
    end
    F -- budget --> P[1 Products]
  end
```

Strategy's goal enters only at Finance level 1, which hands it to 9.2, which hands it to 9.2.1. 9.2.1's budget line goes to 9.2.3 because 9.2 wired it there; 9.2.1 never names 9.2.3.

### Contract versions (R5)

Every change to an ICOM is a new contract version, under the version rule in [B1](../B1-levels-0-to-6/README.md#versions-everything-versioned-is-pinned-r5):

1. A program's version hash covers the contracts of its ancestors that it was checked against, so a contract change gives every program under it a new version.
2. The build reruns the level 2 fit check and every child's refinement check on the new contract before anything installs.
3. A change that removes an arrow a live run imports is breaking. The run finishes on the version it is pinned to ([B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on)), and an open request for the removed input closes with that reason ([B8](../B8-inputs-import-fail-request/README.md#when-the-owner-or-the-contract-changes-under-an-open-request)).
4. Arrows name record types. A change to a record type an arrow names (its schema or its owner) reruns the checks of every contract that names it, and a parse a person confirmed is redrafted beside the old one for the person to confirm again, never rewritten.

Built or not: contract versions in the program hash and the recheck on a record-type change are not built.

### Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15, applied to this view with its local fixes.

1. A parse waiting for a person's confirmation, and an arrow reported for a person to confirm against its default kind, are person waits ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). The element builds against its last confirmed version meanwhile.
2. Two amendments to one contract at once: the first to land wins, and the second is rebased on it and checked again before it lands.

### When a record an element read changes

Each input says what its element does when its record gets a new version, as `changed` ([EE-620](../../decisions/EE-620.json)): `raise-at-gate` (a person sees it at the next phase gate, [C1 3.1](../C1-the-venture-and-the-13-functions/README.md#31-revisiting-a-record-at-a-phase-gate)), `run-again` (one run for one change, only where a person wrote it) or `leave` (a snapshot by design, recorded as an answer). An input that states nothing takes `raise-at-gate`. Built: [record-changed.ts](../../../packages/naive/src/functions/metamodel/record-changed.ts), one answer for every element that read the record and the raised items no person answered; `naive sets-off --write <record type>` prints the answers, and `check-inputs-on-change` holds the 6,276 inputs that state nothing to a count that may only shrink.

Not built (owner F-master): asking for the answers when a record is written, raising an item at a gate ([C1](../C1-the-venture-and-the-13-functions/gate-revisit.md)) and starting the run ([B15](../B15-programs/README.md)). A run standing at a question, and how a run starts again, are [#1809](https://github.com/MGNMTY/Naive/pull/1809)'s.

## 6. Relationships

| View | Relationship |
|---|---|
| The levels view | The tree this contract hangs on, the slots and their states, and the version rule. |
| The theorems view | Proves that contracts fit their parent, never tunnel across siblings, and cover the parent's outputs. |
| The output types view | The output types an output arrow carries, and the one-sentence definition generated from the contract. |
| The operators view | The role a mechanism names, and the holdings that bind actors to it. |
| The authority view | Every confirmation and every act a performer makes enters at the door. |
| The needs view | A static gap at the level 1 contract is raised as a need, and an amendment is a person's act. |
| The inputs and requests view | A missing input at run time fails as a request to its owner. |
| The programs view | A program is generated from this contract; a work instruction is one of its controls. |
| The Effect binding of element modules | Encodes the contract as the Element schema and the per-function declarations. |

## 7. Runtime view

Scenario: a holding is suspended while its actor is mid-task. The trigger is a level 3 program reaching a task whose element's mechanism names the Finance controller role. The person Ada and the worker W both hold it. This walks the MechanismBinding-nodoorcheck bug path and the guard that stops it.

```mermaid
sequenceDiagram
  participant R as Run (workflow-run: running)
  participant O as Operators (the controller role: durable)
  participant A as Ada (holding: held)
  participant D as Door
  participant HC as Human capital (a person)
  R->>O: resolve the performer of task 9.2.1.N1
  O-->>R: Ada, holding held
  R->>A: perform the task
  HC->>D: suspend Ada's holding (a signed act)
  D->>O: Ada's holding: held to suspended
  A->>D: write finance/budget-line
  D->>O: is Ada's holding held?
  O-->>D: suspended
  D-->>R: refused: no held holding
  R->>O: resolve again
  O-->>R: W, holding held (a worker may write a draft)
  R->>D: W writes the draft budget line
  D-->>R: admitted as a draft; the run continues
```

| Step | Where it runs | Node and state | Reads and writes |
|---|---|---|---|
| Resolve | The Naive platform's engine | the run, running; the role, durable | reads holdings |
| Suspend | The door, a person's act | Ada's holding, held to suspended | writes the holding |
| Act refused | The door | the run, running; the route of finance/budget-line, unchanged | reads Ada's holding |
| Resolve again | The engine | the run, running | reads holdings |
| Draft admitted | The door | the route of finance/budget-line, held for a person | writes the draft |

Person decisions: Human capital's suspension, and later a person accepts or rejects the draft. Failure path: without the door's check (MechanismBinding-nodoorcheck) Ada's write lands after her holding was suspended, the trace of 4 steps in the model's README. End state: the task is done by a held actor, and every admitted act names a holding that was held when it arrived. A second failure, the MechanismBinding-anyholder bug path: if the door admitted a decide act from any holder, the worker W, which holds the role, could settle the budget in 3 steps; the door admits a decide act only from a person holder, so W's decide is held as a draft for Ada or another person holder.

Second scenario ([record-changed](models/record-changed/README.md)): element b read version 1 of a record and a person writes version 2. b's input states nothing and nothing is recorded (`RecordChangedSilence.cfg`). The ask arrives twice and b runs twice (`RecordChangedTwice.cfg`). b's run replaces a result a person approved (`RecordChangedOverwrite.cfg`). b wrote version 2 itself and is asked to run for it (`RecordChangedSelfStart.cfg`). The phase is left with b's item unanswered (`RecordChangedLostAtGate.cfg`). A key without the id (`RecordChangedKeyTypeOnly.cfg`) or the write (`RecordChangedKeyNoWrite.cfg`) lets one answer settle another. End state: b has one recorded answer and at most one run, and an approved result stands with the new one beside it.

## 8. Models

| Model | What it checks | Result |
|---|---|---|
| [version-pin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla) | A contract change never reaches a run part way (Contract versions) | as its README says |
| [person-wait](../B15-programs/models/person-wait/PersonWait.tla) | A parse waiting for a person has a deadline and a delegate (Waits and endings) | as its README says |
| [mechanism-binding](models/mechanism-binding/README.md) | A performer is an actor with a held holding at the act, and until the business sets limits only a person decides (Mechanism, EE-542) | design holds (60 distinct states); nodoorcheck breaks in 4 steps and anyholder breaks in 3 steps |
| [record-changed](models/record-changed/README.md) | Every reader of a changed record has one answer, one change is one run, an approved result is not replaced | `RecordChanged.cfg` holds (68,160 distinct states); five break, walked in the Runtime view. `RecordChangedKey.cfg` holds (1,364): no change is answered by another's answer; two break |

## 9. Quality

| Quality | Target | Measured by |
|---|---|---|
| Fit | Every level 2 contract fits inside its level 1 contract. | `check-pcf-elements` (built). |
| Completeness | Every slot of every element is declared or verified. | The holes per function, a baseline that only shrinks (built). |
| Authority | No act is admitted from an actor without a held holding of the mechanism's role. | MechanismBinding holds; the door's holding check is not built. |
| Stability | A contract change never reaches a live run. | VersionPin holds; contract versions in the program hash are not built. |

## 10. Standards

- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): this is a metamodel view of the master design.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): design definition stage.
- [IDEF0](ref:idef0): the box and its four arrow kinds.
- [APQC PCF](ref:apqc-pcf): the elements, their numbers and their verbatim wording.
- [ArchiMate](ref:archimate): a business role and a business actor joined by assignment, the mechanism's shape.
- [TLA+](ref:tla-plus) for the model; [arc42](ref:arc42) section 6 for the runtime view.

## 11. Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| EE-336 | Every element is an Element in the metamodel schema. | the element tests |
| EE-337 | Every PCF element is an Element in code, one module per process. | `check-pcf-elements` |
| EE-302 | Each slot is a hole, a proposal, a declared or a verified value. | the element tests |
| EE-338 | Imports are typed by the declared inputs. | not built |
| Torian, 2026-12-21 05:31Z (message cmsg_01TRojivaFzywKqAKrsycdv8CRXHhHFHXcD5wNKhJqZSyK) | A connection requirement's state is derived from the `connection` kind, never stored; the vendor choice is a decision record. | none yet ([Open work](#13-open-work)) |
| EE-483 | Every element is rewritten with our own name, definition and object; only APQC's id stays as data ([the rewritten element](the-rewritten-element.md)). | `check-pcf-elements` (the name and the definition printed from the slots, EL-3 to EL-8 but EL-6, which the types hold) |
| EE-411 | A mechanism names a role; an actor holds it. | bug paths MechanismBinding-nodoorcheck and MechanismBinding-anyholder |
| EE-620 | An input says what its element does when its record changes; the default is the next phase gate. | `check-inputs-on-change` and the record-changed tests |

## 12. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | every ICOM change is a new contract version inside the program's hash, rechecked before install, and live runs drain on the old one ([Contract versions](#contract-versions-r5), model [VersionPin](../B1-levels-0-to-6/models/version-pin/VersionPin.tla)) |
| 2 | answered | a change to a record type an arrow names reruns every contract check that names it, and a confirmed parse is redrafted beside the old one ([Contract versions](#contract-versions-r5) rule 4) |
| 3 | answered | B2 ["Where an element's ICOM comes from"](#where-an-elements-icom-comes-from) (authored at level 1 and level 3; a model drafts the parse, a person confirms); [B1](../B1-levels-0-to-6/README.md) "The rule" (the level 1 contract changes only through a need and an amendment, [B5](../B5-needs-amendments-and-the-membership-test/README.md)). A contract never changes itself. |
| 4 | answered | B2 ["Where an element's ICOM comes from"](#where-an-elements-icom-comes-from), paragraph 2 (an input the level 1 contract does not supply is a static error raised as a need); [B8](../B8-inputs-import-fail-request/README.md) bullet 1. |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 2, last line (a new need is checked against open needs and merged), which is how a repeated static gap enters; [B8](../B8-inputs-import-fail-request/README.md) (a second import of the same missing record joins one request). |
| 7 | answered | B2 paragraph 2 (a model drafts the parse, a person confirms it); ["Operating against management and support"](#operating-against-management-and-support) (an arrow against its default kind is reported); [B1](../B1-levels-0-to-6/README.md) "The rule" (level 2 computed and checked against level 1 statically); [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 4 (membership test, calibrated on APQC). |
| 8 | answered | The contract carries the budget as a control: [B11](../B11-outcomes-and-cost-metering/README.md) section 5 (a budget is an ICOM control checked by code before an attempt); [B1](../B1-levels-0-to-6/README.md) "Generated plans" (the contract covers budget). |
| 9 | answered | B2 ["Types (sketch)"](#types-sketch) (an `outside` endpoint exists only at level 0); [B3](../B3-theorems-t1-to-t8/README.md) T7; leaving is a communicate step ([B1](../B1-levels-0-to-6/README.md) level 6) and a snapshot ([B4](../B4-output-types-and-derivation/README.md) rule 2). |
| 10 | answered | [Waits and endings](#waits-and-endings) rule 2 (first wins, second rebases) |
| 11 | answered | Removing an arrow that children still refine is a static error before anything runs ([B1](../B1-levels-0-to-6/README.md) "The rule"; B2 paragraph 2); live runs under the old contract are row 1's gap, and an amendment half applied cannot install. |
| 12 | answered | B2 paragraph 1 and 2 (the level 1 contract and the parse are confirmed by a person); [B5](../B5-needs-amendments-and-the-membership-test/README.md) part 3 step 7 (a person decides the amendment); [B1](../B1-levels-0-to-6/README.md) level 1 ("One owner: one accountable role"); [B14](../B14-operators/README.md) resolves the role to its person holder. |

## 13. Open work

- Holdings as records the door reads, the performer resolved from them at a task's start, and the door's holding check at the act (Mechanism). Not built; owner F-master.
- Contract versions in the program hash and the recheck on a record-type change (Contract versions). Not built; owner F-master.
- The parsed definition, encoded as a schema. Not built; owner F-master.
- The derived state of a connection requirement (The explicit element). Not built; owner F-master.
- What an input says when its record changes: asking for the answers, the gate and the run ([above](#when-a-record-an-element-read-changes)). Not built; owner F-master.

## Folded out of this view

- The explicit element draft of 2026-12-15 is folded into "The explicit element". Its connection requirement node kind with stored states (unmet, candidates, bound, degraded) is replaced by a derived state, on Torian's yes of 2026-12-21 05:31Z. The Arrow and Box rows of the types sketch are replaced by the encoded slot table.

- Torian's yes 2026-12-15 13:45Z (pstack review choice 1): "levels 1 and 2 are computed" now reads level 1 authored, level 2 computed and checked; "a gap at the parent" is now a gap at the level 1 contract.
- Section 17 section 3 said the ICOM is read off the parsed APQC definition. Under section 22 section 5 and Torian's 01:46Z ruling (definitions are authored, not inferred) the parse is a drafting aid that a person confirms; the ICOM is authored, first at level 3 (section 24). Wording kept, framing changed (confirmed by Torian 04:18Z).
- Section 1's types sketch (Box, Arrow, ParsedDefinition) moves here from B4: it defines the contract, not the output types.
- "on Effect's Graph" is dropped from the edge line so this view stays independent of the Effect platform; the Graph binding lives in [D1](../D1-the-levels-in-effect/README.md).
- Section 1's sketch still types `confirmedBy` on the parse; it is a sketch, not encoded (Encoded as schema: no).

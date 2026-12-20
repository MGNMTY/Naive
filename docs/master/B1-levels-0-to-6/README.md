# B1 Levels 0 to 6

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Metamodel |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | inspection (Torian verified 02:48Z) |
| Evidence | `packages/naive/src/functions/metamodel/element-test.ts`, `packages/naive/src/checks/check-pcf-elements-test.ts`, models/version-pin |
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

## Versions: everything versioned is pinned (R5)

[B15 8.1](../B15-programs/README.md#81-a-run-is-pinned-to-the-program-version-it-started-on) pins a run to the program version it started on. The same rule covers every definition that something live depends on.

| Definition | Its version | What depends on it while live | A breaking change is carried by |
|---|---|---|---|
| A program (level 3 and below) | hash of its element modules and prompts (B15 8.1) | runs | drain: the old version stays loaded while a run is pinned to it |
| The level 1 contract and every ICOM arrow ([B2](../B2-the-element-contract-icom/README.md)) | part of the program's hash: it covers the ancestor contracts the program was checked against | runs, open requests | drain for runs; a request whose input was removed closes ([B8](../B8-inputs-import-fail-request/README.md)) |
| A record-type schema ([D2](../D2-element-and-record-type-modules-in-effect/README.md)) | the schema version in the record-type module | stored records, and runs pinned to an older program that write the type | migrate: one act that appends the migrated records as new lines, and the door migrates each write from a pinned run before storing it |
| Derived-module code ([B4](../B4-output-types-and-derivation/README.md)) | the module's code hash | cached derived values | key: the cache key holds the code hash, so a change recomputes |
| A timeline event type (EE-391) | the event version on each line | every line already written, and every checkpoint that covers it | upcast: old lines are read through upcasters and never rewritten |
| Persisted Effect message schemas ([D4](../D4-durability-cluster-and-workers/README.md)) | the released schema | messages waiting in storage across a deploy | append only: new fields optional, none removed or retyped |
| The Effect pin ([D5](../D5-other-effect-modules/README.md)) | the vendored `effect` version | journals, messages and queue items the old version wrote | replay: a pin bump passes a replay of live journals before rollout |
| A session or an installed plugin | the Naive platform version it was opened against | the session or the installed copy | drain ([D6](../D6-our-harness/README.md), [D7](../D7-what-ships-per-harness/README.md) carry their own rows) |

1. Every versioned definition records its version where its live dependents can name it.
2. A build check classifies each change against the version on main as compatible or breaking, at the live dependents' positions (as B15 8.1 rule 4 does for programs).
3. A breaking change is carried one of three ways, chosen by how long its dependents live. Dependents that end (runs, messages, sessions) drain on the old version. Dependents that live for ever (stored records) are migrated. Dependents that are caches are keyed by the version.
4. A migration is a pure function shipped in the same pull request, and the build check refuses a breaking schema change without one. It runs in each business as one act through the door. The door also applies it to every write from a run pinned to an older version, before storing it.
5. An old version is unloaded only when no live dependent names it (the retire guard of B15 8.1 rule 3).
6. Moving a pinned run onto a new version stays a person's act (B15 8.1 rule 4).

An owner change under T8 is the same kind of act ([B7 section 5](../B7-ownership-and-master-records/README.md#5-an-owner-change-is-a-migration-act-r4)).

### Model check

[`VersionPin.tla`](models/version-pin/VersionPin.tla): one definition goes from v1 to v2, and v2 breaks v1. A run may be pinned to v1 and store the record, and a reader may read a cached derived value. Checked with pstack's statechart script on TLC 1.8.0. Rules: `RecordReadable` (every stored record decodes under the current definition), `RunVersionLoaded` and `DerivedFresh`.

| Config | Result |
|---|---|
| [vp-design](models/version-pin/vp-design.cfg) | holds, 58 distinct states |
| [vp-nomigration](models/version-pin/vp-nomigration.cfg) (no migration over stored records) | `RecordReadable` breaks in 3 steps: a run starts on v1, stores the record, v2 is published and the record is left in v1's shape |
| [vp-noupcast](models/version-pin/vp-noupcast.cfg) (the migration runs once at publish, and the door does not migrate later writes) | `RecordReadable` breaks in 3 steps: a run starts on v1, v2 is published with its migration, then the pinned run stores the record in v1's shape |
| [vp-noguard](models/version-pin/vp-noguard.cfg) (v1 unloaded while pinned) | `RunVersionLoaded` breaks in 3 steps: a run starts on v1, v2 is published, v1 is unloaded under the run |
| [vp-nocachekey](models/version-pin/vp-nocachekey.cfg) (the cache key has no code version) | `DerivedFresh` breaks in 3 steps: a derived value is computed under v1, v2 is published, a reader gets the v1 value |

The vp-noupcast path is why rule 4 has two halves: a migration at publish alone misses the writes that pinned runs make afterwards.

```mermaid
stateDiagram-v2
  s0: v1 live
  s1: v2 live, v1 loaded
  s2: v1 live, run on v1
  s3: v2 live, v1 unloaded
  s4: v2 live, v1 loaded, run on v1
  s5: v2 live, v1 loaded, run on v2
  s6: v2 live, v1 unloaded, run on v2
  [*] --> s0
  s0 --> s1: a pull request publishes v2
  s0 --> s2: a run starts
  s1 --> s3: v1 is unloaded
  s1 --> s5: a run starts
  s2 --> s0: the run ends
  s2 --> s4: a pull request publishes v2
  s3 --> s6: a run starts
  s4 --> s1: the run ends
  s5 --> s1: the run ends
  s5 --> s6: v1 is unloaded
  s6 --> s3: the run ends
```

### Runtime view: the budget's schema changes while a run waits on the founder

Trigger: Finance's 9.2.1 run, pinned to program v1, waits for the founder to confirm a draft budget. A Naive pull request splits the budget's `limit` into `amount` and `currency` (record-type schema v2) and ships the migration. The failure path is TLC's vp-noupcast bug path.

```mermaid
sequenceDiagram
  box Naive (pull request)
    participant C as build check
  end
  box Hosted (Naive platform)
    participant R as workflow-run 9.2.1 (pinned v1)
    participant D as door (router and gate)
    participant M as finance master record
    participant T as timeline
  end
  box Outside
    participant F as founder
  end
  Note over R: run: waiting on the founder (DurableDeferred)
  C->>C: budget schema v1 to v2 is breaking; migration shipped, so allowed
  C->>D: release installs: v2 loaded, v1 kept (a run is pinned)
  D->>M: migration act: stored budget rewritten to v2's shape
  D->>T: one entry: budget schema v1 to v2
  F->>D: confirm the draft (signed act)
  D->>R: resume, replay under v1
  R->>D: store finance/budget in v1's shape
  D->>D: migrate the write to v2, then gate
  D->>M: write budget, v2 shape, basedOn kept
  Note over M: section budget: current, v2
  R-->>D: run done; no run pinned to v1
  D->>D: unload v1 (retire guard passes)
  alt the door stores the pinned run's write as is (vp-noupcast)
    D->>M: budget written in v1's shape
    Note over M: v2 readers fail to decode the budget
  end
```

End state: the founder's confirmation lands on the program it was asked under, the stored budget is in v2's shape, and v1 unloads after its last pinned run.

Built or not: programs record a version (`versionOf` in [`run.ts`](../../../packages/naive/src/engine/program/run.ts)), and a run is pinned to it: `pinCheck` refuses to replay a run whose program changed since it was opened (`VersionMismatch`), and the run stays waiting on its pinned version. Schema versions, migrations, the door's write migration, the breaking-change check and the derived cache key are not built.

### Upcasters: a version move never rewrites a line (EE-391)

A migration never rewrites a timeline line, because each line is hashed into the line before it ([`chainLine`](../../../packages/naive/src/core/run-chain.ts)), so a rewrite breaks every later hash and any checkpoint already taken.
Each event type is versioned, and each line keeps the version it was written at.
The Naive platform reads an old version through upcasters: pure functions, each from version v to v + 1, shipped in the pull request that changes the event type.
A person's move of a box's pin is refused while any version in the box has no upcaster chain to the new version.
When a chain grows long, a snapshot (a signed checkpoint with a state image) lets old upcasters retire for the boxes past it.
For stored records, rule 4's migration act appends the migrated records as new lines; it never edits the lines already written.
Event versions per event type, upcasters, the chain check on a pin move and snapshots are not built.

The model is [box-upcasters](models/box-upcasters/README.md).

#### Runtime view: a box moves to a release that changes an event type

1. A Naive release changes the event type of the budget record from version 3 to version 4 and ships the upcaster from 3 to 4 (node: none in the box; the release is Naive platform code).
2. The founder asks to move the box's pin to the release (node: the box, state active).
3. The door lists every event version in the box's timeline and checks that each has an upcaster chain to the new release's versions.
4. Every chain is present, so the door admits the pin move as an act; no line is touched.
5. A read of an old budget line runs it through the upcaster from 3 to 4 and returns the version 4 shape; the line's bytes and hash stay as written.

```mermaid
sequenceDiagram
  participant F as Founder (outside)
  participant D as Door (Naive platform)
  participant T as Box timeline
  participant R as Reader (Naive platform)
  F->>D: signed act: move the pin to the new release
  D->>T: list every event version in the box
  alt a version has no upcaster chain
    D-->>F: refused, the version and the missing upcaster named
  else every version is chained
    D->>T: admit the pin move; no line rewritten
  end
  R->>T: read an old line
  T->>R: version 3 bytes, upcast to version 4 on read
```

Authority: only a person moves a box's pin.
With every guard in place, [Upcast-design.cfg](models/box-upcasters/Upcast-design.cfg) holds.
Failure paths: [Upcast-nocheck.cfg](models/box-upcasters/Upcast-nocheck.cfg) moves the pin without the chain check and an old line cannot be read; [Upcast-rewrite.cfg](models/box-upcasters/Upcast-rewrite.cfg) rewrites old lines on the move and a published checkpoint stops verifying.
End state: the box is on the new release, every line reads in the new shape, and every checkpoint still verifies.

## Element slots: who fills a contract

Each element is a declaration with slots: the two verb parts, outputs, output types, inputs, controls, mechanism, trigger, conditions, purpose and arrows. Each slot is its own node, `element-slot`, with four states:

- **Hole.** Nothing says what the slot holds.
- **Proposed.** The judge recorded a value with its source: a model's answer or the evidence. Nothing has verified it.
- **Declared.** A person wrote the value by pull request and answers for it.
- **Verified.** A structural proof holds over the declared value (record type, producer, covered, part of), or a person confirmed it.

Code decides who may move a slot. The judge proposes, and an agent's own proposal is held for a person. Only a person declares, confirms or clears. Only the evidence reader proves, or says that a proof stopped holding. A proposal never lands over a declared or verified value. A proof never verifies a level 1 slot, because the level 1 contract is authored and a person confirms it. A proof that stops holding takes back its own verification, never a person's confirmation.

The element node, `element`, holds no state of its own. It reads its slots, and the weakest slot wins: any hole makes a hole, then any proposal makes it proposed, then any declared slot makes it declared. With every slot verified, the element is verified.

```mermaid
stateDiagram-v2
  s0: Hole
  s1: Declared
  s2: Proposed
  s3: Verified by a person
  s4: Verified by a proof
  [*] --> s0
  s0 --> s1: a person declares (pull request)
  s0 --> s2: the judge proposes, with a source
  s1 --> s0: a person opens the slot again
  s1 --> s3: a person confirms
  s1 --> s4: a structural proof holds
  s2 --> s0: a person opens the slot again
  s2 --> s1: a person declares (pull request)
  s3 --> s0: a person opens the slot again
  s3 --> s1: a person declares (pull request)
  s4 --> s0: a person opens the slot again
  s4 --> s1: a person declares (pull request) or the proof stops holding
```

The build contracts are [element](kinds/element.json) and [element-slot](kinds/element-slot.json).

### Model check: element slots

[`ElementSlot.tla`](models/element-slot/ElementSlot.tla) runs two slots of one element through every event. Rules: `DeclaredByPerson` (a declared or verified value was declared by a person), `ContractByPerson` (at level 1, a verified slot was confirmed by a person), `ElementVerifiedOnlyWhenAll` and `ElementHoleWhenAnyAbsent`. Checked on TLC 1.8.0 on 2026-12-16.

| Config | Result |
|---|---|
| [design.cfg](models/element-slot/design.cfg) (level 3, every guard on) | holds, 25 distinct states |
| [level1.cfg](models/element-slot/level1.cfg) (level 1, every guard on) | holds, 16 distinct states |
| [chart.cfg](models/element-slot/chart.cfg) (one slot, for the chart above) | holds |
| [agentlands.cfg](models/element-slot/agentlands.cfg) (an agent's declare is not held) | `DeclaredByPerson` breaks in 2 steps: an agent declares a value |
| [proveproposal.cfg](models/element-slot/proveproposal.cfg) (a proof may verify a proposal) | `DeclaredByPerson` breaks in 3 steps: the judge proposes, a proof verifies the proposal, and no person declared it |
| [noguard.cfg](models/element-slot/noguard.cfg) (no level guard on proofs) | `ContractByPerson` breaks in 3 steps: a person declares a level 1 slot, and a proof verifies it |

### Runtime view: a level 3 slot goes from hole to verified

Trigger: the element generator reads the evidence for process 9.2.1 and finds a producer for its `outputs` slot. Each slot change lands in the element's declaration by pull request.

```mermaid
sequenceDiagram
  box Naive (pull request)
    participant G as element generator
    participant J as judge
    participant A as agent
    participant P as person (author)
    participant C as element checks
  end
  box Graph
    participant S as element-slot 9.2.1/outputs
    participant E as element 9.2.1
  end
  G->>J: evidence for 9.2.1 outputs, with its source
  J->>S: propose (source evidence, p 0.8)
  Note over S: Hole to Proposed
  Note over E: proposed (no hole left, a proposal remains)
  A->>S: declare
  Note over S: held for a person, stays Proposed
  P->>S: declare (pull request merged)
  Note over S: Declared
  C->>S: prove (method producer, level 3)
  Note over S: Verified by a proof
  Note over E: verified when every other slot is verified
  alt a proof may verify a proposal (proveproposal.cfg)
    C->>S: prove while Proposed
    Note over S: verified with no person's choice behind it
  end
  alt an agent's declare is not held (agentlands.cfg)
    A->>S: declare lands
    Note over S: Declared by an agent
  end
  alt no level guard (noguard.cfg)
    C->>S: prove a level 1 slot
    Note over S: the level 1 contract verified without a person
  end
```

End state: `element-slot/9.2.1/outputs` is verified by a proof, declared by a person. The element 9.2.1 is verified only once every slot is.

Failure paths. The three bug configs are the three `alt` blocks, and the design refuses each. The proveproposal.cfg path is refused because a proof has no move from Proposed. The agentlands.cfg path is refused because an agent's declare is held for a person. The noguard.cfg path is refused because a proof at level 1 fails the level guard, so a person must confirm.

Built or not: the slot and element node kinds and their tables are built, and a slot's state is read back from its tag in the declaration. Not built (owner F-master): the judge as the one sender of a proposal, because the code still lets anyone propose, and slot events on the timeline, because the declaration is the source.

## Waits and endings

Rules R1 and R3 of the gap triage of 2026-12-15.

1. A level 1 contract or the level 0 end waiting for a person's confirmation is a person wait ([B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla)). Until it is answered the contract is a held draft at the gate, and processes build against the last confirmed version only.
2. Switching a function off, or an amendment that removes an element, is a retire ([B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla)). It is refused while a live run is pinned under the element or a request addressed to it is open. A person ends or migrates those first, and open requests go back to their asker as a need ([B5](../B5-needs-amendments-and-the-membership-test/README.md)). The element's stored records stay readable, frozen under their last owner. Ending one run part way is [B15 8.4](../B15-programs/README.md#84-the-other-rules) rule 8.

## Gap table

The 12 questions are in [the master design gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | the program's version covers its ancestor contracts, and every versioned definition drains, migrates or is keyed ([Versions](#versions-everything-versioned-is-pinned-r5), model [VersionPin](models/version-pin/VersionPin.tla)) |
| 2 | answered | B1 ["The rule"](#the-rule), paragraph 2 (level 2 is recomputed from its processes and checked against level 1 before anything runs); for run outputs, [B15](../B15-programs/README.md) 8.2 and model [Staleness](../B15-programs/models/staleness/Staleness.tla). |
| 3 | answered | B1 level 3 tests ("Repeatable: a trigger and an end state"); [B15](../B15-programs/README.md) 8.3 (three typed triggers, the trigger-cycle check) and model [TriggerCycle](../B15-programs/models/trigger-cycle/TriggerCycle.tla); activities open by their entry guard ([B15](../B15-programs/README.md) section 5). |
| 4 | answered | B1 ["The rule"](#the-rule) (an input the level 1 contract lacks is a static error); at run time [B8](../B8-inputs-import-fail-request/README.md) (`RecordMissing`, one request) and [B15](../B15-programs/README.md) 8.4 rule 4 (required or optional inputs). |
| 5 | answered | [Waits and endings](#waits-and-endings) rule 1, [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step), model [PersonWait](../B15-programs/models/person-wait/PersonWait.tla) |
| 6 | answered | B1 level 6 tests ("Idempotent on retry (evidence first)"); [B15](../B15-programs/README.md) 8.4 smaller rules (idempotency key is process plus subject). |
| 7 | answered | B1 level 5 ("Checkable done: a done condition code can check"), level 6 allowed pairs, and "Generated plans" (code checks a model's plan against the parent's contract); [B15](../B15-programs/README.md) section 5 (exit check, unmet goes back) and 8.4 rule 6 (fixtures and evaluation sets). |
| 8 | answered | B1 level 3 ("Measured: quality, rate and cost") and "Generated plans" (the contract covers budget); [B15](../B15-programs/README.md) 8.4 rule 7 and [B11](../B11-outcomes-and-cost-metering/README.md) section 5. |
| 9 | answered | B1 level 6 table, row "communicate" (code sends only what a person approved or a standing approval covers); [B15](../B15-programs/README.md) 8.4 smaller rules (send holds until a person approves); [B4](../B4-output-types-and-derivation/README.md) rule 2 (what leaves is snapshotted). |
| 10 | answered | [B15](../B15-programs/README.md) 8.4 smaller rules (one run per process and subject); [B10](../B10-wiring-hand-off-and-resource-lifetime/README.md) rule 1 (concurrent layers come from the wiring); [B7](../B7-ownership-and-master-records/README.md) section 3 (per-section base check when two writers meet). |
| 11 | answered | [Waits and endings](#waits-and-endings) rule 2, [B15 8.7](../B15-programs/README.md#87-one-retire-act-for-everything-that-ends), model [Retire](../B15-programs/models/retire/Retire.tla) |
| 12 | answered | B1 level 1 and level 2 tests (one accountable owner role), level 5 (one performer role), level 6 (decide is person only); [B15](../B15-programs/README.md) section 1 rule 4 (performer by rule); the operator layer resolves the role to a person holder at decide time ([B14](../B14-operators/README.md)). |

## Folded out of this view
- Torian's card 2026-12-17 09:17Z (EE-391): versioned events and upcasters, never rewrite lines; added the event-type row and the upcasters section, and the record-schema row now appends migrated records as new lines.
- Torian's yes 2026-12-15 13:45Z (pstack review choice 1): the level 1 contract is authored and confirmed by a person; level 2 is computed and checked against it. "Computed from children" for level 1 is gone.
- pstack review 2026-12-15: the research suggestions block was cut to one line (it was confidential and this repository is public; kept in private project files); the decide row says person only (a rule-settled answer is a compute); level 0 names both IDEF0 diagrams, A-0 and A0; the stale evidence note and the `check-pcf` name were dropped.
- Section 17's level table is replaced by the table above. Its line "level 0 owns the router, decision queue and timeline" is dropped: under the 12-14 box versus platform decision the router and the decision queue are the Naive platform; the venture holds only their records and its timeline (confirmed by Torian 04:18Z).
- "The process is an Effect program" moves to [D1](../D1-the-levels-in-effect/README.md), so this view stays independent of the Effect platform.
- Owner placement (lowest common ancestor, never below level 2) lives in [B7](../B7-ownership-and-master-records/README.md); documents as rendered views live in [B9](../B9-documents-and-snapshots/README.md).
- Section 1's level table is merged into the table above (its source and leaf-rule columns).

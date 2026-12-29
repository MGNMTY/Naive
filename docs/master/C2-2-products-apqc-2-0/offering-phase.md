# An offering's phase

Part of [Products](README.md). One offering is a `product` record, with two lifecycles: its `status` ([the `product` kind](README.md#build-contracts)) and its `phase`, which this page describes ([the `product-phase` contract](kinds/product-phase.json)).

Each offering keeps a phase of its own, in the field `phase`, beside its `status` and beside the phase of the business (EE-624). A business in Scale may start an offering in Discovery, and an offering written with no phase is in Discovery. A person moves it one phase at a time, forward or back, and may write one already on sale straight into the phase it is in. An agent's draft starts in Discovery without waiting (EE-660). An agent's attempt to move the phase waits as a draft. The phase holds nothing else the offering says: the `status` does that. So its block in the schema says `own_field_only`.

```mermaid
stateDiagram-v2
  state "Phase of an offering" as Phase {
    state "discovery" as phase_discovery
    state "validation" as phase_validation
    state "beachhead" as phase_beachhead
    state "scale" as phase_scale
    state "platform" as phase_platform
    [*] --> phase_discovery: create, anyone
    phase_discovery --> phase_validation: advance
    phase_validation --> phase_beachhead: advance
    phase_beachhead --> phase_scale: advance
    phase_scale --> phase_platform: advance
    phase_validation --> phase_discovery: recycle
    phase_beachhead --> phase_validation: recycle
    phase_scale --> phase_beachhead: recycle
    phase_platform --> phase_scale: recycle
  }
```

[`Write.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Write.tla) holds the rules for two writers at once and for a writer that dies halfway, [`ProductPhase.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/ProductPhase.tla) who may move a phase, and [`offering-phase-door-test.ts`](../../../packages/naive/src/interfaces/tests/offering-phase-door-test.ts) runs them.

Not built (owner F-master): anything that reads an offering's phase. The rules, the due list and the documents still read the phase of the business alone.

## Runtime view: two people move one offering, and a process dies

Trigger: the founder moves offering `P` on to Beachhead while a co-founder sends it back to Discovery. Where: the business's own folder, through the router.

```mermaid
sequenceDiagram
  participant A as Founder
  participant B as Co-founder
  participant D as The door
  participant T as Timeline
  A->>D: P goes on to Beachhead
  Note over D: product-phase:P: validation, and the move is judged from it
  B->>D: P goes back to Discovery
  D->>T: discovery, by the co-founder
  Note over D: product-phase:P: validation to discovery
  D-->>A: refused: the record changed while this was being checked
  Note over D: product-phase:P: stays discovery
```

1. The founder moves P on. Node `product-phase:P`: validation. The door judges the move from the bytes it read.
2. Before that write lands, the co-founder sends P back, because the interviews did not hold up. Node `product-phase:P`: validation to discovery (`recycle`, person), with its line on the timeline.
3. The founder's write takes the record's lock and compares. The record moved, so nothing is written and the founder is told to read it again. Node `product-phase:P`: stays discovery.
4. Failure: without that compare, P would stand in Beachhead, straight from Discovery, and Validation would have been skipped (ProductPhase-norecheck.cfg). The router did this until the build `record-move-compared`.
5. Failure: an agent makes a person's move itself (ProductPhase-anyone.cfg). The door holds its write as a draft, and the node does not move.
6. Failure: the process dies between the record and its timeline line. The record stands at the new state with no line for it, and the next move goes on from there. Were the line written first (ProductPhase-logfirst.cfg), the timeline would say a move happened that the record does not hold. Not built (owner F-master): finding the missing line and writing it.
7. End: P is in Discovery once, and the founder knows.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | a changed phase list raises the version of the record's schema and ships a migration ([D2](../D2-element-and-record-type-modules-in-effect/README.md)) |
| 2 | answered | a phase rests on no other record, and the phase of the business does not move it ([EE-624](../../decisions/EE-624.json)) |
| 3 | answered | whoever writes the offering starts it in Discovery, and it starts nothing ([the contract](kinds/product-phase.json)) |
| 4 | answered | an offering written with no phase is in Discovery ([the contract](kinds/product-phase.json)) |
| 5 | not applicable | a phase has no deadline, so an offering may stay in one as long as a person wants |
| 6 | answered | the door admits an act id once ([the contract](kinds/product-phase.json)) |
| 7 | answered | a phase moved by mistake is moved back, one phase at a time ([ProductPhase](../D2-element-and-record-type-modules-in-effect/models/record-types/ProductPhase.tla)) |
| 8 | not applicable | moving a phase calls no model and costs nothing |
| 9 | not applicable | the record stays in the box, and nothing sends it out |
| 10 | answered | of two moves of one offering, the later one is refused ([two people](#runtime-view-two-people-move-one-offering-and-a-process-dies)) |
| 11 | answered | a phase has no end; the `status` says that an offering is retired ([the `product` contract](kinds/product.json)) |
| 12 | answered | anyone starts an offering in Discovery, only a person moves it, and an agent's move is held ([ProductPhase](../D2-element-and-record-type-modules-in-effect/models/record-types/ProductPhase.tla), PersonMovesPhase) |

# C2.1 Strategy: gap answers for the two register kinds

Up: [C2.1 Strategy (APQC 1.0)](README.md)

Gap table: covered by [the view's table](README.md#gap-table)

The rows of the two kinds' gap tables in [the view](README.md#gap-table), by number. Row 5 of each is open and stands there.

## Topic

The `material-topic` kind.

- Row 1: A breaking change to its schema raises the version and ships a migration, and a run pinned to the old version has its write migrated at the door ([D2](../D2-element-and-record-type-modules-in-effect/README.md)).
- Row 2: It keeps no copy of what it was judged from, so a changed source does not change it; a person writes the next version, and each version keeps the period it held ([B7](../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held)).
- Row 3: Activity 1.2.2.8 drafts it or a person writes it; it starts nothing, itself included ([Build contracts](README.md#build-contracts)).
- Row 4: A required field that is missing fails the schema and nothing is written ([the contract](kinds/material-topic.json), write material-topic); a missing record its activity reads raises a request ([B8](../B8-inputs-import-fail-request/README.md)).
- Row 6: The door admits an act id once ([the contract](kinds/material-topic.json), write material-topic).
- Row 7: A person reads it before it is in force; a wrong one is corrected in a later version, and the earlier version keeps its period ([B7](../B7-ownership-and-master-records/README.md#48-a-master-record-keeps-the-period-each-version-held)).
- Row 8: A draft is made inside a run, under the run's budget ([B15](../B15-programs/README.md#84-the-other-rules)).
- Row 10: Two acts on one record are ordered by the timeline, and the second is refused; two edits of one draft are a version conflict ([the contract](kinds/material-topic.json), time).
- Row 11: Retired is absorbing, and the retired record stays readable ([the contract](kinds/material-topic.json), invariants).
- Row 12: Code or a person proposes it, only a person puts it in force or retires it from force, and an agent's own act is held ([the contract](kinds/material-topic.json), invariants).

## Model

The `prioritization-model` kind.

- Row 1: A breaking change to its schema raises the version and ships a migration, and a run pinned to the old version has its write migrated at the door ([D2](../D2-element-and-record-type-modules-in-effect/README.md)).
- Row 2: It holds its own criteria and weights and declares no reference to another record, so no change elsewhere changes it ([the agreed specification](../../../packages/naive/src/functions/strategy/record-types-needed.md)).
- Row 3: Activity 1.3.3.1 drafts it or a person writes it; it starts nothing, itself included ([Build contracts](README.md#build-contracts)).
- Row 4: A required field that is missing fails the schema and nothing is written ([the contract](kinds/prioritization-model.json), write prioritization-model); a missing record its activity reads raises a request ([B8](../B8-inputs-import-fail-request/README.md)).
- Row 6: The door admits an act id once ([the contract](kinds/prioritization-model.json), write prioritization-model).
- Row 7: A person reads the criteria and weights before it is in force; a wrong one is retired and another is proposed ([the contract](kinds/prioritization-model.json), invariants).
- Row 8: A draft is made inside a run, under the run's budget ([B15](../B15-programs/README.md#84-the-other-rules)).
- Row 10: Two acts on one record are ordered by the timeline, and the second is refused; two edits of one draft are a version conflict ([the contract](kinds/prioritization-model.json), time).
- Row 11: Retired is absorbing, and the retired record stays readable ([the contract](kinds/prioritization-model.json), invariants).
- Row 12: Code or a person proposes it, only a person puts it in force or retires it from force, and an agent's own act is held ([the contract](kinds/prioritization-model.json), invariants).

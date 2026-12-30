# The document component's statechart

Up: [Documents and snapshots](../../README.md)

## What this is

One document component: a named passage that binds record fields, produced by one activity and referenced by any number of documents. Three models check it. `Component.tla` is its life, for the two kinds of component the constant `Derived` picks: one made from the records that somebody approves, and one the code computes from what it reads and nobody approves. `ComponentWho.tla` is who may do each step and for which version of the records, the rules of EE-622. `PassageLimit.tla` is when Naive may approve by itself, the rules of EE-643. A config checks the model its name starts with.

A component holds no fact of its own. The fact is written once as a record, and every component that shows it binds to it, which is why `fact` in the model is the record's own state and not the component's: `none` before anybody writes it, `set` once written, `moved` once written again under a component that was already built on it.

![the chart](./chart.mmd)

## What it checks

| Invariant | What it says |
|---|---|
| `HeldWasApproved` | Nothing is held that nobody approved. |
| `NaiveOnlyWithinItsLimit` | Naive approves only where the business let it, and what is held says which of the two approved. |
| `NothingHeldOnAMovedFact` | Nothing stands on a value that has moved under it. |
| `HeldOnSomething` | Nothing is held that no record stands behind. |
| `DerivedIsNotApproved` | A computed component is never approved by a person or by Naive: it is the code's. |

`ComponentWho.tla` adds:

| Rule | What it says |
|---|---|
| `OnlyCodeMakesIt` | Nobody types a passage or a figure. |
| `TheNameIsTrue` | Who the passage says approved it is who did. |
| `NaiveHadALimit` | A limit covered the passage when Naive approved it. |
| `TheLawKeepsAPerson` | A passage the law leaves to a person was approved by one. |
| `ApprovedWhatWasRead` | A person's yes is for the version they read. |
| `AFilledPassageWasApproved` | A filled passage does not stand as if it were arithmetic. |
| `TakenBackStaysWithAPerson` | Naive does not give again a yes a person took back. |
| `MadeFromARecord` | A passage that waits or is held was made from a record. |
| `AMoveIsNoticed` | A passage held on a value that moved does not stay so, whatever dies. |

`PassageLimit.tla` adds:

| Rule | What it says |
|---|---|
| `OnlyWhileItIsOn` | Naive approved only while the business left the limit on. |
| `EveryRecordWasApproved` | Somebody who signs for the business approved each record at the version the passage shows. |
| `AsTheRecordsStand` | No record had moved when Naive approved. |
| `NoWordsOfItsOwn` | Naive approved no passage that says something its records do not. |
| `TurningOffKeepsAYes` | Turning the limit off takes no yes back. |

## Running it

```
node packages/daedalus/scripts/tla.ts docs/master/B9-documents-and-snapshots/models/component Component.cfg
```

| Config | Says |
|---|---|
| `Component.cfg` | holds: a filled component, where the business lets Naive approve. |
| `ComponentDerived.cfg` | holds: a computed component, where it does not. |
| `ComponentLoose.cfg` | breaks `NaiveOnlyWithinItsLimit`: Naive approves whatever the business said. |
| `ComponentNoStale.cfg` | breaks `NothingHeldOnAMovedFact`: a record moves and what was built on it still stands. |
| `ComponentFromNothing.cfg` | breaks `HeldOnSomething`: a component is filled with nothing behind it. |
| `ComponentPinned.cfg` | holds: a computed component whose figures were stored, with `PinnedSaysWhoComputedIt`. |
| `ComponentPinnedGoesStale.cfg` | breaks `NothingHeldOnAMovedFact`: a computed component with no staleness, which a later write leaves standing on a moved record. |
| `ComponentWho.cfg` | holds: a filled passage, a limit set and withdrawn at any moment, a projector that dies at any moment. |
| `ComponentWhoLaw.cfg` | holds: the same for a passage the law leaves to a person. |
| `ComponentWhoComputed.cfg` | holds: a computed passage. |
| `ComponentWhoPinned.cfg` | holds: a computed passage whose figures are stored. |
| `ComponentWhoOpenFill.cfg` | breaks `OnlyCodeMakesIt`: an agent fills the passage. |
| `ComponentWhoOpenCompute.cfg` | breaks `OnlyCodeMakesIt`: an agent computes the figure. |
| `ComponentWhoNameInMessage.cfg` | breaks `TheNameIsTrue`: an agent approves in a person's name. |
| `ComponentWhoLimitInMessage.cfg` | breaks `TheNameIsTrue`: an agent says that it is within the limit. |
| `ComponentWhoComputeAnything.cfg` | breaks `TheNameIsTrue`: a filled passage is held by being computed. |
| `ComponentWhoAnyVersion.cfg` | breaks `ApprovedWhatWasRead`: an old yes approves a newer version. |
| `ComponentWhoLimitOverLaw.cfg` | breaks `TheLawKeepsAPerson`: a limit covers what the law leaves to a person. |
| `ComponentWhoApprovesAgain.cfg` | breaks `TakenBackStaysWithAPerson`: Naive approves again what a person took back. |
| `ComponentWhoToldNotCompared.cfg` | breaks `AMoveIsNoticed`: the projector waits to be told of a write and dies before it acts. |
| `PassageLimit.cfg` | holds: two records, each written twice by anybody, and a limit turned off and on at any moment. |
| `PassageLimitOwnWords.cfg` | holds: the same for a passage with words of its own. |
| `PassageLimitSaysMore.cfg` | breaks `NoWordsOfItsOwn`: Naive approves words no record holds. |
| `PassageLimitAnybodysYes.cfg` | breaks `EveryRecordWasApproved`: a yes counts from a person who does not sign for the business. |
| `PassageLimitAnOlderYes.cfg` | breaks `EveryRecordWasApproved`: a yes to an older version counts for this one. |
| `PassageLimitOneRecordIsEnough.cfg` | breaks `EveryRecordWasApproved`: one approved record carries the rest. |
| `PassageLimitAMovedRecord.cfg` | breaks `AsTheRecordsStand`: Naive approves a passage whose record has moved. |
| `PassageLimitCannotBeTurnedOff.cfg` | breaks `OnlyWhileItIsOn`: the business's word is not read. |
| `PassageLimitLimitReadBefore.cfg` | breaks `OnlyWhileItIsOn`: the limit is read, turned off, and the approval goes through. |

## The code that follows it

Each action of the models is one row of the kind's table.

| Action | The row |
|---|---|
| `Fill`, `ProjectorFills` | [an empty or stale component is filled and waits, behind `has-a-record` and `is-filled`](../../../../../packages/naive/src/engine/kinds/component.ts#L125-L125) |
| `PersonApproves` | [a waiting component is approved and held, behind `the-version-read`](../../../../../packages/naive/src/engine/kinds/component.ts#L126-L126) |
| `NaiveApproves` | [a waiting component is approved within a limit and held, behind `within-its-limit`, `not-left-to-a-person` and `not-taken-back`](../../../../../packages/naive/src/engine/kinds/component.ts#L127-L127) |
| `PersonTakesBack` | [a held component waits again, behind `is-filled`](../../../../../packages/naive/src/engine/kinds/component.ts#L128-L128) |
| `Derive`, `ProjectorComputes` | [a derived or stale component is computed and held, behind `has-a-record` and `is-computed`](../../../../../packages/naive/src/engine/kinds/component.ts#L129-L129) |
| `FactMoves`, `GoesStale` | [a waiting component goes stale when a bound record is written again](../../../../../packages/naive/src/engine/kinds/component.ts#L130-L130) and [a held one does unless its figures are stored](../../../../../packages/naive/src/engine/kinds/component.ts#L131-L131) |

Who may fire each is the event's own row: [the projector fills](../../../../../packages/naive/src/engine/kinds/component.ts#L117-L117), [a person approves, and an agent's yes is held as a draft](../../../../../packages/naive/src/engine/kinds/component.ts#L118-L118), [Naive's door approves within a limit](../../../../../packages/naive/src/engine/kinds/component.ts#L119-L119), [a person takes a yes back](../../../../../packages/naive/src/engine/kinds/component.ts#L120-L120) and [the projector computes](../../../../../packages/naive/src/engine/kinds/component.ts#L121-L121).

[`component-who-test.ts`](../../../../../packages/naive/src/engine/kinds/component-who-test.ts) replays the bug paths of `ComponentWho.tla` on that table, all but `ComponentWhoToldNotCompared.cfg`.

`PassageLimit.tla`'s `NaiveApproves` is `approveAlone` in [`passage-limit.ts`](../../../../../packages/naive/src/engine/passage-limit.ts), its `Repeats` is `repeatsOnly`, and [`passage-limit-test.ts`](../../../../../packages/naive/src/engine/passage-limit-test.ts) walks its bug paths on a real business, all but `PassageLimitLimitReadBefore.cfg`.

Nothing sends `bound-record-changed` to a component when a record it binds is written: the table declares the projector's reaction and the sending is not built.

## The bug path, for the runtime view's failure scenario

`ComponentNoStale.cfg`, five states, as TLC gives it. A machine with no staleness lets a founder approve a passage and keeps it standing after the thing it says has changed:

1. Initial: `fact = "none"`, `comp = "empty"`, `by = "nobody"`.
2. `FactWritten`: `fact = "set"`.
3. `Fill`: `comp = "waiting"`.
4. `PersonApproves`: `comp = "held"`, `by = "person"`.
5. The record moves and nothing happens to the passage: `fact = "moved"`, `comp = "held"`, `by = "person"`, so `NothingHeldOnAMovedFact` is violated.

The four bug paths of `Component.tla` are walked in [the runtime view](../../runtime-and-controls.md#runtime-view-a-competitors-passage-is-filled-approved-and-computed), and the nine of `ComponentWho.tla` in [who may act on a passage](../../runtime-and-controls.md#runtime-view-who-may-act-on-a-passage).

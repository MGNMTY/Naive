# The document component's statechart

Up: [Documents and snapshots](../../README.md)

## What this is

One document component: a named passage that binds record fields, produced by one activity and referenced by any number of documents. The model has two kinds of component in it, chosen by the constant `Derived`: one a run fills and somebody approves, and one the code computes from what it reads and nobody approves.

A component holds no fact of its own. The fact is written once as a record, and every component that shows it binds to it, which is why `fact` in the model is the record's own state and not the component's: `none` before anybody writes it, `set` once written, `moved` once written again under a component that was already built on it.

![the chart](./chart.mmd)

## What it checks

| Invariant | What it says |
|---|---|
| `HeldWasApproved` | Nothing is held that nobody approved. |
| `NaiveOnlyWithinItsLimit` | Naive approves only where the business let it, and the record says which of the two approved. |
| `NothingHeldOnAMovedFact` | Nothing stands on a value that has moved under it. |
| `HeldOnSomething` | Nothing is held that no record stands behind. |
| `DerivedIsNotApproved` | A computed component is never approved by a person or by Naive: it is the code's. |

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

## The code that follows it

Each action of the model is one row of the kind's table.

| Action | The row |
|---|---|
| `Fill` | [an empty or stale component is filled and waits, behind `has-a-record`](../../../../../packages/naive/src/engine/kinds/component.ts#L118-L118) |
| `PersonApproves`, `NaiveApproves` | [a waiting component is approved and held, behind `within-its-limit`](../../../../../packages/naive/src/engine/kinds/component.ts#L119-L119) |
| `Derive` | [a derived or stale component is computed and held, behind `has-a-record`](../../../../../packages/naive/src/engine/kinds/component.ts#L120-L120) |
| `FactMoves` | [a waiting or held component goes stale when a bound record is written again, unless it is pinned](../../../../../packages/naive/src/engine/kinds/component.ts#L121-L121) |

The table does not tell a computed component from a filled one once it is stale, so no guard keeps `DerivedIsNotApproved` there: that is not built.

Nothing sends `bound-record-changed` to a component when a record it binds is written: the table declares the projector's reaction and the sending is not built.

## The bug path, for the runtime view's failure scenario

`ComponentNoStale.cfg`, five states, as TLC gives it. A machine with no staleness lets a founder approve a passage and keeps it standing after the thing it says has changed:

1. Initial: `fact = "none"`, `comp = "empty"`, `by = "nobody"`.
2. `FactWritten`: `fact = "set"`.
3. `Fill`: `comp = "waiting"`.
4. `PersonApproves`: `comp = "held"`, `by = "person"`.
5. The record moves and nothing happens to the passage: `fact = "moved"`, `comp = "held"`, `by = "person"`, so `NothingHeldOnAMovedFact` is violated.

All four bug paths are walked in [the runtime view](../../runtime-and-controls.md#runtime-view-a-competitors-passage-is-filled-approved-and-computed).

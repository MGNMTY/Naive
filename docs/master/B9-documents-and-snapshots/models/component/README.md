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

## The bug path, for the runtime view's failure scenario

`ComponentNoStale.cfg`, four states, as TLC gives it. A machine with no staleness lets a founder approve a passage and keeps it standing after the thing it says has changed:

1. Initial: `fact = "none"`, `comp = "empty"`, `by = "nobody"`.
2. `FactWritten`: `fact = "set"`.
3. `Fill`: `comp = "waiting"`.
4. `PersonApproves`: `comp = "held"`, `by = "person"`. The record then moves and nothing happens to the passage, so `NothingHeldOnAMovedFact` is violated.

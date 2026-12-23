# Rung model

Up: [Documents and snapshots](../../README.md)

A document's rungs at the kernel's door, where a change to a record moves no document: it is a cause on the graph. The model asks whether what a person approves or publishes was built on what stands below it at that moment, and whether the words that went out are the ones a person decided to publish.

| File | Holds |
|---|---|
| [`Rung.tla`](Rung.tla) | The rules `BuiltOnWhatStands` and `WordsWereDecided`, over one record, a copy built on it and a page built on the copy |
| `design.cfg` | Holds in 2,622 distinct states: a rung pins the version of what it was built from, and approving and publishing ask the pins again |
| `nopin.cfg` | Breaks `BuiltOnWhatStands` in 7 states: the page asks only that the copy is approved, so it is approved over a copy whose words changed under it |
| `anywords.cfg` | Breaks `WordsWereDecided` in 8 states: a decision to publish an earlier draft lets the new one out |
| `unasked.cfg` | Breaks `BuiltOnWhatStands` in 4 states: a record changes between the draft and the approval |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B9-documents-and-snapshots/models/rung design.cfg
```

## The code it is held to

- [The three guards of a document's rung](../../../../../packages/naive/src/engine/kinds/document.ts#L160-L179): `current` is `Asked(PageHolds)`, and `publicly-committed` is the decision `Publish` asks for.

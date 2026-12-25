# Field lookup model

Up: [the shared kernel](../../README.md)

One lookup of records by a declared field, in one hosted executable model with two records and two values. Its rows are built from the records as they stood at a shipped line, then kept by folding each later line. The host's database can be put back once to any earlier point, and every earlier point stays restorable. A person can be erased. Its design is in [projections and reads](../../projections-and-reads/README.md#a-record-found-by-a-declared-field).

| File | Holds |
|---|---|
| [`FieldLookup.tla`](FieldLookup.tla) | Rules `AnswerIsTrue` and `ErasedIsGone` |
| `design.cfg` | Holds: both rules, 481,298 distinct states, three lines and three keys, about 10 seconds |
| `early.cfg` | Breaks `AnswerIsTrue` in 4 states: a lookup answers before it is built, and leaves a record out |
| `head.cfg` | Breaks `AnswerIsTrue` in 6 states: a read is given a record on a line that is not shipped |
| `split.cfg` | Breaks `AnswerIsTrue` in 7 states: the line's number is saved, its rows are not, and the record is never found |
| `deleted.cfg` | Breaks `AnswerIsTrue` in 8 states: a row is deleted when the value changes, before the change is shipped |
| `elsewhere.cfg` | Breaks `AnswerIsTrue` in 10 states: the rows are in another store and are not put back with the lines |
| `tombskip.cfg` | Breaks `ErasedIsGone` in 11 states: the tombstone ends no rows, and no new key is made |
| `oldkey.cfg` | Breaks `ErasedIsGone` in 13 states: the rows are deleted, but the restore history holds them under a key still in use |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/field-lookup design.cfg
```

`oldkey.cfg` is what the design accepts, for up to 30 days, for a lookup that is not marked `personal`.

Not modelled: a record with parts about two people, pages, a second put-back, a changed declaration, a build that keeps failing, which [PersonErasure.tla](../../../D13-hosted-platform/models/person-erasure/PersonErasure.tla) covers for every index, and a key store that answers late.

## The code it is held to

- [A reader outside sees shipped lines only](../../../../../packages/kernel/src/ports/timeline.ts#L155), the constant `SHIPPED`.
- [Shipped lines are taken back in order, and a gap is refused](../../../../../packages/kernel/src/ports/timeline.ts#L159-L165), the action `Wake`.

The lookup itself is not built.

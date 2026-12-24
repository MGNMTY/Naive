# Earlier table model

Up: [the shared kernel](../../README.md)

A node has lines under an old table and one running deadline when a release brings a new table, where the deadline does not exist and `draft` is called `open` ([the machine](../../the-machine/README.md#earlier-tables)).

| File | Holds |
|---|---|
| [`EarlierTable.tla`](EarlierTable.tla) | The rules `ReadStands` (what a read said of a moment stands after any release), `Known` (the door judges only a state its own table has) and `NoneLost` (a line that landed is never lost by a read) |
| `design.cfg` | Holds in 861 distinct states: the state is carried when the first line under the new table lands, after what fell due before it |
| `early.cfg` | Breaks `ReadStands` in 5 steps: the state is carried as soon as the release is there, so a node that had lapsed reads as open again |
| `nocarry.cfg` | Breaks `Known` in 3 steps: the new table is asked about a state only the old one has, and the line that lands is lost |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/earlier-table design.cfg
```

Not modelled: a deadline both tables have, which keeps its date, and a chain of more than two versions. [`earlier-tables-test.ts`](../../../../../packages/kernel/src/machine/earlier-tables-test.ts) runs both.

## The code it is held to

- [Each line is stepped under its own table, and the state is carried once](../../../../../packages/kernel/src/machine/machine.ts#L781-L790), `Read` when `CARRY` is `"line"`.

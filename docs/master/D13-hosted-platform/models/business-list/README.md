# Business list model

Up: [accounts and the list of businesses](../../accounts-and-businesses.md)

One person founds one business and may close it. The Naive platform's own timeline, the business's Durable Object with its key, and a row in D1 each keep something about it. Any step can be the last before a crash, an answer can be lost, and D1 can be put back once to any earlier point.

| File | Holds |
|---|---|
| [`BusinessList.tla`](BusinessList.tla) | Rules `OneFounding`, `ListedWasFounded`, `OpenHasItsData` and `ListMatches`, and no state that is stuck half way |
| `design.cfg` | Holds: all four rules and no stuck state, 370 distinct states |
| `listfirst.cfg` | Breaks `ListedWasFounded` in 1 step: the row is written before the founding, and the list shows a business nobody founded |
| `newid.cfg` | Breaks `OneFounding` in 2 steps: the answer is lost, the person presses again under a new id, and two businesses exist |
| `noresume.cfg` | Breaks the rule that nothing is stuck, in 6 steps: the process dies after the founding line, and nobody makes the object |
| `shredfirst.cfg` | Breaks `OpenHasItsData` in 5 steps: the data is shredded before the delete is on the timeline, while the close can still be cancelled |
| `ownplace.cfg` | Breaks `ListMatches` in 3 steps: the follower keeps its place outside D1, D1 is put back, and the list stays wrong |
| `latecopy.cfg` | Breaks `ListMatches` in 6 steps: a slow copy of an old write reaches D1 last and undoes a newer one |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/D13-hosted-platform/models/business-list design.cfg
```

Not modelled: the import of a folder, which [FolderImport.tla](../box-lifecycle/FolderImport.tla) covers, the 30 days and the final archive, which [Box.tla](../box-lifecycle/Box.tla) covers, two businesses in one list, and a second restore.

## The code it is held to

- [A business id is founded once, and deleted is the end](../../../../../packages/naive/src/engine/kinds/box.ts#L128-L140), the actions `Found`, `Close`, `Cancel` and `Delete`.

The Naive platform's timeline, the maker, the follower and the list are not built.

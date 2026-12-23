# Node test model

Up: [the shared kernel](../../README.md)

What makes something a node, and the six ways the test can be wrong. The design is in [what a node is](../../vocabulary/what-a-node-is.md).

| File | Holds |
|---|---|
| [`NodeTest.tla`](NodeTest.tla) | A stateful thing found and merged, a party that becomes a customer, a role and its bearer, information and its copies, and a node nothing reads any more |
| `design.cfg` | Holds: Covered, NoNewException, HistoryKept, DependentEnds, OneNode and OnlyRetireEnds, 11,664 distinct states |
| `nameonly.cfg` | Breaks `Covered` in 4 states: today's check: a condition is found by its field's name, so a field named `level` changes twice and merges unseen |
| `countonly.cfg` | Breaks `NoNewException` in 3 states: the exception list is compared by its length, so one thing gets a kind and a new one takes its place |
| `kindchange.cfg` | Breaks `HistoryKept` in 3 states: a party becomes a customer by changing its kind, and its history stays under the old id |
| `noinhere.cfg` | Breaks `DependentEnds` in 2 states: a role has no edge to its bearer, so it is live after the person leaves |
| `pathid.cfg` | Breaks `OneNode` in 2 states: a file path is the identity, so an export is a second node |
| `unreadends.cfg` | Breaks `OnlyRetireEnds` in 2 states: a node ends when its last reader goes, with nobody retiring it |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/node-test design.cfg
```

Not modelled: how a reader is found, two changes at once, and a disputed form waiting on a person.

## The code it is held to

- [Today a condition is found by its field's name](../../../../../packages/naive/src/checks/check-graph-coverage.ts#L38-L38), which is `nameonly.cfg`.
- [Today a shrink-only list is measured by its length](../../../../../packages/daedalus/scripts/preflight-baselines.ts#L120-L127), which is `countonly.cfg`.

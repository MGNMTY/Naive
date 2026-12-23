# Delegated right model

Up: [the shared kernel](../../README.md)

A person may give an agent the right to one class of decision, and take it back at any time. The model asks whether an agent ever makes a person's move without that right, and whether the right lets it rewrite what a person approved. Its design is in [the door](../../door-and-entry-classes/README.md#a-decision-a-person-gave-away-before).

| File | Holds |
|---|---|
| [`DelegatedRight.tla`](DelegatedRight.tla) | The rules `MovesOnlyWithTheRight` and `ApprovedWordsStay` |
| `design.cfg` | Holds in 138 distinct states: the door reads the right at the head it judges at, and the right never covers approved content |
| `signed.cfg` | Breaks `MovesOnlyWithTheRight` in 5 states: the right is taken back between the signing and the judging |
| `claimed.cfg` | Breaks `MovesOnlyWithTheRight` in 3 states: the door takes the agent's word that it holds the right |
| `content.cfg` | Breaks `ApprovedWordsStay` in 5 states: the right to move a record carries a change to what a person approved in it |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/kernel/models/delegated-right design.cfg
```

## The code it is held to

- [Where the door asks for the right](../../../../../packages/kernel/src/door/judge.ts#L119-L122), the action `Judge`, with `Lands` as its condition.
- [An agent decides on what it read](../../../../../packages/kernel/src/door/door.ts#L128-L130), as a person does.

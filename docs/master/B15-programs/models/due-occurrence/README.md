# Due occurrence model

Up: [Programs](../../README.md)

The loop asks about a due program, or starts it, once for each run that ended. At the kernel's door those are signed events, and the sender could put anything in them. The model lets people start runs of their own, answer, and change the mode at any time. It asks whether a start ever goes past a person's answer, whether two occurrences can follow one run, and whether one opens while a run is under way.

| File | Holds |
|---|---|
| [`DueOccurrence.tla`](DueOccurrence.tla) | The rules `AskedMeansAnswered`, `OnePerEnd` and `NoneWhileUnderWay`, over three runs and three occurrences |
| `design.cfg` | Holds in 180,381 distinct states |
| `claimed.cfg` | Breaks `AskedMeansAnswered` in 3 states: the start says a person answered, and the question is open |
| `twice.cfg` | Breaks `OnePerEnd` in 3 states: two occurrences ask about the program's first run |
| `under-way.cfg` | Breaks `NoneWhileUnderWay` in 6 states: a person starts a run, and the loop opens an occurrence on the one before it |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/due-occurrence design.cfg
```

## The code it is held to

- [What an occurrence may open on](../../../../../packages/naive/src/engine/kinds/loop-occurrence.ts#L133-L142) is `Opens`.
- [The answer, read off the question's own node](../../../../../packages/naive/src/engine/kinds/loop-occurrence.ts#L101-L104) is `answer[o]` in `StartAsked` and `Skip`.

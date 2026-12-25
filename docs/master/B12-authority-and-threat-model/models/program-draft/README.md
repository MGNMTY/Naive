# Program draft model

Up: [the Authority and threat model view](../../README.md)

One record of a type with a decision class, and the one write that passes that class: a program's own run, while the record is only proposed and no person has acted on it ([program drafts](../../program-drafts.md), EE-531). A write is judged, asked again under the record's lock, then lands. The runner, an agent and a caller that says it is a program all ask. A person may act at any step between: write through the door, change the file by hand, remove it, write beside it, clear a held draft or add a gate rule.

| File | Holds |
|---|---|
| [`ProgramDraft.tla`](ProgramDraft.tla) | Rules `OnlyTheRunner`, `OnlyAPersonApproves`, `NeverOverAPerson`, `OtherRulesHold` and `NotWhileOneWaits` |
| `design.cfg` | Holds: all five rules, 534 distinct states, up to four versions of the record |
| `agent.cfg` | Breaks `OnlyTheRunner`: an agent's own write goes live |
| `says.cfg` | Breaks `OnlyTheRunner`: a kit or a batched call that says it is a program goes live |
| `pastproposed.cfg` | Breaks `OnlyAPersonApproves`: a program takes the record past proposed |
| `personacted.cfg` | Breaks `NeverOverAPerson`: a person wrote the record and a program writes over it |
| `byhand.cfg` | Breaks `NeverOverAPerson`: a file nothing in the log explains is written over |
| `removed.cfg` | Breaks `NeverOverAPerson`: a record a person removed comes back |
| `cleared.cfg` | Breaks `NotWhileOneWaits`: a version waits for a person and a later one goes live past it |
| `rule.cfg` | Breaks `OtherRulesHold`: the business's own gate rule holds an agent and not a program |
| `race.cfg` | Breaks `NeverOverAPerson`: a person writes after the check and before the write |
| `nolock.cfg` | Breaks `NeverOverAPerson`: a person's write does not take the lock, so it lands inside a program's |
| `works.cfg` | Breaks `NeverWorksOnIt`, which is no rule: it shows the design does let a program change a proposed record live |

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B12-authority-and-threat-model/models/program-draft design.cfg
```

Not modelled: two programs that ask at once, which the lock and the version compared under it put in order; a file changed by hand in the moment between the compare and the write, which no lock can see; and a person's no that writes nothing, which leaves nothing to read.

## The code it is held to

- [A mark counts only beside the runner's own `via`](../../../../../packages/naive/src/core/effect/program-run.ts#L28), the constant `MARK`, and [is never read on a person's call](../../../../../packages/naive/src/router/router.ts#L395).
- [What a person having acted means, in one function](../../../../../packages/naive/src/engine/gate-program.ts#L55-L67), `Acted`, one line for each of its constants.
- [Only the class may hold it, and then the rule is asked](../../../../../packages/naive/src/router/router.ts#L1000-L1005), the constant `ALONE` and the action `Judge`.
- [The rule is asked again under the lock](../../../../../packages/naive/src/router/router.ts#L1077-L1078), the action `Compare`, and [a person's write takes the same lock](../../../../../packages/naive/src/router/router.ts#L1079-L1080), the constant `LOCK`.

Each config has its test in [program-draft-test.ts](../../../../../packages/naive/src/engine/program/program-draft-test.ts) or [program-draft-doors-test.ts](../../../../../packages/naive/src/interfaces/tests/program-draft-doors-test.ts).

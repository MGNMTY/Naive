# check-run

Up: [the master design](../../../README.md)

The model of one long-running check run of Daedalus's driving ports, as a caller sees it through any of the three bindings ([Daedalus's driving ports](../../driving-ports/README.md), [EE-426](../../../../decisions/EE-426.json)). A caller asks for a run, is given a durable handle, polls it and reads a verdict, while main moves on underneath. Each constant names one guard a config leaves out. At the step bound the model stutters through `Done`, so no config needs `-deadlock`.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: `TypeOK`, `VerdictPinned`, `HandleDurable`, `OneRunPerKey`, `OnlyPersonWrites` and `CancelKeepsNoVerdict` in 147 distinct states of 372 generated, depth 9 |
| nopin.cfg | the run reports its verdict against the commit it pinned | `VerdictPinned` breaks in 5 steps: the run reads commit 0, a pull request lands, and the verdict names commit 1, which nothing walked. 34 generated, 27 distinct |
| nodurable.cfg | the handle is written down before the answer that carries it | `HandleDurable` breaks in 3 steps: the server restarts and the caller can never reach the verdict it was promised. 7 generated, 7 distinct |
| nodedup.cfg | one run per key | `OneRunPerKey` breaks in 3 steps: a second ask for the same work starts a second run. 4 generated, 4 distinct |
| agentfix.cfg | only a person's act lowers a shrink-only list | `OnlyPersonWrites` breaks in 5 steps: an agent's act adds a line to the list and the check then passes. 46 generated, 35 distinct |

The design answers each: `at` is fixed when the run is created and the walk reads `at` and never the head, the handle file is written before the answer is sent, `byKey` returns the run a key already made, and the writing capability is rendered for the command line alone, so an agent has no tool to call.

Not modelled: the content of a verdict, so a wrong answer is not here (the canary corpus and the health run catch that); several runs of different checks at once, because each has its own key and they touch only their own handle file; and the health run's writes to GitHub issues.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/check-run design.cfg`.

## Where the code holds each action

- `Finish` against the commit the run pinned: [`checkPlacement` in placement.ts](../../../../../packages/daedalus/src/placement.ts#L178-L180) reads the working folder it is given and names no commit, so the pin `VerdictPinned` asks for is not built.
- `Fix`, the one write: [the `--fix` write in placement.ts](../../../../../packages/daedalus/src/placement.ts#L191-L194) lowers the shrink-only list and never adds a line. Who asked for it is not recorded, and the run, its handle and its states are not built.

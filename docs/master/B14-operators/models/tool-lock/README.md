# Tool lock model

The model of [what an element's role needs from outside](../../capability-need.md): one element whose role requires one tool, one connection, the role's tooling and one run with the policy it holds. The lock at the start of a run is built in [`tool-lock.ts`](../../../../../packages/naive/src/engine/tool-lock.ts). The read at each call, the narrowing of a running worker's policy and the parked run's request are not built.

Without them, a narrowing or a revoke reaches a running worker's sandbox when a person next runs `naive workers sandbox sync` ([the walk](../../../C5-channels-activities-conversations-identity-and-con/a-revoke-and-a-running-sandbox.md)), and not before.

## Files

| File | Holds |
|---|---|
| [`ToolLock.tla`](ToolLock.tla) | The model: every outside call is on a usable connection (`CallOnlyWhenUsable`), no run starts while the element is locked (`NoStartWhileLocked`), a degraded tool never locks it (`DegradedRuns`), and a parked run has asked a person (`ParkedIsAsked`) |
| `tl-design.cfg` | Holds in 35 distinct states, depth 7 |
| `tl-snapshot.cfg` | Breaks `CallOnlyWhenUsable` in 5 steps: a call reads only the policy taken at start |
| `tl-narrow.cfg` | Breaks `CallOnlyWhenUsable` in 5 steps: narrowing the tooling does not reach a running worker |
| `tl-degraded-open.cfg` | Breaks `CallOnlyWhenUsable` in 5 steps: a failing connection counts as usable for a call |
| `tl-degraded-locks.cfg` | Breaks `DegradedRuns` in 3 steps: a failing connection locks the element |
| `tl-nolock.cfg` | Breaks `NoStartWhileLocked` in 1 step: a start does not read the lock |
| `tl-silent.cfg` | Breaks `ParkedIsAsked` in 5 steps: a parked run raises no request |

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/B14-operators/models/tool-lock tl-design.cfg
```

## Where each action is in the code

| Action | Code |
|---|---|
| `Connect`, `Fail`, `Recover`, `Revoke` | [the connection's transitions](../../../../../packages/naive/src/engine/kinds/connection.ts#L115-L118) |
| `Widen`, `Tighten` | [the connections a permission write adds](../../../../../packages/naive/src/engine/kinds/permission.ts#L271-L277), and [the tooling the lock reads](../../../../../packages/naive/src/engine/permissions.ts#L274-L278) |
| `Usable`, `Degraded` and `Locked` | [each tool's standing](../../../../../packages/naive/src/engine/tool-lock.ts#L55-L67) and [the element's answer](../../../../../packages/naive/src/engine/tool-lock.ts#L70-L74) |
| `Start` | [what a worker's start asks](../../../../../packages/naive/src/engine/prerequisites.ts#L455-L460), and [the loop's plan](../../../../../packages/naive/src/engine/loop.ts#L200-L202) |

`Call`, `Park` and `Resume` have no code to point to, as the first paragraph says.

Not modelled: more than one required tool or connection, a preferred entry, a person as the performer (the lock binds workers only, EE-487), and a mechanism that is a hole.

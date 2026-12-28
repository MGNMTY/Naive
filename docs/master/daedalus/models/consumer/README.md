# consumer

Up: [the master design](../../../README.md)

The model of one Daedalus capability's consumer lifecycle, the named first consumer rule ([the consumer readiness view](../../consumer-readiness/README.md), [EE-437](../../../../decisions/EE-437.json), [EE-441](../../../../decisions/EE-441.json)). A capability is pulled by a consumer's interface request, and a capability that sits through N releases with no `uses` edge on it is flagged unused, the way the placement check flags an orphan folder. Two consumers, N = 2. At the step bound the model stutters, so no config needs `-deadlock`.

| Config | Rule left out | Result |
|---|---|---|
| design.cfg | none | holds: `PulledNotPushed`, `UnusedIsFlagged`, `NeverFlagsUsed` and `NoDanglingUse` in 26 distinct states from 68 generated, depth 9 |
| push.cfg | a capability is born only from a consumer's request | `PulledNotPushed` breaks in 1 step: the kit writes a capability nobody asked for |
| noflag.cfg | the unused flag | `UnusedIsFlagged` breaks in 6 steps: asked, built, released, two more releases cut, the consumer drops its use, and nothing says the capability is unused |
| unguarded.cfg | retirement only while flagged | `NoDanglingUse` breaks: a capability is retired while a consumer still points at it |

The design answers each: a capability's first fact is somebody else's request, the flag is derived on every read from the consumer set and the releases since, and a retirement is guarded by the flag and carried out as a five-step delete whose acceptance test is the deletions check.

Run one config:

```sh
TLA2TOOLS=~/.cache/naive/tla2tools-1.7.4.jar node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/consumer design.cfg
```

Not modelled: the member hash and the stale pin, which belong to the interfaces model, more than two consumers, and a capability released twice.

## Where the code holds each action

- `Flagged`, the derived finding, mirrors the orphan line of the module rule: [`moduleState` in packages/daedalus/src/kinds.ts](../../../../../packages/daedalus/src/kinds.ts#L98-L103) derives a module's state from typed facts and stores nothing. The capability kind that derives `Flagged` the same way is not built.
- `Retire` is a five-step delete, whose acceptance test is [the deletions check](../../../../../packages/daedalus/src/deletions.ts).

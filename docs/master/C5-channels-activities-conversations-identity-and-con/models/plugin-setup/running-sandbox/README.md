# Running sandbox model

Up: [Channels, activities, conversations, identity and connections](../../../README.md)

A connection a person connects and then revokes while a worker's sandbox is running, step by step: a sync asks what the worker may reach now, says so in the log, gives the sandbox the policy, and logs it.
[`Connection.tla`](../connection/Connection.tla) has every call read the connection first. A sandbox reads the policy it was given, so it needs its own rule.

| File | Holds |
|---|---|
| [`Cut.tla`](Cut.tla) | The rule `UsedOnlyWhenConnected` for a sandbox that runs: once a sync that began after the revoke has run to its end, it does not reach the tool |
| [`Cut.cfg`](Cut.cfg) | The bridge as it is: holds in 66 distinct states |
| [`CutNoRecheck.cfg`](CutNoRecheck.cfg) | Breaks in 8 steps: a sync passes over a sandbox that already runs |
| [`CutStaysOpen.cfg`](CutStaysOpen.cfg) | Breaks in 11 steps: the host refuses the narrower policy, and the sandbox keeps the old one |
| [`CutLateLog.cfg`](CutLateLog.cfg) | Breaks in 8 steps: a sync is killed after the host took the wider policy and before the log says so, so the next one reads that nothing changed |

```sh
node packages/daedalus/scripts/tla.ts docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/running-sandbox Cut.cfg
```

Outside the model: the time between the revoke and the next sync, which someone has to run.

## The code it is held to

- [What the worker may reach now](../../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L613-L614): the action `Ask`.
- [The log says a policy is on its way before it is given](../../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L733-L737): the action `Say`.
- [A sandbox that cannot be given the narrower policy is deleted](../../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L747-L748): the action `Close`.
- [`connection-revoked-test.ts`](../../../../../../packages/naive/src/interfaces/tests/connection-revoked-test.ts) walks each bug path over a stand-in for OpenShell, and [`openshell-real.ts`](../../../../../../packages/naive/src/interfaces/tests/openshell-real.ts) a revoke over a real one.

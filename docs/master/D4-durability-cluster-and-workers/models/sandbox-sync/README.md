# Sandbox sync model

Up: [Durability, the cluster and workers](../../README.md)

`naive workers sandbox sync` for one worker, step by step: two syncs started at once, and a sync killed between steps.
[`Worker.tla`](../hosted-worker/Worker.tla) takes a create and its log line as one step and runs one sync at a time, so it could not see either.

| File | Holds |
|---|---|
| [`Sync.tla`](Sync.tla) | The rules `EveryLiveSandboxIsLogged`, `AtMostOneRunning` and `EndedLeavesNoSandbox` |
| [`Sync.cfg`](Sync.cfg) | The bridge as it is: holds in 1,574 distinct states |
| [`SyncNoLock.cfg`](SyncNoLock.cfg) | Breaks `AtMostOneRunning` in 8 steps: both syncs read the same pending create, and both make a sandbox |
| [`SyncLateLog.cfg`](SyncLateLog.cfg) | Breaks `EveryLiveSandboxIsLogged` in 5 steps: the host is asked, it makes the sandbox, and the sync is killed before it logs that |
| [`SyncNoWait.cfg`](SyncNoWait.cfg) | Breaks `EveryLiveSandboxIsLogged` in 8 steps: a sync is killed once it has asked, the next one deletes a name the host has not made yet, and the host then makes it |

```sh
node packages/daedalus/scripts/tla.ts docs/master/D4-durability-cluster-and-workers/models/sandbox-sync Sync.cfg
```

Outside the model: a sandbox the host is first asked for more than three seconds after its sync was killed. The code waits that long, and the model takes it that nothing arrives later.

## The code it is held to

- [One sync holds the lock, and a dead sync's lock is taken over](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L541-L544): the action `Read`, and the lock's release in `Leave`.
- [A create cut short is given time to arrive](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L576): the guard `"settle"` in `Clear`.
- [Whatever the log names for the worker is deleted, and each delete is logged](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L593-L597): the actions `Clear` and `Deleted`.
- [The name is logged, and only then is the host asked for the sandbox](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L604-L606): the actions `Name` and `Ask`.
- [The move is logged as applied](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L703): the action `Applied`.
- `Arrive`, `Die` and `Again` are the host, the killed and the repeated processes of [`openshell-sync-test.ts`](../../../../../packages/naive/src/interfaces/tests/openshell-sync-test.ts), and of a real OpenShell in [`openshell-real.ts`](../../../../../packages/naive/src/interfaces/tests/openshell-real.ts).

# Sandbox sync model

Up: [Durability, the cluster and workers](../../README.md)

`naive workers sandbox sync` for one worker, step by step: two syncs started at once, and a sync killed between steps.
[`Worker.tla`](../hosted-worker/Worker.tla) takes a create and its log line as one step and runs one sync at a time, so it could not see either.

| File | Holds |
|---|---|
| [`Sync.tla`](Sync.tla) | The rules `EveryLiveSandboxIsLogged`, `AtMostOneRunning` and `EndedLeavesNoSandbox` |
| [`Sync.cfg`](Sync.cfg) | The bridge as it is: holds in 636 distinct states |
| [`SyncNoLock.cfg`](SyncNoLock.cfg) | Breaks `AtMostOneRunning` in 4 steps: both syncs read the same pending create, and both make a sandbox |
| [`SyncLateLog.cfg`](SyncLateLog.cfg) | Breaks `EveryLiveSandboxIsLogged` in 4 steps: the sandbox is made, and the sync is killed while its policy is applied |

```sh
node packages/daedalus/scripts/tla.ts docs/master/D4-durability-cluster-and-workers/models/sandbox-sync Sync.cfg
```

The bridge logs a sandbox's id as soon as the host gives it and before its policy is applied, so when that sync is killed the next one finds the sandbox in the log and deletes it (`SyncLateLog` is the path without this). One sync runs at a time under `.naive/sandboxes.lock`, because two that read one log each make a sandbox (`SyncNoLock`). [`openshell-sync-test.ts`](../../../../../packages/naive/src/interfaces/tests/openshell-sync-test.ts) kills and races real processes over a stand-in for OpenShell.

Outside the model: a sync killed while the host is still making the sandbox, before it answers an id.

## The code it is held to

- [One sync holds the lock, and a dead sync's lock is taken over](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L532-L535): the action `Read`, and the lock's release in `Leave`.
- [Whatever the log names for the worker is deleted, and each delete is logged](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L578-L585): the actions `Clear` and `Deleted`.
- [The host makes the sandbox, its id is logged, and only then is its policy applied](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L587-L598): the actions `Make` and `LogId`.
- [The move is logged as applied](../../../../../packages/naive/src/engine/agents/openshell-bridge.ts#L696-L697): the action `Applied`.
- `Die` and `Again` are the killed and the repeated processes of [`openshell-sync-test.ts`](../../../../../packages/naive/src/interfaces/tests/openshell-sync-test.ts).

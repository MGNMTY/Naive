# Worker end model

Up: [Durability, the cluster and workers](../../README.md)

What a worker's end takes from it, step by step: the record says ended, then its tokens are read and written back revoked.
[`Worker.tla`](../hosted-worker/Worker.tla) takes the end and the revocation as one step, so it could not see a kill between them, a token issued at the same moment, or an older copy of the record on its way to the disk.

| File | Holds |
|---|---|
| [`End.tla`](End.tla) | The rules `TokenUnrevokedOnlyBeforeEnd`, `EveryTokenIsListed`, `EndedStaysEnded` and `KilledCanFinish` |
| [`End.cfg`](End.cfg) | The code as it is: holds in 171 distinct states |
| [`EndNoLock.cfg`](EndNoLock.cfg) | Breaks `EveryTokenIsListed` in 4 steps: two people read one list, and the second write drops the first one's token |
| [`EndNoSweep.cfg`](EndNoSweep.cfg) | Breaks `KilledCanFinish` in 2 steps: the record says ended, and the process is killed before it revokes |
| [`EndNoCompare.cfg`](EndNoCompare.cfg) | Breaks `EndedStaysEnded` in 3 steps: a copy is judged while the worker is active, the worker ends, and the copy is written |

```sh
node packages/daedalus/scripts/tla.ts docs/master/D4-durability-cluster-and-workers/models/worker-end End.cfg
```

The command, the sweep and a write of the record through the router all take the worker's tokens and keys. An end killed before that is finished by the next `naive workers expire` (`EndNoSweep` is the path without it). Issuing and revoking share one lock, because two that read one list drop a token from it (`EndNoLock`). The router writes the record only over the version it judged, so an older copy never brings an ended worker back (`EndNoCompare`).

The model has tokens only. A worker's signing keys are taken by the same step under the identity lock.

## The code it is held to

- [What an end takes, whichever way the worker ended](../../../../../packages/naive/src/engine/agents/workers.ts#L572-L575): the actions `ReadTokens` and `Revoke`.
- [Revoking holds the lock from its read to its write](../../../../../packages/naive/src/platform/worker-tokens.ts#L133-L139): the constant `Locked`.
- [Issuing asks whether the worker is live under the same lock](../../../../../packages/naive/src/platform/worker-tokens.ts#L120-L130): the actions `Ask` and `Give`.
- [The expiry sweep finishes an end that was killed](../../../../../packages/naive/src/engine/agents/workers.ts#L615-L616): the action `Sweep`.
- [The router writes a worker's record only over the version it judged](../../../../../packages/naive/src/router/router.ts#L740-L742): the constant `Compared`.
- [`worker-end-test.ts`](../../../../../packages/naive/src/interfaces/tests/worker-end-test.ts) kills and races real processes over a real business folder.

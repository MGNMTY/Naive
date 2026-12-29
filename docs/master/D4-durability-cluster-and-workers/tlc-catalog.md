# D4 TLC Model Verification Catalog

Parent view: [D4 Durability: cluster and workers](README.md)

All 35 [TLA+](ref:tla-plus) configurations across the seven model folders of D4 were verified with TLC (24 via `node packages/daedalus/scripts/tla.ts`, and 11 via direct pinned `tla2tools-1.7.4.jar` where config filenames do not share a module prefix with their `.tla` file in multi-module folders):

| Folder / Model | Config | Result |
|---|---|---|
| [DoorEntity.tla](models/door-entity/DoorEntity.tla) | [dedupe.cfg](models/door-entity/dedupe.cfg) | holds (45 distinct states; direct TLC) |
| | [nodedupe.cfg](models/door-entity/nodedupe.cfg) | breaks `OnceOnTimeline` (21 states; direct TLC) |
| [Tick.tla](models/door-entity/Tick.tla) | [tick-key.cfg](models/door-entity/tick-key.cfg) | holds (22 distinct states; direct TLC) |
| | [tick-nokey.cfg](models/door-entity/tick-nokey.cfg) | breaks `OneTickPerSlot` (6 states; direct TLC) |
| [Send.tla](models/door-entity/Send.tla) | [send-keyed.cfg](models/door-entity/send-keyed.cfg) | holds (6 distinct states; direct TLC) |
| | [send-hold.cfg](models/door-entity/send-hold.cfg) | holds (5 distinct states; direct TLC) |
| | [send-plain.cfg](models/door-entity/send-plain.cfg) | breaks `OnceOutside` (4 states; direct TLC) |
| [DurableRun.tla](models/durable-run/DurableRun.tla) | [design.cfg](models/durable-run/design.cfg) | holds (63 distinct states) |
| | [onewait.cfg](models/durable-run/onewait.cfg) | breaks `RetryOnlyWhenAsked` (30 states) |
| | [memory.cfg](models/durable-run/memory.cfg) | breaks `AskedOnce` (20 states) |
| [Worker.tla](models/hosted-worker/Worker.tla) | [Fixed.cfg](models/hosted-worker/Fixed.cfg) | holds (295 distinct states) |
| | [Worker.cfg](models/hosted-worker/Worker.cfg) | breaks `EveryLiveSandboxIsLogged` (9 states) |
| | [Resume.cfg](models/hosted-worker/Resume.cfg) | breaks `EndedLeavesNoSandbox` (51 states) |
| [Sync.tla](models/sandbox-sync/Sync.tla) | [Sync.cfg](models/sandbox-sync/Sync.cfg) | holds (1,574 distinct states) |
| | [SyncNoLock.cfg](models/sandbox-sync/SyncNoLock.cfg) | breaks `AtMostOneRunning` (1,108 states) |
| | [SyncLateLog.cfg](models/sandbox-sync/SyncLateLog.cfg) | breaks `EveryLiveSandboxIsLogged` (62 states) |
| | [SyncNoWait.cfg](models/sandbox-sync/SyncNoWait.cfg) | breaks `EveryLiveSandboxIsLogged` (282 states) |
| [Staffing.tla](models/staffing/Staffing.tla) | [Fixed.cfg](models/staffing/Fixed.cfg) | holds (6,640 distinct states) |
| | [Apply.cfg](models/staffing/Apply.cfg) | breaks `AppliedMatchesChoice` (161 states) |
| | [Staffing.cfg](models/staffing/Staffing.cfg) | breaks `DeployedIsTrue` (36 states) |
| [Seat.tla](models/team-seat/Seat.tla) | [Fixed.cfg](models/team-seat/Fixed.cfg) | holds (11 states; direct TLC) |
| | [Bug.cfg](models/team-seat/Bug.cfg) | breaks `UniqueIds` (5 states; direct TLC) |
| | [FixedSeat.cfg](models/team-seat/FixedSeat.cfg) | holds (11 states; direct TLC) |
| | [BugSeat.cfg](models/team-seat/BugSeat.cfg) | breaks `StoredHoldsSeat` (29 states; direct TLC) |
| [Move.tla](models/team-seat/Move.tla) | [MoveFixed.cfg](models/team-seat/MoveFixed.cfg) | holds (13 distinct states) |
| | [MoveBug.cfg](models/team-seat/MoveBug.cfg) | breaks `MadeFromRead` (12 states) |
| [Team.tla](models/team-seat/Team.tla) | [TeamBoth.cfg](models/team-seat/TeamBoth.cfg) | holds (14 distinct states) |
| | [TeamSeat.cfg](models/team-seat/TeamSeat.cfg) | holds (14 distinct states) |
| | [TeamBug.cfg](models/team-seat/TeamBug.cfg) | breaks `SeatKept` (12 states) |
| | [TeamBugRename.cfg](models/team-seat/TeamBugRename.cfg) | breaks `RenameKept` (13 states) |
| | [TeamSeatOnly.cfg](models/team-seat/TeamSeatOnly.cfg) | breaks `SeatKept` (12 states) |
| [End.tla](models/worker-end/End.tla) | [End.cfg](models/worker-end/End.cfg) | holds (171 distinct states) |
| | [EndNoLock.cfg](models/worker-end/EndNoLock.cfg) | breaks `EveryTokenIsListed` (73 states) |
| | [EndNoSweep.cfg](models/worker-end/EndNoSweep.cfg) | breaks `KilledCanFinish` (7 states) |
| | [EndNoCompare.cfg](models/worker-end/EndNoCompare.cfg) | breaks `EndedStaysEnded` (19 states) |

## 3.1 Model

[`DurableRun.tla`](models/durable-run/DurableRun.tla) models one activity: its tries, the person's answers, a process that stops, and the next process that picks the run up from the journal. Rules: `RetryOnlyWhenAsked` (every return to the tasks after the tries ran out follows a person's retry for that wait) and `AskedOnce` (no try asks a model twice, restarts included).

| Config | Result |
|---|---|
| [design](models/durable-run/design.cfg) (one wait per round, durable journal) | no error, 63 distinct states |
| [onewait](models/durable-run/onewait.cfg) (one wait per activity) | `RetryOnlyWhenAsked` breaks: tries used up, a person answers retry, the tries run out again, and the run reads the old retry without asking |
| [memory](models/durable-run/memory.cfg) (in-memory engine) | `AskedOnce` breaks: a try fails, the process stops, and the next process asks the model for that try again |

```mermaid
stateDiagram-v2
  s0: Tasks running
  s1: Done
  s2: Tasks running (process stopped)
  s3: Waiting on a person
  s4: Waiting on a person (process stopped)
  s5: Ended by a person
  [*] --> s0
  s0 --> s1: exit check passes
  s0 --> s2: the process stops
  s0 --> s3: tries used up
  s2 --> s0: a process picks the run up from its journal
  s3 --> s4: the process stops
  s3 --> s5: the run reads end
  s4 --> s3: a process picks the run up from its journal
  s3 --> s0: the run reads retry
```

The onewait bug path replayed on main's runner before this change: after one retry, the run never waited again and called the model until the stand-in model stopped it. The test in [`run-test.ts`](../../../packages/naive/src/engine/program/run-test.ts) walks the path and now waits on the second wait.

## 5.2 Model

[`Worker.tla`](models/hosted-worker/Worker.tla) models a hosted worker's status, its worker token and the sandbox the OpenShell bridge creates, stops and deletes for it. The bridge runs only when someone runs `naive workers sandbox sync`, so the status moves first and the sandbox follows. Rules: `TokenUnrevokedOnlyBeforeEnd`, `EveryLiveSandboxIsLogged`, `EndedLeavesNoSandbox` and `AtMostOneRunning`.

| Config | Result |
|---|---|
| [Fixed](models/hosted-worker/Fixed.cfg) (resume deletes the stopped sandbox it replaces, and a create that fails part way deletes its own sandbox) | no error, 295 distinct states |
| [Worker](models/hosted-worker/Worker.cfg) (the code before the fix) | `EveryLiveSandboxIsLogged` breaks in 3 steps: propose, activate, and the create makes a sandbox and then fails, so the sandbox runs and is not logged |
| [Resume](models/hosted-worker/Resume.cfg) (the code before the fix, no failed create) | `EndedLeavesNoSandbox` breaks in 9 steps: propose, activate, suspend, resume, end, then sync creates, stops, creates generation 2 and deletes only generation 2, so the stopped generation 1 sandbox outlives the ended worker |

`Worker.tla` takes a create and its log line as one step and runs one sync at a time. [`Sync.tla`](models/sandbox-sync/Sync.tla) takes them apart, with two syncs at once and a kill at any step:

| Config | Result |
|---|---|
| [Sync](models/sandbox-sync/Sync.cfg) (the bridge as it is) | no error, 1,574 distinct states |
| [SyncNoLock](models/sandbox-sync/SyncNoLock.cfg) (no lock) | `AtMostOneRunning` breaks in 8 steps: both syncs read the same pending create, and both make a sandbox |
| [SyncLateLog](models/sandbox-sync/SyncLateLog.cfg) (the name is logged only when the create is finished) | `EveryLiveSandboxIsLogged` breaks in 5 steps: the host is asked, it makes the sandbox, and the sync is killed before it logs that |
| [SyncNoWait](models/sandbox-sync/SyncNoWait.cfg) (no wait after a create cut short) | `EveryLiveSandboxIsLogged` breaks in 8 steps: a sync is killed once it has asked, the next one deletes a name the host has not made yet, and the host then makes it |

`Worker.tla` takes the end and the revocation as one step. [`End.tla`](models/worker-end/End.tla) takes them apart, with a kill between them, two issues at once and an older copy of the record:

| Config | Result |
|---|---|
| [End](models/worker-end/End.cfg) (the code as it is) | no error, 171 distinct states |
| [EndNoLock](models/worker-end/EndNoLock.cfg) (no lock on the tokens) | `EveryTokenIsListed` breaks in 4 steps: two issues read one list, and the second write drops the first one's token |
| [EndNoSweep](models/worker-end/EndNoSweep.cfg) (nothing finishes a killed end) | `KilledCanFinish` breaks in 2 steps: the record says ended, and the process is killed before it revokes |
| [EndNoCompare](models/worker-end/EndNoCompare.cfg) (the router writes over any version) | `EndedStaysEnded` breaks in 3 steps: a copy is judged while the worker is active, the worker ends, and the copy is written |

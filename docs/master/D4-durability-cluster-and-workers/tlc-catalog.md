# D4 TLC Model Verification Catalog

Parent view: [D4 Durability: cluster and workers](README.md)

All 27 [TLA+](ref:tla-plus) configurations across the five model folders of D4 were verified with TLC (16 via `node packages/daedalus/scripts/tla.ts`, and 11 via direct pinned `tla2tools-1.7.4.jar` where config filenames do not share a module prefix with their `.tla` file in multi-module folders):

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

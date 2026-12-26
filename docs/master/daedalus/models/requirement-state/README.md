# requirement-state

Up: [the master design](../../../README.md)

The model of one requirement and the runs of the command that proves it ([the page on requirements](../../../D12-roadmap-state/requirements.md), EE-558). A person edits the working folder, commits, and runs the proof. A run may be cut off, and the folder may change while it runs. The code can be right, wrong, a proof file that runs no test, or absent. The constant `Bugs` names the guards a config leaves out. At the step bound the model stutters, so no config needs `-deadlock`.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: `TypeOK`, `PassingIsTrue`, `FailingIsTrue`, `RunCounts` and `WaitingIsSaid` in 3,154 distinct states (up to 7 steps) |
| trust-latest.cfg | the newest run counts, whatever code it ran on | `PassingIsTrue` breaks in 3 steps: the proof starts, it passes, the code is broken, and it still reads passing |
| key-by-commit.cfg | a run is filed under the last commit, not under the folder as it stands | `PassingIsTrue` breaks in the same 3 steps, because the break is not committed yet |
| record-anyway.cfg | a run is recorded though the code changed while it ran | `PassingIsTrue` breaks in 3 steps: the proof starts, the code is broken, the run of the old code passes and is filed under the broken code |
| stand-in-passes.cfg | a pass against a stand-in for an outside service counts as a pass | `PassingIsTrue` breaks in 2 steps: the proof starts and passes, it never met the real service, and it reads passing |
| empty-passes.cfg | a command that exits 0 passes, though it ran no test | `PassingIsTrue` breaks in 2 steps: the proof starts and ends with no test run, and it reads passing |

Not modelled: a file that is changed and changed back while its proof runs, which no comparison of before and after can see, and a requirement with several proofs, which `requirement-state-test.ts` tests.

## Where the code holds each action

- `State`: [`requirementState` in packages/daedalus/src/kinds.ts](../../../../../packages/daedalus/src/kinds.ts#L130-L138). [`kinds-test.ts`](../../../../../packages/daedalus/src/kinds-test.ts) holds the two equal on every input.
- `Outcome`: [`endedOf` in packages/daedalus/scripts/runs.ts](../../../../../packages/daedalus/scripts/runs.ts#L51-L64).
- `Start`, `Finish` and `Die`: [`recordRuns` in packages/daedalus/scripts/runs.ts](../../../../../packages/daedalus/scripts/runs.ts#L166-L187).
- `Key`: [`treeNow` in packages/daedalus/scripts/runs.ts](../../../../../packages/daedalus/scripts/runs.ts#L91-L103).
- `Counts`: [`isCurrent` in packages/daedalus/scripts/runs.ts](../../../../../packages/daedalus/scripts/runs.ts#L70-L73).

Each broken config is replayed against the code. The first three are in [`requirement-state-test.ts`](../../../../../packages/daedalus/scripts/requirement-state-test.ts): the code broken without a commit, and the code saved while its proof runs. `stand-in-passes.cfg` is in [`requirement-state-test.ts`](../../../../../packages/daedalus/scripts/requirement-state-test.ts) too. `empty-passes.cfg` is in [`runs-test.ts`](../../../../../packages/daedalus/scripts/runs-test.ts).

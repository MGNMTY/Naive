# Run-lifecycle models

The run lifecycle model of [B15 8.1](../../README.md#81-a-run-is-pinned-to-the-program-version-it-started-on): a run is pinned to the program version it started on, a published version loads beside it, and retiring a version is guarded by its live runs. The folder holds [`RunVersion.tla`](RunVersion.tla), a model in its own folder; the folder's configurations resolve to it because it is the only module here.

The code follows the model: a run's version is the hash of its element and of the whole program, its prompts, questions and titles and the text of its functions included ([`versionOf` in packages/naive/src/engine/program/run.ts](../../../../../packages/naive/src/engine/program/run.ts#L146-L156)), the runner records it when the run is opened and refuses a replay under another version before anything replays ([`runProgram`'s pin check](../../../../../packages/naive/src/engine/program/run.ts#L1405-L1419)), and the workflow-run node carries the pin in its data and refuses every event made under another version ([`RunData.version`](../../../../../packages/naive/src/engine/kinds/workflow-run.ts#L79-L85)).

## Files

| File | Holds |
|---|---|
| [`RunVersion.tla`](RunVersion.tla) | The pin machine: a run starts pinned to the latest version, a publish loads the next one, retiring an unpinned version unloads it, and a live run's step always exists in the version it runs, which stays loaded |
| [`rv-design.cfg`](rv-design.cfg) | The pin and the retire guard on: `RunStepExists` holds, 142 distinct states |
| [`rv-nopin.cfg`](rv-nopin.cfg) | The pin off: `RunStepExists` breaks in 4 steps; r1 waits at the person's step of v1, v2 ships without it |
| [`rv-noguard.cfg`](rv-noguard.cfg) | The retire guard off: v1 unloads under a run still waiting on it, breaking `RunStepExists` |

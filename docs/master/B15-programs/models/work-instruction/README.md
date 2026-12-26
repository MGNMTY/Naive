# work-instruction

Up: [the master design](../../../README.md)

The model behind work instructions ([the programs view, part 11](../../README.md#11-work-instructions-ee-413), EE-413). A work instruction is the control on a step, in IDEF0's sense, kept as a versioned configuration item ([ISO 9001](ref:iso-9001) clause 7.5, documented information). A model may draft its words. Only a person puts a version in force. A run pins the version in force when it starts, and every step of that run reads the pinned text, so a changed instruction never reaches a run part way.

## WorkInstruction.tla: one instruction, two versions, two runs

`Draft` writes the words of the next version; anyone may, a model included. `Approve` puts a drafted version in force and supersedes the one before; it is a person's act. `Start` pins the version in force. `Step` reads the text a step runs under. Each bug config turns one guard off.

| Config | Guard left out | Result |
|---|---|---|
| WorkInstruction-design.cfg | none | holds (240 distinct states) |
| WorkInstruction-nopin.cfg | a step reads the pinned version | `OneTextPerRun` breaks in 6 steps: versions 1 and 2 are drafted, a person puts version 1 in force, run r1 starts on it, a person puts version 2 in force, and r1's next step reads version 2, so one run follows two instructions |
| WorkInstruction-agentapproves.cfg | only a person approves | `OnlyAPersonApproves` breaks in 2 steps: a model drafts version 1 and puts it in force, so a model decided what every later run does |

The rules: `OnlyAPersonApproves`, `OneTextPerRun` and `OneInForce`.

Not modelled: retiring a superseded version while a run still pins it (that is [RunVersion](../run-lifecycle/RunVersion.tla)'s `rv-noguard`), and an instruction no step uses (a static check, not a lifecycle).

## Where the code holds each action today

- `Start`'s pin leans on the program version: [`versionOf` in run.ts](../../../../../packages/naive/src/engine/program/run.ts#L152-L162) hashes the whole program, its prompts, questions and titles and the text of its functions included, and a run records the version it started on, so a prompt is pinned with its program.
- A prompt is a work instruction of a worker or person step today: [`Prompt` in program.ts](../../../../../packages/naive/src/engine/program/program.ts#L186-L187) keeps its id and text beside the task that sends it.

Not built: the work instruction as its own node kind, its approval act, and the check that every instruction is used by a step (owner F-master). Today a prompt changes only by a pull request, which a person's merge rule covers.

Run with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/work-instruction <cfg>`.

# Goals model

Up: [the master design](../../../README.md)

One goal of a system and what Essence may say of it, worked out on every read and never stored (EE-805). The page is [the goals of a system](../../../../../packages/daedalus/src/essence/goals.ts), and the four `Tie` constants are the four rules: a yes counts only for the words it was given to, a part serves only the wording it named, an objective counts only under the goal, target and date it was agreed for, and a reading counts only for the objective it was taken for. The page is [what a build is](../../../../../packages/daedalus/src/essence/README.md), and a goal is one more alpha of it.

| Config | Result |
|---|---|
| [`design.cfg`](design.cfg) | holds: a yes counts only for the words it was given to, a part serves only the wording it named, an objective counts only under its goal, target and date, and a reading counts only for its objective |
| [`noagreement.cfg`](noagreement.cfg) | breaks: a yes to other words still says Agreed, so a goal is agreed that nobody agreed to |
| [`noservice.cfg`](noservice.cfg) | breaks: a part that served other words still says Served, so a goal is served that nothing serves |
| [`noreading.cfg`](noreading.cfg) | breaks: a reading for an earlier objective still says Achieved, so a goal is achieved that no reading met |
| [`noobjective.cfg`](noobjective.cfg) | breaks: an objective under another goal still says Measurable, so a goal is measurable that no objective runs under it |

Run one with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/goals design.cfg`.

The model holds one goal, up to two wordings, and an objective that may pass its date. It leaves out the vision, the several goals, and the parts beyond build records, which the code holds separately.

| Action | Code |
|---|---|
| `SomeoneWritesTheGoal` | [the digest of a goal's words](../../../../../packages/daedalus/src/essence/goals.ts#L39) |
| `APersonAgrees` | [a person's yes counts only for the words it was given to](../../../../../packages/daedalus/src/essence/goals.ts#L61) |
| `SomeoneSetsAnObjective` | [an objective's yes counts only under its goal, target and date](../../../../../packages/daedalus/src/essence/goals.ts#L43) |
| `AReadingIsTaken` | [a reading counts only for the objective it was taken for](../../../../../packages/daedalus/src/essence/goals.ts#L73) |
| `TheDatePasses` | [an objective still runs until its date passes](../../../../../packages/daedalus/src/essence/goals.ts#L50) |
| `APartNamesTheGoal`, `ThePartIsRemoved` | [a part serves only the wording it named](../../../../../packages/daedalus/src/essence/goals.ts#L68) |

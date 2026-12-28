# subject-question

Up: [the master design](../../../README.md)

The loop in ask mode, for a program that runs once for each subject ([one run per subject](../../one-run-per-subject.md), rule PS-10). A person is asked before anything starts. Many subjects fall due at once, so one question names them all, and the answer acts once on each subject it names. Each constant names one guard a config leaves out.

| Config | Guard left out | Result |
|---|---|---|
| sq-design.cfg | none | holds: `OneQuestion`, `OnlyWhatWasRead` and `NoneForgotten` in 935 distinct states |
| sq-each.cfg | one question for all that is due | `OneQuestion` breaks in 4 steps: two subjects fall due and the person has two cards |
| sq-joins.cfg | what a question names is fixed when it is filed | `OnlyWhatWasRead` breaks in 5 steps: a subject joins after the person read the question, and the answer starts it |
| sq-unkeyed.cfg | a question names the subject's occurrence | `OnlyWhatWasRead` breaks in 7 steps: a subject falls due again, and the old yes starts it unasked |

Not modelled: the retry of a failed run, and the modes that ask nobody.

Run one config with `node packages/daedalus/scripts/tla.ts docs/master/B15-programs/models/subject-question sq-design.cfg`.

## Where the code holds each action

- `FallDue`, one occurrence each time: [`askId` in loop.ts](../../../../../packages/naive/src/engine/loop.ts#L169-L172) names a subject with the run it follows.
- `Ask`, one question at a time: [`plan` in loop.ts](../../../../../packages/naive/src/engine/loop.ts#L214-L215) waits while a question of the program is open and does not name the subject.
- The names a question is fixed with: [`questionId` in loop.ts](../../../../../packages/naive/src/engine/loop.ts#L179-L180) is made from the occurrences it names.
- `Answer` and `Act`: [`askedAbout` in loop.ts](../../../../../packages/naive/src/engine/loop.ts#L183-L186) finds the question that names this occurrence and no other.
- `End`: [`occurrenceRuns` in loop.ts](../../../../../packages/naive/src/engine/loop.ts#L241-L244) reads from the run log that an occurrence is settled, so its answer does not act again.

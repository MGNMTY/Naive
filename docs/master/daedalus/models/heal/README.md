# heal

Up: [the master design](../../../README.md)

The model of the healing and learning loop ([Healing and learning](../../healing-and-learning/README.md), EE-494). One failed required check on one head, the lesson for its class, and the learner. A check fails on a pull request or on main; a rule classifies it (escalate on main, one re-run when the lesson is flaky, the fixer when the lesson's rule names one, else a model's patch); the patch is verified by running the failing check; the healer applies it only to the head it verified. Anyone may push meanwhile. The learner writes a lesson into a skill line once seen, encodes it as an advisory rule once seen twice, and adds a fixer once the rule exists; only a person makes a rule required.

| Config | Result |
|---|---|
| design.cfg | holds: `NeverOnMain`, `NeverJudges`, `VerifiedFirst`, `OneRerun`, `NeverStale`, `CodeFirst` and `PersonPromotes` in 3,603 distinct states |
| unverified.cfg | breaks `VerifiedFirst`: a check fails, is classified, a patch is written and applied before the failing check runs on it |
| frozen.cfg | breaks `NeverJudges`: a model's patch edits a frozen test, passes, and is applied |
| rerunloop.cfg | breaks `OneRerun`: a flaky check is re-run, fails, and is re-run again |
| modelfirst.cfg | breaks `CodeFirst`: a lesson seen twice is encoded and gets a fixer, and the next failure still goes to a model |
| stale.cfg | breaks `NeverStale`: a patch is verified, someone else pushes, and the patch is applied to the new head it never ran on |
| agentpromotes.cfg | breaks `PersonPromotes`: an agent makes an encoded rule required |

So the healer's push names the head it judged and the forge refuses it when the branch moved, the same pin the ship steward uses when it merges. Today the nearest code is the PR watchdog's re-run cap, [`MAX_ATTEMPTS` and `DUPLICATE_ATTEMPTS`](../../../../../packages/daedalus/scripts/ship/pr-watchdog.ts#L35-L38); no healer or learner is built.

Run with `java -cp tla2tools.jar tlc2.TLC -config <cfg> Heal.tla`, or `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/heal <cfg>`.

# Before a push model

Up: [the master design](../../../README.md)

When a commit may go up to a pull request (EE-763). The author changes the commit and the pull request's text, and another pull request may open meanwhile and ask for an answer. The code is [`before-push.ts`](../../../../../packages/daedalus/scripts/ship/before-push.ts).

| Config | Result |
|---|---|
| [`design.cfg`](design.cfg) | holds: a ready pull request holds only a commit and a text that passed, against the pull requests open at the push |
| [`anycommit.cfg`](anycommit.cfg) | breaks: a pass that is not tied to its commit lets a later commit up |
| [`anytext.cfg`](anytext.cfg) | breaks: the text is changed after the pass, and the verifier reads a text nobody read |
| [`oldanswer.cfg`](oldanswer.cfg) | breaks: another pull request opens after the pass, and its question goes up unanswered |
| [`nohook.cfg`](nohook.cfg) | breaks: a plain `git push` goes up with no pass |

Run one with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/before-push design.cfg`.

[`BeforePush.tla`](BeforePush.tla) is stricter than the code in one place. It asks again at every push, and the hook on a plain `git push` accepts a pass up to half an hour old. A pull request that opens inside that half hour is caught by GitHub's own check. It also leaves out what a pass rests on: after one full run, a repeat for a small repair or a clean join runs fewer steps, and gives its own commit a pass ([EE-779](../../../../decisions/EE-779.json)). The model leaves out a pull request opened ready, or marked ready by hand, on a head that never passed.

| Action | Code |
|---|---|
| `Pass` | [the gates](../../../../../packages/daedalus/scripts/ship/before-push.ts#L323-L331) and [the reader's answer](../../../../../packages/daedalus/scripts/ship/before-push.ts#L335-L345) |
| `Holds` | [what the hook asks](../../../../../packages/daedalus/scripts/ship/before-push.ts#L129-L135) |
| `Push` | [the text, then the commit](../../../../../packages/daedalus/scripts/ship/before-push.ts#L348-L349) |

# Commit gate model

Up: [the master design](../../../README.md)

When code may be committed, and when it may land (EE-787). The page is [the commit gate](../../../D11-build-readiness/commit-gate.md), and the code is [`preflight.ts`](../../../../../packages/daedalus/scripts/preflight.ts) and [`diff-coverage.ts`](../../../../../packages/daedalus/src/testing/diff-coverage.ts).

| Config | Result |
|---|---|
| [`design.cfg`](design.cfg) | holds: no commit has code without a rule, and what landed was run by a test that holds a rule |
| [`nohook.cfg`](nohook.cfg) | breaks: the author commits code before any rule covers it |
| [`loadedonly.cfg`](loadedonly.cfg) | breaks: a test loads the file, never calls the function, and the change lands |
| [`unnamed.cfg`](unnamed.cfg) | breaks: a test that names no rule ran the function, and the change lands |

Run one with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/commit-gate design.cfg`.

The model holds one change, one file and one function. It leaves out a commit made with git's hooks turned off. The preflight asks for the rule again on the pull request.

| Action | Code |
|---|---|
| `Commit` | [what is staged, as a commit](../../../../../packages/daedalus/scripts/preflight.ts#L770-L775) and [what git is told](../../../../../packages/daedalus/scripts/preflight.ts#L854-L861) |
| `Land` | [which functions a rule's test ran](../../../../../packages/daedalus/scripts/preflight.ts#L307-L313) |

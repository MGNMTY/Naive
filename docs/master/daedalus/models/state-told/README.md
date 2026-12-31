# State told model

Up: [the master design](../../../README.md)

Who is told where a build stands, from the first push to two nights after it landed (EE-796). The page is [what a build is after ready](../../../D11-build-readiness/after-ready.md#2-what-a-build-is-after-ready), and the code is [`essence-told.ts`](../../../../../packages/daedalus/scripts/essence-told.ts) and [`history.ts`](../../../../../packages/daedalus/src/essence/history.ts).

| Config | Result |
|---|---|
| [`design.cfg`](design.cfg) | holds: telling stops nothing, what landed is told, and two copies of the repository give one history |
| [`stops.cfg`](stops.cfg) | breaks: the state of a good change can't be worked out, and the change is refused for it |
| [`onlyopen.cfg`](onlyopen.cfg) | breaks: only open changes are told, so two nights after it landed nobody has been told where the build stands |
| [`ownlog.cfg`](ownlog.cfg) | breaks: each copy writes its own log, and the copy that asked once knows less than the one that asked twice |

Run one with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/state-told design.cfg`.

The model holds one change, up to three moves, and two copies of the repository. One night may be missed. It leaves out what each state is, which [the build's four things](../../../../../packages/daedalus/src/essence/README.md) decide.

| Action | Code |
|---|---|
| `Judge` | [a telling that says why instead of failing](../../../../../packages/daedalus/scripts/essence-told.ts#L68-L73), started by [the preflight after its verdict](../../../../../packages/daedalus/scripts/preflight.ts#L892-L893) |
| `Night` | [what landed in the last two days](../../../../../packages/daedalus/scripts/essence-told.ts#L52-L65), started by [the health run](../../../../../packages/daedalus/src/testing/cli.ts) |
| `Ask` | [what GitHub kept](../../../../../packages/daedalus/src/essence/history.ts#L83-L101), [each moment in it](../../../../../packages/daedalus/src/essence/history.ts#L26-L41) and [the changes of state](../../../../../packages/daedalus/src/essence/history.ts#L54-L61) |
| `Push`, `Land` | outside the code: a builder, and the merge queue |

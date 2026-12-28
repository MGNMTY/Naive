# Quotes model

Up: [the master design](../../../README.md)

A verdict that waits for the quotes (EE-661). The verifier agent and the second Claude's comment run side by side on one head, and either may come first. The code is [`settle-quotes.sh`](../../../../../packages/daedalus/scripts/ship/settle-quotes.sh), called by both workflows.

| Config | Result |
|---|---|
| [`design.cfg`](design.cfg) | holds: a verdict never passes on quotes nobody compared, and it ends as the last comparison says |
| [`readfirst.cfg`](readfirst.cfg) | breaks: the agent looks for the quotes before it says that it waits, the comment lands in between, and the verdict waits for ever |
| [`norecheck.cfg`](norecheck.cfg) | breaks: a second comparison lands between the read and the write, and the verdict keeps the first one's answer |

Run one with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/quotes design.cfg`. [`Quotes.tla`](Quotes.tla) leaves out a job that is stopped halfway.

| Action | Code |
|---|---|
| `Answer` | [the verdict that waits, then the settling](../../../../../.github/workflows/verifier-agent.yml#L181-L186) |
| `Post`, `Check` | [the comment's status, then the settling](../../../../../.github/workflows/verifier.yml#L94-L96) and [the verdict it may touch](../../../../../packages/daedalus/scripts/ship/settle-quotes.sh#L16-L19) |
| `Look`, `Write` | [read, write, and read again](../../../../../packages/daedalus/scripts/ship/settle-quotes.sh#L20-L27) |

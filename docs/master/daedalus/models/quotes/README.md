# Quotes model

Up: [the master design](../../../README.md)

A verdict that waits for the quotes (EE-661). The verifier agent and the second Claude's comment run side by side on one head, and either may come first. The code is [`settle-quotes.sh`](../../../../../packages/daedalus/scripts/ship/settle-quotes.sh), called by both workflows.

| Config | Result |
|---|---|
| [`design.cfg`](design.cfg) | holds: a verdict never passes on quotes nobody compared, and it ends as the last comparison says |
| [`readfirst.cfg`](readfirst.cfg) | breaks: the agent looks for the quotes before it says that it waits, the comment lands in between, and the verdict waits for ever |
| [`lateread.cfg`](lateread.cfg) | breaks: a job reads GitHub's list before its own write shows there, finds nothing to do and ends, and the verdict waits for ever |
| [`norecheck.cfg`](norecheck.cfg) | breaks: a second comparison lands between the read and the write, and the verdict keeps the first one's answer |

Run one with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/quotes design.cfg`. [`Quotes.tla`](Quotes.tla) leaves out a job that is stopped halfway, a verifier that answers twice on one head, and a write that takes longer to show than the 25 seconds the script looks for.

| Action | Code |
|---|---|
| `Answer` | [the verdict that waits, then the settling](../../../../../.github/workflows/verifier-agent.yml#L181-L186) |
| `Post` | [the comment's status, then the settling](../../../../../.github/workflows/verifier.yml#L94-L96) |
| `Look`, `Write` | [read both, write, and read again until nothing moves](../../../../../packages/daedalus/scripts/ship/settle-quotes.sh#L21-L41), and [the verdict it may touch](../../../../../packages/daedalus/scripts/ship/settle-quotes.sh#L27-L34) |

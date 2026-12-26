# Close a bug

A founder files a bug, an agent says it is fixed, and the bug stays open until the founder says yes.

## Sub-features

- `held`: an agent's own bug, and an agent's word that a bug is fixed, are each kept as a draft (EE-585).
- `accepted`: the founder accepts the draft, and the bug is fixed.

## How to get to it (user POV)

- Pipe the bug into `naive product/bugs/<id> write --input - --as person --by <name>`.
- Type `naive bugs` to see every open bug.
- Type `naive accept product/bugs/<id> --by <name>` to say yes to what an agent proposed.

## Driving it with run-use.ts

Preconditions: none. The play makes its own business.

- **Play it.** `node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/close-a-bug.use.ts`. Exit 0.
- **End state.** The bug reads `fixed`, and only after the founder's yes.

## Gotchas

- `naive bugs` exits 0 while a bug is open. Read its first line, not its exit code.
- The agent is a name on the command (`--as products-agent`). No AI model runs in this play.

# Start a business

A founder makes a new business from one command and sees where it stands and what it needs first.

## Sub-features

- `new-default`: the recommended defaults, with no questions.
- `new-asked`: the same command without `--yes` asks its questions at the terminal.
- `position`: where the business stands and what unlocks the next part.

## How to get to it (user POV)

- Type `naive new <name>`.
- Type `naive position` inside the business.

## Driving it with run-use.ts

Preconditions: none.

- **Play it.** `node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/start-a-business.use.ts`. Exit 0, and every step reads "As it should be".
- **End state.** `naive position` says `Discovery (phase 1 of 5)` in the business that was just made.

`new-asked` has no play yet.

## Gotchas

- A folder that already has files is refused, so a second play needs a new folder. The runner gives it one.
- The founder is called `Founder` unless `--name` says otherwise, and that is the name every `--by` takes.

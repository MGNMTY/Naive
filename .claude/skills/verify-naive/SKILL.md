---
name: verify-naive
description: Use Naive the way a founder does and keep the recording. Reach for it before a change to what a business does is merged, before a design starts, when a screen, command, question or stored row has to be seen working, or when somebody asks "does it really work?".
---

# Verify Naive

It plays a founder: types commands, answers questions, opens pages, reads rows in Postgres, and kills the program halfway. What it saw is written to a recording that a person can read. Passing tests are not that proof.

The surface is the `naive` command. A page and the rows in Postgres are played too, once there is something to serve or read.

## Launch

There is nothing to keep running. Each play starts from an empty folder, and from an empty Postgres when it reads rows, and both are gone when it ends.

```
npm install     # once, at the root of the checkout, about 25 seconds
```

A play makes its own business with `naive new magnanimity --yes --skip-install`. Without `--skip-install` the same step takes about 50 seconds, because it installs the framework from npm.

## Doctor

```
node packages/naive/src/interfaces/cli/naive.ts info
```

It prints the version, the folder it runs from and the Node version. The folder has to be the checkout you are judging. It reads and changes nothing. A step with a page needs Chrome or Chromium, one with a row needs Postgres and `psql` installed, and one with an answer needs the `script` command of Linux.

## Drive

```
node packages/daedalus/src/groundwork/run-use.ts <file>.use.ts           # play it and print it
node packages/daedalus/src/groundwork/run-use.ts <file>.use.ts --write   # and keep the recording beside it
```

Exit 0: every step showed what it should. 1: a step did not, which is what a play does before the thing is built. 2: it could not be played.

A use is a list of steps (`packages/daedalus/src/groundwork/use.ts`):

| Step | What the founder does |
|---|---|
| `Type` | types a command; with `answers`, at a real terminal, each typed when its question appears |
| `Open` | opens a page, fills fields by their label and presses buttons by their name; a picture is kept |
| `Row` | reads what Postgres holds |
| `Kill` | the program dies with SIGKILL once it printed some words, or once a row is there |

`keep` holds on to a part of what was printed, such as the code beside a question, and a later step says `{name}`.

Start from the [feature map](./features/README.md). For a new feature, write its use before the design, in the folder the feature will live in.
A use inside `packages/naive` is plain data and imports nothing of the build kit (EE-420). The runner checks its shape when it loads it, and refuses a misspelled field by name.

## Evidence

`--write` leaves `<name>.recording.json`, `<name>.recording.md` and one PNG for each page beside the use. Commit them with the change. A recording says which commit it ran on.

- Take the path a founder takes: the command, the question, the page. Never call a function of ours or write a record by hand to get there.
- Look twice: at what the step printed, and at what is there afterwards, from another command or a row.
- Never loosen `sees` so that a step passes. A step that fails is a finding.
- A test person is called one. No real person's name, address or number, and no real mail: this repository is public.
- No money, no publishing, and no database but the one the play starts.

## Cleanup

The play stops its own Postgres and removes its folders, also when it fails. The recording stays. If a play itself was killed, its folders are left in the temporary folder as `use-*`; stop a Postgres with `pg_ctl -D <that folder>/data stop` before removing one, and never kill by process name.

## Helpers

- `packages/daedalus/src/groundwork/run-use.ts`: plays a use.
- `packages/daedalus/src/groundwork/fresh-postgres.ts`: the empty Postgres a play gets. The runner calls it.

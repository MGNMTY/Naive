# Groundwork: what must be there before a design

A design is code that runs, and four things come before it (EE-557).
[`check-groundwork.ts`](../checks/check-groundwork.ts) refuses a design that lacks one, and names it.

| What | The rule | Where it comes from |
|---|---|---|
| A finish line | A command that was run before the design and failed. One that already passed, or could not start, does not count. | `--before` runs it |
| Every layer | The layers its code lives in, and those it reaches through an import, are among those it says it touches. | [`layer-paths.json`](../checks/layer-paths.json) |
| Earlier decisions | Each decision its words come near is answered. One that no longer holds is replaced by a decision in force. | `--before` finds them |
| A recorded use | Somebody used it as the person it is for, by hand in each layer: typed a command, opened a page, read a row, killed it halfway. | `run-use.ts --write` |

It also refuses a design with no running code: every file the design names exists, and one of its proofs can run today.

```mermaid
flowchart LR
  use["name.use.ts: what the person does"] -->|"run-use.ts --write"| rec["name.recording.json: fails today"]
  shape["Real types, empty bodies"] --> design["name.design.ts"]
  rec --> design
  design -->|"check-groundwork.ts --before"| before["name.before.json: the finish line failed, the decisions it comes near"]
  before --> check{"check-groundwork.ts"}
  design --> check
  check -->|"names what is missing"| design
  check -->|"nothing is missing"| person["A person agrees, then the page is written"]
```

## When a build is finished

A use is recorded before the build and fails then, so a failing recording refuses no pull request.
What it stops is the word finished: on the roadmap, no item is done while the recorded use of a build it lists fails ([EE-589](../../../../docs/decisions/EE-589.json), [the Roadmap state view](../../../../docs/master/D12-roadmap-state/README.md)).
A recorded use is somebody doing, step by step, what the thing is for, as the person it is for.
`usesAt` in [`roadmap-state.ts`](../../scripts/roadmap-state.ts) reads every `*.recording.json` in the folder of the design a build names.
`check-groundwork.ts` refuses a design that names a recording kept anywhere else.
A design with no recording beside it counts as failing, because nobody has shown it is used, and a build that names no design is not held.
Play the use again with `run-use.ts --write` once the thing is built, and commit the recording.
It reads what the recording says, so it can't tell a recording played before a later change from a fresh one: the commit it was played at is in it.

## Commands

- `node packages/daedalus/src/checks/check-groundwork.ts` checks every design under `packages/` and every view. A file name after it checks one design.
- `node packages/daedalus/src/groundwork/run-use.ts` with a `.use.ts` file plays it. How to write one: [verify-naive](../../../../.claude/skills/verify-naive/SKILL.md).

## What it does not prove

- The earlier decisions are found from the design's statements with BM25, and the fifteen nearest have to be answered. It can miss one: [`decisions-before.ts`](./decisions-before.ts) says how often it did.
- It does not judge whether an answer is right, or whether the steps of a use are the ones a real person takes. A person and the verifier read those.
- [`groundwork.json`](../checks/groundwork.json) lists the views that had no running code when the rule began. The list only shrinks. A change to a listed view is not caught here; [check-draft](../checks/check-draft.ts) catches it when it is run on the changed page.

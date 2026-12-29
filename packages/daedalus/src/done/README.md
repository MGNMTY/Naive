# done

Up: [daedalus](../../README.md)

## What this is

One command that says whether each of the eleven items agreed on 2026-12-25 is really done. Nobody types a status. An item is done when its commands hold on the repository as it is, and when each command fails and names the cause after every change it must refuse. A proof that ran only against a stand-in for an outside service does not count. A change is made on a throwaway copy by the corpus runner (EE-359). The same command runs every check of the [rule registry](../../../../docs/master/daedalus/rule-registry/README.md) and names the tests and checks nothing runs.

## Where things are

| Path | Holds |
|---|---|
| [`items.ts`](./items.ts) | The eleven items as data. The type has no way to write a proof without a change it must refuse |
| [`prove.ts`](./prove.ts) | Runs an item's proofs and says how each run came out |
| [`unrun.ts`](./unrun.ts) | Finds the tests and checks that no step, workflow, import or corpus case starts, the rules whose command runs another file, and the rules that have no check of their own yet |
| [`thread-load.ts`](./thread-load.ts) | Reads what a new thread is sent before anybody types, at no cost. It cannot see the account's own skills, so it never says "nothing extra" without a request saved from a hosted thread |
| [`cli.ts`](./cli.ts), [`open.json`](./open.json) | The command, and what is still open. The list may only shrink (EE-409) |
| [`stand-ins.ts`](./stand-ins.ts) | Each item finished in miniature, and a fake of each that looks finished |
| [`done-test.ts`](./done-test.ts), [`unrun-test.ts`](./unrun-test.ts) | Each finished item is accepted and each fake refused |
| [`every-layer.ts`](./every-layer.ts) | Refuses a design of the whole Naive platform that leaves out a layer of the shape, or has one no connection reaches |
| [`rows-test.ts`](./rows-test.ts) | Holds the rows that read the design check to what that check really prints |
| [`report-test.ts`](./report-test.ts) | Holds what the report says of the repository's own checks: none is called failing where it has nothing to judge |

## Run and test

- `node packages/daedalus/src/done/cli.ts`: the whole report. It starts with a few lines to give a person word for word, and the first of them say what is waiting on somebody. It exits 1 while anything is open.
- `node packages/daedalus/src/done/cli.ts --item 6`: one item, with every run.
- `node packages/daedalus/src/done/cli.ts --check`: what `node test.ts` and CI hold. It fails when a finished item breaks and when a new test or check is run by nothing.
- `node packages/daedalus/src/done/cli.ts --fix`: takes what is finished off `open.json`. It never adds a line.
- `node test.ts` runs the four tests.

## How it connects

- Called by: [`test.ts`](../../../../test.ts) and the rule `daedalus:done` in [`registry.ts`](../rules/registry.ts).
- Calls: [`runner.ts`](../testing/runner.ts) for each throwaway copy and [`dispatch.ts`](../rules/dispatch.ts) for each rule.
- Items 8 and 9 ask [`roadmap-state.ts --requirements`](../../../../docs/master/D12-roadmap-state/requirements.md), which works out each requirement's state from recorded runs (EE-558). Item 8 is off the open list since that command landed.
- Limit: a proof is as strong as the changes it lists. A command written to answer only those changes would pass, so a new way to look done is answered with a new change in `items.ts`.

# Implementation research

Up: [Daedalus](../../README.md)

## What this is

How a thing is best built, researched before a person agrees to its design, and our own code run against it (EE-517). It serves [the build method as a program](../../../../docs/master/daedalus/build-method-program/README.md). The instruction a researcher follows is [concept-family](../../work-instructions/concept-family.md).

## Where things are

| Path | Holds |
|---|---|
| [`practice.ts`](./practice.ts) | The shape of a source, a practice and a view's research, the rules that hold a design back, and the table a view shows. Pure. |
| [`check-practices.ts`](./check-practices.ts) | Imports every `*.practices.ts` module under `packages/`, runs each practice against our code, and fails on any finding. |
| [`practices.json`](./practices.json) | The views with no research yet, by name. It may only shrink. |
| [`practice-test.ts`](./practice-test.ts) | Each rule broken once on a copy. |

## Write a research module

Put `<subject>.practices.ts` beside the code it runs and export `research`: the view, the concept family and its practices. Each practice says the rule, names its sources, and has an `ours` function that runs our code and returns what it saw. A broken practice carries one of three answers: `Fix` with the test or model that proves the fix, `Deliberate` with the decision that chose it, or `Experiment` with a question only running code can settle, which holds the design back until it is settled.

## Run and test

- `node packages/daedalus/src/research/check-practices.ts` runs every module and names each finding.
- `node packages/daedalus/src/research/check-practices.ts --table <view>` prints the table for the view's Standards section.
- `node --test packages/daedalus/src/research/practice-test.ts` runs the test.

The check does not prove that the practices are the right ones, or that a source says what a module claims. The independent verifier reads that.

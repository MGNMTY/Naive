# test

Up: [naive](../README.md)

## What this is

Fixtures, not nodes of any business's graph.

Fixtures and data the tests read: the verification cases for the lints and playbooks, the golden benchmarks and the evals.

## Where things are

| Path | Holds |
|---|---|
| [`naive-with-daedalus-test.ts`](./naive-with-daedalus-test.ts) | The kind registry over both products, with Daedalus on and off. It lives here because Daedalus may not import Naive. |
| [`benchmarks/`](./benchmarks) | Golden decision benchmarks, Jev against a reasoning model. |
| [`evals/`](./evals) | The eval definitions the harness runs. |
| [`fixtures/workflows/`](./fixtures/workflows/README.md) | Frozen copies of old function workflows, read only by the observed runner's tests. |
| [`verification/`](./verification) | One folder of cases per lint and playbook. |

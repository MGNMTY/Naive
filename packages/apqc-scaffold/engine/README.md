# engine

Up: [apqc-scaffold](../README.md)

## What this is

`@naive/engine`, the framework package of the APQC 1.1.1 scaffold. It holds the record schemas, the catalog, the checker (C1 to C45), the three write gates and the Effect services a venture imports as `@naive/engine/*`. It does not import a venture. Process order and the Discovery exit list are computed in [`graph.ts`](./graph.ts). The Effect types of 1.1.1 are in [`effect/one-one-one.ts`](./effect/one-one-one.ts).

## Where things are

| Path | Holds |
|---|---|
| [`conventions.ts`](./conventions.ts) | Fixed folder names, reserved file names, and what a venture may import. |
| [`effect/`](./effect/README.md) | Effect services, the proxy, writers, schemas, adapters, render and refusals. |
| [`catalog/`](./catalog/README.md) | Versioned catalog records and one `template.ts` per kind. |
| [`functions/`](./functions) | Record schemas under the PCF folders that own them. |
| [`graph.ts`](./graph.ts) | Start and seal edges, the ready set, and the derived Discovery exit list. |
| [`tools/check.ts`](./tools/check.ts) | The checker. |
| [`tools/prove_checker.py`](./tools/prove_checker.py) | One break per rule, plus the controls. |
| [`tools/prove_runtime.ts`](./tools/prove_runtime.ts) | Templates, proxy, spans, render, route and refusals. |
| [`tools/ready-set.ts`](./tools/ready-set.ts) | Prints the Nike ready set and the derived exit rows. |
| [`tools/compile_gate.ts`](./tools/compile_gate.ts) | The compiler gate. Illegal writes and undeclared reads are `@ts-expect-error`. |

## Run and test

- `npm run check -w @naive/engine` prints `PASS C1` through `C45` on Acme.
- `npm run prove-checker -w @naive/engine` prints the break tally.
- `npm run prove-runtime -w @naive/engine` prints `RUNTIME PASS`.
- `npm run ready-set -w @naive/engine` prints `READY-SET PASS`.
- `npm run typecheck -w @naive/engine` is `tsc -p tsconfig.json`.
- Naive's own checks read this package too: the type gate, ESLint, the layer, stack and boundary rules, the Effect foundation baseline and graph coverage. See [apqc-scaffold](../README.md).

## How it connects

- Called by: [`venture/acme`](../venture/acme/README.md), through `@naive/engine/*`.
- Calls: `effect` and `@effect/opentelemetry` at 4.2.1.
- The venture tree the checker reads is the sibling folder `venture/`.

# apqc-scaffold

Up: [packages](../README.md)

## What this is

The APQC 1.1.1 venture scaffold, landed as two workspace packages inside the Naive monorepo. `@naive/engine` is the framework: conventions, the checker, the proxy and write gates, the renderers, the catalog and the Effect services. `@ventures/acme` is one example venture. The venture depends on the framework. The framework does not depend on the venture.

The design is [SCAFFOLD_1_1_1_2026-12-12.md](../../docs/design/SCAFFOLD_1_1_1_2026-12-12.md). Package names are the ones the checker rule C32 requires. Torian can change the folder names.

```mermaid
flowchart TD
  Monorepo[Naive monorepo] --> Engine["packages/apqc-scaffold/engine"]
  Monorepo --> Acme["packages/apqc-scaffold/venture/acme"]
  Acme -->|depends on| Engine
```

## Where things are

| Path | Holds |
|---|---|
| [`engine/`](./engine/README.md) | `@naive/engine`. Checker, proofs, catalog, Effect services. |
| [`venture/`](./venture/README.md) | Example ventures. Acme is the one shipped here. |

## Run and test

From the repository root, after `npm install`:

- `npm run typecheck -w @naive/engine` typechecks the framework.
- `npm run typecheck -w @ventures/acme` typechecks Acme.
- `npm run check -w @naive/engine` runs the checker. A pass prints `PASS C1` through `C45`.
- `npm run prove-checker -w @naive/engine` runs the break tests and prints the tally.
- `npm run prove-runtime -w @naive/engine` runs the runtime proofs. A pass prints `RUNTIME PASS`.
- `npm run ready-set -w @naive/engine` prints the Nike ready set and the derived Discovery exit list. A pass prints `READY-SET PASS`.

These scripts are the package's own checks. They are not steps of `node test.ts`, so a pull request that does not touch this folder does not run them.

## How it connects

- Called by: nothing in `packages/naive`. This scaffold does not change that package's behavior.
- Calls: `effect` 4.2.1 and `@effect/opentelemetry` 4.2.1, the versions the repository pins. Span processors come from `@opentelemetry/sdk-trace` 3.1.2, the range `@effect/opentelemetry` 4.2.1 peers. `SimpleSpanProcessor` and `BatchSpanProcessor` take `{ exporter }`.
- The root `package.json` lists the two workspaces. `npm pack` of `naive-framework` leaves this folder out.

The nine process inputs of 1.1.1 are labelled. The offering and the ICP are start, and the other seven are seal. Discovery's exit list is computed in `engine/graph.ts` and recorded in [DISCOVERY_EXIT_DERIVATION_2026-12-12.md](../../docs/design/DISCOVERY_EXIT_DERIVATION_2026-12-12.md). Which process group under PCF 3.0 owns brand assets is still open, so `icon.ts` and `opengraph-image.ts` are absent. `engine/tools/generate.py` reads pcf extracts this repository does not hold.

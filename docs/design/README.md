# Design

Up: [Naive](../../README.md)

## What this is

Dated designs, handoffs, and the reports of checked models. A dated design records what was true when it was written. The living docs are the READMEs, `AGENTS.md`, and each `SKILL.md`.

This index lists 26 files: 14 dated designs, 0 handoffs, and 12 model reports.

```mermaid
flowchart TD
  Index[docs/design index] --> Handoffs
  Index --> Dated[Dated designs by month]
  Index --> Models[Checked models]
```

## Where things are

### December 2026

- 2026-12-13 [The APQC scaffold on the graph machine](./APQC_SCAFFOLD_ON_THE_GRAPH_MACHINE_2026-12-13.md)
- 2026-12-13 [Concurrency and coordination](./CONCURRENCY_COORDINATION_2026-12-13.md)
- 2026-12-13 [The interface: decision queue, batches and plan view](./DECISION_QUEUE_INTERFACE_2026-12-13.md)
- 2026-12-13 [Initiative phases, raw sources and the event log](./PHASES_RAW_SOURCES_AND_OWNERSHIP_2026-12-13.md)
- 2026-12-12 [Discovery exit requirements, derived](./DISCOVERY_EXIT_DERIVATION_2026-12-12.md)
- 2026-12-12 [Effect types for 1.1.1](./EFFECT_TYPES_1_1_1_2026-12-12.md)
- 2026-12-12 [1.1.1 inputs, five steps](./INPUTS_1_1_1_2026-12-12.md)
- 2026-12-12 [Process dependencies](./PROCESS_DEPENDENCIES_2026-12-12.md)
- 2026-12-12 [1.1.1 scaffold: schema, empty instances, checker](./SCAFFOLD_1_1_1_2026-12-12.md)
- 2026-12-12 [Retired diagrams for the 1.1.1 scaffold](./retired/README.md)
- 2026-12-11 [APQC 1.1 pilot: element contracts, ports and the gap checker](./APQC_1_1_PILOT_2026-12-11.md)
- 2026-12-03 [Chart of accounts](./CHART_OF_ACCOUNTS_2026-12-03.md)

### November 2026

- 2026-11-30 [Build or integrate: which business systems Naive builds and which it connects](./BUILD_OR_INTEGRATE_2026-11-30.md)
- 2026-11-26 [Observed ventures in Naive: claims, relations, sources, cards, refresh and evals](./OBSERVED_VENTURES_2026-11-26.md)

### Checked models

- [Business](./models/audit-2026-12-06/business.report.md)
- [DocRung](./models/audit-2026-12-06/docrung.report.md)
- [Session](./models/headless-harness/report-Session.md)
- [Session](./models/headless-harness/report-SessionLose.md)
- [Session](./models/headless-harness/report-SessionNoDrain.md)
- [Recipe model](./models/recipe/README.md)
- [Recipe: TLC reports](./models/recipe/report.md)
- [Run](./models/workflows-as-effect/report-fixed.md)
- [Reason](./models/workflows-as-effect/report-reason.md)
- [RunPlus](./models/workflows-as-effect/report-runplus-nokey.md)
- [RunPlus](./models/workflows-as-effect/report-runplus.md)
- [Run](./models/workflows-as-effect/report-shipped.md)

## Run and test

- `node scripts/design-index.ts` rewrites this page from each file's title and date.
- `node scripts/design-index.ts --check` exits 1 when this page is not that render.

## How it connects

- Called by: a person regenerating the index after a design is added.
- Calls: nothing. The page is a list of links.

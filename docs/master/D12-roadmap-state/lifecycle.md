# D12. Lifecycle phases and V-Model exit gates

Up: [D12. Roadmap state](README.md)

## Release buckets vs lifecycle phases

Numeric `phase` in `plan.json` and item files is the **Release / Milestone** bucket (displayed as `Release <product> <n>. <title>` in `roadmap-state.ts` reports and critical-path output). The word "phase" in reports and critical-path views refers strictly to the system lifecycle phase (`lifecycle_phase`), mapped onto [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) technical processes ([groundwork and who runs it](../daedalus/groundwork-and-who-runs-it/README.md#lifecycle-phases-inception-elaboration-construction-transition)).

## Declared intent vs derived readiness

Each roadmap item may declare two structured fields validated by Effect Schema in `packages/daedalus/src/lifecycle-roadmap.ts`:

| Field | Values | Rule |
|---|---|---|
| `lifecycle_phase` | `inception`, `elaboration`, `construction`, `transition` | Declared intent on the item; changing it changes intent and requires a new `agreed_by`. Invalid values fail schema validation immediately. |
| `verification_level` | `unit`, `integration`, `system_verification`, `acceptance_validation` | V-Model exit gate ([testing and releases](../daedalus/testing-and-releases/README.md#verification-cadence-across-lifecycle-phases)). When omitted on an item that declares `lifecycle_phase`, it is derived from `LIFECYCLE_EXIT_GATES`. |

Existing items without `lifecycle_phase` or `verification_level` remain valid during migration, while any declared invalid value is rejected by `Item` schema decoding and `problems()`. Readiness and exit-gate status remain derived on every read, never stored.

## Consumer scaffolding and CLI

Daedalus ships the lifecycle schema, exit-gate defaults, critical-path renderer, and starter scaffolding in `packages/daedalus/src/lifecycle-roadmap.ts` and `packages/daedalus/scripts/roadmap-state.ts`:

- Initialize a starter Release 0 lifecycle roadmap (`inception` -> `elaboration` -> `construction` -> `transition`) in any repository with `node packages/daedalus/scripts/roadmap-state.ts --init-roadmap --product <id> --title <title> --agreed-by <id> [--root <dir>]` (backed by `createStarterRoadmapPlan` and idempotent `scaffoldRoadmap`).
- Render the Release -> Lifecycle Phase -> V-Model exit gate critical path with `node packages/daedalus/scripts/roadmap-state.ts --critical-path`.

## How Daedalus presents roadmap state

Torian asked on 2026-12-20 that Daedalus keep two reports apart, and each has its own work instruction:

- A **roadmap** is presented with [roadmap](../../../packages/daedalus/work-instructions/roadmap.md): a usability story and hero's journey anchored to the coda and the standard of completion. It reads the derived roadmap states and tells them as stages, saying what each stage unlocks for Torian, where the journey stands now, and which handoffs wait on him. Built (level 5) is not proven (level 7 by the founder in daily operation, level 9 by outside founders).
- A **critical path** is presented with [critical-path](../../../packages/daedalus/work-instructions/critical-path.md): the pull request execution playbook, measured in pull requests remaining (open vs not yet opened), sequential chain depth and concurrent width, with a milestone checkpoint, an exit condition and a checkpoint notification.

The `--critical-path` flag above groups Release buckets by lifecycle phase and V-Model exit gate. It is a derived view of the plan, and it does not replace the pull request playbook in the critical-path work instruction.

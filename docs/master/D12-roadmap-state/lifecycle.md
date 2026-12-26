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

## When an item reads done

A merged build shows that the build is finished. It does not show that the item needs no more builds. So the generated index ([the master roadmap](../roadmap/README.md)) reads an item as done only when every gate passes and the item says itself, in one of these ways, that its scope is built (EE-360, EE-418):

| The item says so by | What code checks |
|---|---|
| `closed_by` | It names a person's message or an EE id that agreed the whole scope is built. |
| `views`, with no `scope` text | Every view it finishes is done, with no open not-built line. |
| an answered `accepts`, with no `scope` text and no `builds` | The accepted output is all the item covers. |
| `milestone` | Everything it comes after is done and closed. |

An item with `scope` text needs `closed_by`, because code cannot read whether the text is built. Every other item that passes its gates reads `in progress`, with how many of its builds are merged. A phase that holds such an item reads `in progress` too, where it would read built, exit-unmet or done.

```mermaid
flowchart LR
  G{Every gate passes?} -- no --> S[The first gate it fails]
  G -- yes --> C{Does the item say its scope is built?}
  C -- no --> P[in progress, with its merged builds counted]
  C -- yes --> D[done]
```

- Only a person closes an item. An agent never writes `closed_by` without the message that agreed it, and an item with no `closed_by` is not done.
- Closing needs no new `agreed_by`. When a closed item later covers something else (its title, scope, views, designs, decisions or accepted output), `--check-plan` refuses it until `closed_by` is dropped or cites a new message.
- The gates do not change. What comes after an unclosed item still starts, and `roadmap-state.ts` prints `done, not closed` with what is missing. Its `--mermaid` chart and `--json` state still say `done` for it; the JSON carries `merged` and `unclosed` beside the state.

## Consumer scaffolding and CLI

Daedalus ships the lifecycle schema, exit-gate defaults, critical-path renderer, and starter scaffolding in `packages/daedalus/src/lifecycle-roadmap.ts` and `packages/daedalus/scripts/roadmap-state.ts`:

- Initialize a starter Release 0 lifecycle roadmap (`inception` -> `elaboration` -> `construction` -> `transition`) in any repository with `node packages/daedalus/scripts/roadmap-state.ts --init-roadmap --product <id> --title <title> --agreed-by <id> [--root <dir>]` (backed by `createStarterRoadmapPlan` and idempotent `scaffoldRoadmap`).
- Render the Release -> Lifecycle Phase -> V-Model exit gate critical path with `node packages/daedalus/scripts/roadmap-state.ts --critical-path`.

## How Daedalus presents roadmap state

Torian asked on 2026-12-20 that Daedalus keep two reports apart, and each has its own work instruction:

- A **roadmap** is presented with [roadmap](../../../packages/daedalus/skills/roadmap/SKILL.md): a usability story and hero's journey anchored to the coda and the standard of completion. It reads the derived roadmap states and tells them as stages, saying what each stage unlocks for Torian, where the journey stands now, and which handoffs wait on him. Built (level 5) is not proven (level 7 by the founder in daily operation, level 9 by outside founders).
- A **critical path** is presented with [critical-path](../../../packages/daedalus/skills/critical-path/SKILL.md): the pull request execution playbook, measured in pull requests remaining (open vs not yet opened), sequential chain depth and concurrent width, with a milestone checkpoint, an exit condition and a checkpoint notification.

The `--critical-path` flag above groups Release buckets by lifecycle phase and V-Model exit gate. It is a derived view of the plan, and it does not replace the pull request playbook in the critical-path work instruction.

## Runtime view: Torian asks where the roadmap stands

```mermaid
sequenceDiagram
  box A checkout of the repository (CI or a clone)
  participant C as packages/daedalus/scripts/roadmap-state.ts
  participant M as machine (roadmap-item kind)
  end
  box Repository main
  participant R as plan, item files, views, ledger, decisions, build records
  end
  C->>R: read the plan and the records it names
  C->>M: one node per item, view, ledger line and build
  M->>M: derive each item: first failing gate
  Note over M: B4 item: building (B15 does not read Implemented: yes); Strategy item: waiting (after B4)
  M-->>C: phases with item states and failing gates
  alt a view regresses (new not-built line)
    M->>M: next read derives built, not done, and later items show waiting
  end
```

End state: every read shows the true state, and no one edits status by hand.

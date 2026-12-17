# daedalus

Up: [packages](../README.md)

## What this is

Daedalus is the build kit (EE-359): the build-method extension of [C2.8 section 10](../../docs/master/C2-8-it-apqc-8-0/README.md#10-the-build-method-extension), bound to Effect in [D14](../../docs/master/D14-the-build-method-in-effect/README.md). It reads a repository as a stateful graph (EE-354). The views of the master design are the desired state, the folders are the actual state, and the difference is the plan. A business that builds software switches it on as an extension ([A5 section 6](../../docs/master/A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). The Naive platform bundles it in [`engine/extensions.ts`](../naive/src/engine/extensions.ts).

A module is a folder with a README.md or a `module.json`, and every top-level folder is one. The repository root is the graph itself, not a module. What may sit at the root outside the three zones is a fixed list, [`src/root.json`](./src/root.json): a listed folder and every folder below it is outside the graph, a root file the list does not name fails, and a listed entry that is gone fails until it comes off. The list may only shrink, and preflight refuses a change that adds to it. Every other folder is part of the nearest module above it. A module's `module.json` names the views it realizes and its zone: product (`packages/`), company (`company/`) or tools (`tools/`). A manifest that says `vendored` marks another project's source: every folder below it is part of that one module, however many READMEs the tree holds, so a vendored copy takes one manifest and none is written inside it ([`tools/repos/module.json`](../../tools/repos/module.json)).

## Where things are

| Path | Holds |
|---|---|
| [`module.json`](./module.json) | This package's own manifest: it realizes D14 and C2.8 in the product zone |
| [`readme-template.md`](./readme-template.md) | The README shape every folder of code follows, which `scaffold` writes and `packages/daedalus/src/checks/check-docs-claims.ts` holds a README to (EE-361) |
| [`src/manifest.ts`](./src/manifest.ts) | `ModuleManifest`, the Effect Schema of `module.json` (the views it realizes, its zone, and `vendored`), and each zone's folder |
| [`src/kinds.ts`](./src/kinds.ts) | The four derived kinds `daedalus:module`, `daedalus:view`, `daedalus:check` and `daedalus:standard`. Each is a pure rule over typed facts, and each `derive` reads those facts off its edges. The Lean mirror is [`Naive/ArchGraph.lean`](../naive/lean/Naive/ArchGraph.lean) |
| [`src/placement.ts`](./src/placement.ts) | The placement check. It walks git's file list (tracked and untracked files, less what git ignores) and never reads a hand-kept list of folders. It derives each module's state and fails on an orphan or a misplaced module that the shrink-only list does not name |
| [`src/deletions.ts`](./src/deletions.ts), [`src/deletions.json`](./src/deletions.json) | The deletions check (D11, EE-361). It reads every five-step entry a build record cites and fails on a `delete` line that still matches a file, unless the shrink-only list names it. An entry no build cites yet is a plan and is not read. A pull request that carries out a deletion lowers the list at its skeleton commit, so this check is its acceptance test |
| [`src/citations.ts`](./src/citations.ts), [`src/citations.json`](./src/citations.json) | The citation check (EE-403). Every `ref:<id>` link in `docs/master` names a standard or reference record that names the citing view (C1, C2), every view a record names links it (C3), and a citation the detector finds with no link is in the shrink-only list (C4). [The standards coverage view](../../docs/master/daedalus/standards-coverage/README.md) designs it; its acceptance test is [`src/citations-test.ts`](./src/citations-test.ts) |
| [`src/standard/coverage.ts`](./src/standard/coverage.ts), [`src/standard/coverage/`](./src/standard/coverage/iso-iec-ieee-15288.json), [`src/standard/coverage.json`](./src/standard/coverage.json) | The standards coverage check (EE-403) and its indexes. Each index lists a standard's elements, built from free sources while the text is not held; every element has a home or a set-aside reason, or is in the shrink-only list (K1 to K3), and a catalog record drops "Coverage unproven" only after a person signs the checked index off (K4). Its acceptance test is [`src/standard/coverage-test.ts`](./src/standard/coverage-test.ts) |
| [`src/root.ts`](./src/root.ts), [`src/root.json`](./src/root.json) | The root's fixed list (EE-354, EE-361) and its rules: which root folders sit outside the graph, which files may sit at the root, and what a change adds to the list |
| [`src/placement.json`](./src/placement.json) | Today's failing modules, each with its state. The list may only shrink. Roadmap step 8, the move into the three zones, drains it |
| [`src/graph.ts`](./src/graph.ts) | The architecture graph: an Effect `Graph` of the views and modules on the machine's node ids (`daedalus:view/D14`, `daedalus:module/packages/daedalus`), with `contains` and `realizes` edges (EE-188) |
| [`src/plan.ts`](./src/plan.ts) | `plan` lists every module whose state is short of `built`, with failing modules first. `scaffold` makes a module's README.md and `module.json` in its zone's folder. Running it twice changes nothing, and it refuses a path outside the zone's folder |
| [`src/extension.ts`](./src/extension.ts) | `DAEDALUS`, the one `Extension.make` definition: its four kinds, its check and its two programs, all named `daedalus:<id>`. It realizes APQC 8.5.2 to 8.5.4 |
| [`src/testing/`](./src/testing/README.md) | The testing phase (EE-359): the canary corpus runner, the scheduled health run, the release pin, and [`src/testing/kit.ts`](./src/testing/kit.ts), which says whether a pull request's check runs from the pinned release or from the branch under test (EE-371). Its cases live in [`corpus/`](./corpus/) |
| [`src/checks/`](./src/checks/) | The checks that judge this repository (EE-359, EE-361): our decision ledger ([`check-decisions.ts`](./src/checks/check-decisions.ts), with the shrink-only [`decision-enforcers.json`](./src/checks/decision-enforcers.json)), our master design ([`check-design-docs.ts`](./src/checks/check-design-docs.ts) and the gates it runs, [`check-view-header.ts`](./src/checks/check-view-header.ts), [`check-view-sections.ts`](./src/checks/check-view-sections.ts), [`check-gap-table.ts`](./src/checks/check-gap-table.ts), [`kind-contract.ts`](./src/checks/kind-contract.ts), with [`design-docs.json`](./src/checks/design-docs.json), [`view-sections.json`](./src/checks/view-sections.json) and [`gap-table.json`](./src/checks/gap-table.json)), our docs ([`check-docs-claims.ts`](./src/checks/check-docs-claims.ts) and [`doc-pins.ts`](./src/checks/doc-pins.ts)), our debt ledgers ([`check-not-built.ts`](./src/checks/check-not-built.ts), [`check-ledger-shape.ts`](./src/checks/check-ledger-shape.ts)) and our own source ([`check-effect-foundation.ts`](./src/checks/check-effect-foundation.ts) with [`effect-foundation.json`](./src/checks/effect-foundation.json)), each with its test beside it. A check the product runs stays in the product, because the product never imports the build kit (EE-353) |
| [`src/kinds-test.ts`](./src/kinds-test.ts), [`src/placement-test.ts`](./src/placement-test.ts) | The acceptance tests of build record [`daedalus`](../../docs/master/builds/daedalus.json) |
| [`src/root-test.ts`](./src/root-test.ts) | The acceptance test of build record [`root-allowlist`](../../docs/master/builds/root-allowlist.json) |
| [`src/checks/placed-test.ts`](./src/checks/placed-test.ts) | The acceptance test of build record [`zones-daedalus-checks`](../../docs/master/builds/zones-daedalus-checks.json) |

## Run and test

- `node packages/daedalus/src/placement.ts [--root <dir>] [--json] [--fix]` prints `placement: <n> modules (<counts by state>)` and exits 1 on a new or stale line. `--root` names the repository to check, so a released kit can check another checkout. `--fix` lowers the list and never adds a line.
- `node packages/daedalus/src/deletions.ts [--root <dir>] [--fix]` prints `deletions: <n> delete line(s) still match files` and exits 1 on a new or stale line. `--fix` lowers the list and never adds a line.
- `node packages/daedalus/src/citations.ts [--root <dir>] [--json] [--fix]` prints `citations: <n> docs, <n> records, <n> unlinked citation(s) listed` and exits 1 on a finding. `--fix` lowers the list and never adds a citation.
- `node packages/daedalus/src/standard/coverage.ts [--root <dir>] [--complete] [--json] [--fix]` prints each index's counts (elements, homed, single-source, not checked) and exits 1 on a finding. `--complete` ignores the list; `--fix` lowers it and never adds an element.
- `node packages/daedalus/src/plan.ts [--root <dir>] [--json]` prints every module whose state is short of `built` and what to do about it.
- Each check under `src/checks/` runs as `node packages/daedalus/src/checks/<name>.ts`, and its own test beside it the same way. `node test.ts` runs them, and `node scripts/quick-check.ts` runs the ones a change touches.
- `node packages/daedalus/src/testing/cli.ts canary` runs every case of the corpus on this checkout; [`src/testing/README.md`](./src/testing/README.md) has the health run.
- `node packages/daedalus/src/kinds-test.ts`, `node packages/daedalus/src/placement-test.ts`, `node packages/daedalus/src/root-test.ts` and `node packages/daedalus/src/deletions-test.ts`. `node test.ts` runs all four, and the placement and deletions checks on this repository: from the release [`company/daedalus.json`](../../company/daedalus.json) pins when that release may judge this tree, from the branch otherwise, and the run says which (EE-371, [`src/testing/kit.ts`](./src/testing/kit.ts)).

## How it connects

- Called by: [`engine/extensions.ts`](../naive/src/engine/extensions.ts), which bundles `DAEDALUS`, and `node test.ts`.
- Calls: [the extension SDK](../naive/src/platform/extensions/README.md) (`Extension.make`, `qualify`), [the machine's types](../naive/src/platform/graph/machine.ts), `VentureFs` and `runProcess` in [`core/effect`](../naive/src/core/effect/), and git.
- Models: [arch-graph](../../docs/master/models/arch-graph/README.md). The `design.cfg` config holds and `registry.cfg` breaks. The first test in `src/placement-test.ts` replays that bug path.

## Not built

- No view node carries a version yet, so the `realizes` edge's stale state does not fire for a module.
- The views do not yet declare their modules in a form the code reads, so `declared`, a module that a view asks for and that has no folder yet, does not arise from the repository. The kind handles it.
- The view, check and standard kinds have their rules, and no reader yet turns a view's header, a test step or a catalog record into their facts.
- Two views declaring one module are not refused (D14 gap 10). Each module's manifest may name several views.
- The GitHub connector is not used: the walk reads a local checkout through git.
- Other repositories cannot pin Daedalus yet: no Daedalus package is published, so only Naive's own CI consumes a release (EE-368).
- pstack is not vendored yet: Daedalus has no pinned copy beside `tools/repos/effect` and no check that the pin matches the copy (EE-369).
- The build method (ground, sketch, agree, build, verify, ship) is not an Effect program yet: agents follow pstack's skills as prose, and no program in Daedalus calls them as prompt text (EE-369).

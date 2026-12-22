# D14. The build method in Effect

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Effect platform, with repository reads through the GitHub connection port |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition |
| Verification method | analysis: 14 TLC-checked TLA+ models under `docs/master/daedalus/models/` (`arch-graph`, `spec-life`, `extension`, `realizes`, `health-run`, `inherit`, `check-run`, `rule-life`, `consumer`, `readiness`, `port-contract`, `method-run`, `process-authority`, `driven-port`) and Lean 4 proofs (`Naive/ArchGraph.lean`, `Naive/Graph/Realizes.lean`) |
| Evidence | the 14 model folders' READMEs under [`docs/master/daedalus/models/`](../daedalus/models/) and the passing Lean 4 proofs |
| Encoded as schema | partly (`Extension.make`, `module.json`, `extension-install` kind, `realizes` edge rule) |
| Implemented | partly: the extension SDK definition, install kind and enabled gate (EE-353), the `realizes` edge (EE-354), and `packages/daedalus` with its extension, architecture graph, four derived kinds, `module.json`, tree walk, `plan`, `placement`, canary corpus and health run (EE-359); driving ports, rule registry, capability pull/prove and GitHub connection port are not built |
| Sources | Fold thread, 2026-12-16 23:02Z to 2026-12-17 01:30Z; Torian's decisions on cards 00:17Z to 01:25Z; drafts in `naive-design/architecture-graph`, `naive-design/extension-sdk` and `naive-design/complete-spec` |
| Fold pass | new 2026-12-17, decided by Torian on cards (00:17Z to 01:25Z), verified by Torian 02:34Z (message cmsg_01TRojivaFzywKqAKrsycdv8AvQgnYGU8DSq4wtrTtNjuR) |
| Serves | FD1 (the codebase itself is a stateful graph), FD2 (every read and run is an Effect program), FD7 (the repository is reached through the GitHub connector) |
| Binds | [A5](../A5-sdks-and-variation-points/README.md) section 6, [C2.8](../C2-8-it-apqc-8-0/README.md) section 10 |

## 2. Stakeholders and concerns

Daedalus now has its own partition of the master design, [docs/master/daedalus](../daedalus/README.md) (EE-392, EE-371). This view moves there in roadmap item `daedalus-part`. Until then, it is the Effect binding for two designs: the extension SDK ([A5](../A5-sdks-and-variation-points/README.md) section 6) and the build-method extension ([C2.8](../C2-8-it-apqc-8-0/README.md) section 10).

| Stakeholder | Primary concern |
|---|---|
| Founder (Torian) | Derive checks, releases, upgrades and readiness from git; only a person verifies views, enables extensions or accepts proven capabilities. |
| Outside builders and agents | Deterministic Effect entry points (CLI, MCP, HTTP) over one capability table against the pinned kit release. |
| Daedalus maintainers | New rules never turn Naive main red without a pinned upgrade PR; canary corpus and health run prove checks still fire. |
| Businesses running Naive | Enabling Daedalus uses the same person-gated `extension-install` lifecycle and read-only disable behavior as all extensions. |

## 3. Context

The build method ships as one package in the product zone, `packages/daedalus`, which is both the extension businesses enable and the build kit every repository pins in [`company/daedalus.json`](../../../company/daedalus.json) (EE-359).

- **Upstream designs bound:** [A5](../A5-sdks-and-variation-points/README.md) section 6 (the extension SDK, rules E1 to E4) and [C2.8](../C2-8-it-apqc-8-0/README.md) section 10 (the architecture graph, complete-spec standard and testing phase).
- **External systems crossed:** the local git worktree via `VentureFs`, GitHub repositories and issues via the GitHub connection port (not built; currently reached through `gh` CLI in workflows), and GitHub Actions for CI, canary runs, release tagging and nightly health runs.
- **Boundaries:** Pure state derivation (`module`, `check`, `view`, `standard`, `realizes`) does no I/O (Lean 4 mirrors); all git, fs, process and GitHub I/O lives in `Effect.fn` entry points.

```mermaid
flowchart LR
  Repo["Git + VentureFs / GitHubPort"] --> Pure["Pure derivation (kinds, graph, propagate, Lean 4)"]
  Pure --> Checks["Checks, preflight, canary health"]
  Checks --> Ports["Driving ports: CLI, MCP, HTTP (WorkflowEngine)"]
```

## 4. Black box

| Aspect | Specification |
|---|---|
| Purpose | Bind the extension SDK and the build-method extension to Effect so that a repository's architecture graph, placement checks, spec lifecycle, kit testing, release inheritance, driving ports, rule registry and capability readiness run deterministically with typed errors and formal invariants. |
| Function | Register and gate extensions; walk a repository tree to derive `module`, `check`, `view` and `standard` states; enforce placement and complete-spec gates; run the canary corpus and nightly health run; inherit released kit rules through pinned upgrades and shrink-only baselines; serve check runs through CLI, MCP and HTTP driving ports (not built); manage rule-registry promotions and capability pull/prove lifecycles (not built). |
| Authority | Only a person verifies views, enables or disables extensions, signs capability acceptance records, approves rule promotions and reviews upgrade baseline lines. Agents scaffold, run checks and open pull requests. Code derives every node state and enforces every gate without discretion. |
| Behavior | Every stateful workflow is a finite state machine: `extension-install` moves through person-gated install/enable/disable; `module` derives `absent`, `declared`, `orphan`, `misplaced`, `built`, `stale`, `orphaned`; `check-run` pins a commit, deduplicates by key and stores a durable verdict; `rule` moves `draft`, `candidate`, `active`, `retired`; `capability` moves `built`, `released`, `proven` only from real non-corpus pinned runs plus person acceptance. |
| Structure | One `Extension.make` manifest per extension; one `module.json` per module folder; one `realizes` edge from module to view; one capability table serving all driving ports; one `company/daedalus.json` pin per consumer repo; shrink-only JSON baselines per check; corpus case definitions in `packages/daedalus/corpus/checks.json`. |
| Derivation | Every architecture graph state is derived fresh from git and the filesystem tree walk, never from a hand-kept list. `realizes` staleness and orphaning derive from comparing the module pin against main's view version. Capability readiness derives from consumer run logs, kit release pins and person acceptance records. |
| Effects | Filesystem and git reads through `VentureFs`; check subprocess runs with exit code and stdout/stderr capture; GitHub issue open/comment/close on `daedalus-health` failures; durable check-run handle storage (not built); zero direct mutation of main outside merged pull requests. |
| Observation | Structured check verdicts (`ok`, `silent`, `false-alarm`, `wrong-finding`, `cannot-run`), JSON outputs on every check CLI, deduplicated `daedalus-health` GitHub issues, and durable run handles bound to the exact commit SHA inspected. |

## 5. White box

| Aspect | Effect and codebase binding |
|---|---|
| Purpose | Realized by `packages/daedalus/src/extension.ts` and `packages/naive/src/platform/extensions/extension.ts` over `tools/repos/effect/packages/effect/src/Effect.ts` and `tools/repos/effect/packages/effect/src/Schema.ts`. |
| Function | Pure derivation in `packages/daedalus/src/kinds.ts`, `packages/daedalus/src/graph.ts`, `packages/daedalus/src/plan.ts` and `packages/daedalus/src/placement.ts`; testing and release pinning in `packages/daedalus/src/testing/runner.ts`, `packages/daedalus/src/testing/health.ts` and `packages/daedalus/src/testing/kit.ts`; long-running workflows bind to `tools/repos/effect/packages/effect/src/workflow/Workflow.ts` and `tools/repos/effect/packages/effect/src/workflow/WorkflowEngine.ts` (not built for driving ports). |
| Authority | Person-only extension lifecycle enforced by `packages/naive/src/engine/kinds/extension-install.ts` and door admission gate `enabled` in `packages/naive/src/platform/graph/admit.ts`; check-run and rule-registry capability gates bind to `tools/repos/effect/packages/effect/src/Context.ts` and `tools/repos/effect/packages/effect/src/Layer.ts` (not built). |
| Behavior | Pure state transitions in `packages/daedalus/src/kinds.ts` and `packages/naive/src/platform/graph/propagate.ts` (`realizes` row in `EDGE_RULES`), mirrored in `packages/naive/lean/Naive/ArchGraph.lean` and `packages/naive/lean/Naive/Graph/Realizes.lean`; error channels use tagged errors via `tools/repos/effect/packages/effect/src/Data.ts` and `packages/naive/src/core/effect/errors.ts`. |
| Structure | Schema definitions use `tools/repos/effect/packages/effect/src/Schema.ts` in `packages/daedalus/src/manifest.ts` (`module.json`), `packages/daedalus/src/testing/case.ts` (corpus cases) and `packages/naive/src/platform/extensions/extension.ts` (`Extension.make`). |
| Derivation | Repository tree walk and git reads live in `packages/daedalus/src/graph.ts` (`readRepository`) using `packages/naive/src/core/effect/fs.ts` (`VentureFs`) and `packages/naive/src/core/effect/run.ts` (`runMain`); shrink-only baseline enforcement lives in `packages/daedalus/scripts/preflight-baselines.ts`. |
| Effects | Effectful entry points compose `VentureFs` and `Layer` from `tools/repos/effect/packages/effect/src/Layer.ts`; GitHub issue reporting lives in `packages/daedalus/src/testing/github.ts`; scheduled health runs execute via `.github/workflows/daedalus-health.yml` and `tools/repos/effect/packages/effect/src/Schedule.ts` (scheduled daemon not built). |
| Observation | Check verdicts and exit statuses map through `tools/repos/effect/packages/effect/src/Exit.ts` and `tools/repos/effect/packages/effect/src/Cause.ts` in `packages/daedalus/src/testing/runner.ts` and `packages/daedalus/src/testing/coverage.ts`; streaming check logs bind to `tools/repos/effect/packages/effect/src/Stream.ts` (not built). |

### Part-by-part binding map

| Part | Effect binding | Status and location |
|---|---|---|
| Extension definition | One Effect Schema export per extension (`Extension.make`), with JSON Schema generated from it | Built: [`extension.ts`](../../../packages/naive/src/platform/extensions/extension.ts) and [`packages/daedalus/src/extension.ts`](../../../packages/daedalus/src/extension.ts) |
| Install lifecycle | Node kind `extension-install` on the one machine with person-only acts | Built: [`extension-install.ts`](../../../packages/naive/src/engine/kinds/extension-install.ts) |
| Door enabled gate | Door kind check reads box installs before admitting an event | Built: `enabled` in [`admit.ts`](../../../packages/naive/src/platform/graph/admit.ts) |
| `module`, `check`, `view`, `standard` | Derived kinds: pure state rules, plain functions mirrored in Lean 4 | Built: [`kinds.ts`](../../../packages/daedalus/src/kinds.ts), mirrored in [`ArchGraph.lean`](../../../packages/naive/lean/Naive/ArchGraph.lean) |
| `realizes` edge | Row in `EDGE_RULES`: stale when view moves past pin, orphaned on absent or gone; declared only | Built: [`propagate.ts`](../../../packages/naive/src/platform/graph/propagate.ts), proved in [`Realizes.lean`](../../../packages/naive/lean/Naive/Graph/Realizes.lean) |
| `module.json` | Effect Schema naming realized view, zone and vendored-source flag | Built: [`manifest.ts`](../../../packages/daedalus/src/manifest.ts) |
| Tree, git and GitHub reads | `Effect.fn` programs with tagged errors via `VentureFs` and GitHub connection port | Partly built: tree and git in [`graph.ts`](../../../packages/daedalus/src/graph.ts); GitHub connection port not built |
| `plan`, `scaffold`, `placement` | Effect programs run at entry points; long runs use `Workflow` | Partly built: [`plan.ts`](../../../packages/daedalus/src/plan.ts), [`placement.ts`](../../../packages/daedalus/src/placement.ts); `scaffold` not built |
| Stack register | Effect Schema record checked against every package manifest | Built: [`check-stack-register.ts`](../../../packages/daedalus/scripts/check-stack-register.ts) |
| 13-section check and spec gates | Pure rules plus one Effect entry each; the section check has no list, the spec gates keep a shrink-only one | Built: [`check-view-sections.ts`](../../../packages/daedalus/src/checks/check-view-sections.ts), [`preflight.ts`](../../../packages/daedalus/scripts/preflight.ts) |
| Canary corpus and health run | Corpus of known-good and known-bad cases; nightly/20-merge health run from pinned tag | Built: [`checks.json`](../../../packages/daedalus/corpus/checks.json), [`testing/README.md`](../../../packages/daedalus/src/testing/README.md), [`daedalus-health.yml`](../../../.github/workflows/daedalus-health.yml) |
| Driving ports (CLI, MCP, HTTP) | Three entry points over one capability table, one service and durable `check-run` handles | Not built: designed in [driving-ports](../daedalus/driving-ports/README.md) |
| Rule registry and capability pull/prove | `RuleRegistry` service and derived readiness rung over consumer runs and acceptance records | Not built: designed in [aspects-and-registry](../daedalus/aspects-and-registry/README.md) |

## 6. Relationships

- **Binds:** [A5. SDKs and variation points](../A5-sdks-and-variation-points/README.md) section 6 (extension SDK and rules E1 to E4) and [C2.8. IT (APQC 8.0)](../C2-8-it-apqc-8-0/README.md) section 10 (build-method extension).
- **Realizes and pairs with Daedalus views:** [Daedalus partition](../daedalus/README.md), [testing and releases](../daedalus/testing-and-releases/README.md), [driving ports](../daedalus/driving-ports/README.md), [physical realization ports](../daedalus/physical-realization-ports/README.md), [build readiness](../D11-build-readiness/README.md) and [roadmap state](../D12-roadmap-state/README.md).
- **Uses core Effect foundation:** [`packages/naive/src/core/effect/`](../../../packages/naive/src/core/effect/) (`VentureFs`, `CannotRun`, `runMain`).

## 7. Runtime view

### 7.1 Placement: a pull request adds an undeclared folder

Model: [models/arch-graph](../daedalus/models/arch-graph/README.md). TLC holds `Truthful` on `arch-graph/design.cfg` in 54 distinct states.

```mermaid
sequenceDiagram
  Agent->>PR: add folder without module.json
  PR->>PlacementCI: walk tree via readRepository
  PlacementCI-->>PR: orphan/misplaced fails; declared passes
```

Failure path (`arch-graph/registry.cfg`, 2 steps): reading a hand-kept list lets an undeclared folder pass. End state: every folder on main is declared in a view partition and placed in its zone.

### 7.2 Spec lifecycle: a build lands and its spec goes

Model: [models/spec-life](../daedalus/models/spec-life/README.md). TLC holds `NoStaleSpec` and `PinMatches` on `spec-life/design.cfg`.

```mermaid
sequenceDiagram
  Builder->>Preflight: PR with spec pinned to view version
  Preflight->>Main: compare pin vs current view
  Preflight-->>Builder: stale refuses; match merges & deletes spec
```

Failure paths: `spec-life/latecleanup.cfg` (2 steps) leaves finished specs to drift; `spec-life/nopin.cfg` (3 steps) merges against an older view version.

### 7.3 Realizes edge: a view changes under a built module

Model: [models/realizes](../daedalus/models/realizes/README.md). TLC holds `Truthful` and `NoFalseAlarm` on `realizes/design.cfg` in 18 distinct states.

```mermaid
sequenceDiagram
  PR->>Main: edit or delete view
  Main->>Graph: EDGE_RULES derives stale or orphaned
  Build->>Main: update module pin -> sound
```

Failure paths: `realizes/goneonly.cfg` (1 step) misses an `absent` deleted view; `realizes/autolink.cfg` (2 steps) advances the pin without rebuilding.

### 7.4 Health run: proving every check still fires

Model: [models/health-run](../daedalus/models/health-run/README.md). TLC holds `TypeOK`, `NoFalseHealth` and `OneIssue` on `health-run/design.cfg` in 230 distinct states.

```mermaid
sequenceDiagram
  Schedule->>Kit: nightly/20th merge at company/daedalus.json pin
  Kit->>Check: run known-good (main) & known-bad (worktree)
  Kit->>Issues: open, comment, or close daedalus-health issue
```

Triggers via [`daedalus-health.yml`](../../../.github/workflows/daedalus-health.yml); classifies each check as `ok`, `silent`, `false-alarm`, `wrong-finding` or `cannot-run`.
4. **Failure paths:** `health-run/nobaseline.cfg` (4 steps) counts a check broken on main as firing; `health-run/crashcounts.cfg` (4 steps) counts a crash without the expected `says` finding as firing; `health-run/nodedupe.cfg` (8 steps) opens duplicate issues.

### 7.5 Release inheritance: Daedalus releases a rule Naive breaks

Model: [models/inherit](../daedalus/models/inherit/README.md). TLC holds on `inherit/design.cfg` in 95 distinct states (EE-371).

1. A Daedalus pull request adds a rule; CI proves it passes its known-good case and fires on its known-bad case in the canary corpus, then merges while Naive CI stays on the pinned tag.
2. The release workflow tags `daedalus-v<version>`.
3. An upgrade pull request updates [`company/daedalus.json`](../../../company/daedalus.json), runs Naive's views against the new tag, and adds the `N` failing lines to the shrink-only baseline in that upgrade pull request only.
4. Torian reviews the `N` lines and their owners; once merged, the list may only shrink.
5. **Failure paths:** `inherit/latest.cfg` turns main red without a Naive change; `inherit/nogate.cfg` checks the upgrade at the old pin; `inherit/grow.cfg` allows ordinary pull requests to add baseline lines.

### 7.6 Driving port: serving a check run (not built)

Models: [models/check-run](../daedalus/models/check-run/README.md) and [models/port-contract](../daedalus/models/port-contract/README.md). TLC holds `check-run/design.cfg` in 147 distinct states (depth 9) and `port-contract/design.cfg` across generated CLI, MCP and HTTP schemas.

```mermaid
sequenceDiagram
  Caller->>Port: CLI/MCP/HTTP invokes capability
  Port->>WorkflowEngine: pin SHA, dedupe (capability, commit, key)
  WorkflowEngine-->>Caller: durable handle & persisted verdict
```

Failure paths: `check-run/nopin.cfg` mixes commits; `nodedup.cfg` duplicates runs; `nodurable.cfg` drops verdicts on restart; `agentfix.cfg` (5 steps) breaks `OnlyPersonWrites` (write commands stay off wire tools); `port-contract/{handwritten,nogate,removepinned,writeoverwire}.cfg` break single-source schemas, compatibility gating or read-only wire invariants.

### 7.7 Rule registry: writing, promoting and retiring a rule (not built)

Model: [models/rule-life](../daedalus/models/rule-life/README.md). TLC holds all eight invariants on `rule-life/design.cfg` in 2,927 distinct states (depth 11).

1. An agent declares a new rule (`draft`), wires it into the check suite, and adds known-good and known-bad canary corpus cases.
2. Torian sets thresholds and signs promotion to `required` or retirement (EE-392, EE-429 to EE-436).
3. **Failure paths:** `rule-life/nocanary.cfg` breaks `RequiredIsCanaried` in 3 steps (required before corpus coverage); `rule-life/advisoryblocks.cfg` breaks `AdvisoryNeverBlocks` in 4 steps (advisory rule blocks a pull request); `rule-life/blindtoprs.cfg` breaks `OneIdPerRule` in 5 steps (id claim ignores open pull requests); `rule-life/unwired.cfg` breaks `RequiredIsWired` in 5 steps (entry lands without suite wiring); `rule-life/reuseid.cfg` breaks `OneIdPerRule` in 6 steps (retired id reused).

### 7.8 Capability pull and prove (not built)

Models: [models/consumer](../daedalus/models/consumer/README.md) and [models/readiness](../daedalus/models/readiness/README.md).

1. A consumer repository enables a Daedalus capability at a pinned release tag and runs it on real work (never on `corpus-case/<id>` or an unpinned branch).
2. Torian signs an acceptance record naming his message id; the capability's derived readiness rung moves from `released` to `proven`.
3. **Failure paths:** `consumer/{noflag,push,unguarded}.cfg` break pull-only adoption and guarded retirement; `readiness/testsprove.cfg` (7 steps) lets corpus tests prove a capability; `readiness/branchrun.cfg` lets a branch run count; `readiness/noaccept.cfg` (6 steps) promotes without person acceptance.

### 7.9 Build method run: six stages

View: [the build method as a program](../daedalus/build-method-program/README.md); model: [models/method-run](../daedalus/models/method-run/README.md). A run starts in `ground`, pins work instructions and pstack, routes inquiry in code, passes `sketch`, waits in `agree` for a person, then runs `build`, `verify` and `ship` to `done`.

TLC holds `TypeOK`, `BuildRequiresPersonAgreement`, `DisputationRequiresSurvey`, `PinnedInstructionsImmutable` and `IndependentVerifier` on method-run/design.cfg (128 states).

- **Skip agree** (method-run/skipagree.cfg breaks `BuildRequiresPersonAgreement`): `build` requires `person-agree` (`wellFormedAgreement`).
- **Uncontested disputation** (method-run/uncontested.cfg breaks `DisputationRequiresSurvey`): router sends `contested` questions to `standards-survey` when `surveyPositions < 2`.
- **Instruction drift** (method-run/midrundrift.cfg breaks `PinnedInstructionsImmutable`): steps resolve prompts from the hash pinned at `start`.
- **Self-verify** (method-run/selfverify.cfg breaks `IndependentVerifier`): `verifier-pass` requires `verifier !== builder`.

### 7.10 Groundwork and process authority

View: [groundwork and who runs it](../daedalus/groundwork-and-who-runs-it/README.md); model: [models/process-authority](../daedalus/models/process-authority/README.md). A named first consumer pulls groundwork before an idea enters technical work; code verifies, people validate.

TLC holds `TypeOK`, `GroundworkPulledByConsumer`, `IdeaFollowsGroundwork`, `OnlyPersonSettlesHumanProcess` and `ValidatedRequiresPersonAndProgram` on process-authority/design.cfg.

- **Unpulled groundwork** (process-authority/groundworkunpulled.cfg breaks `GroundworkPulledByConsumer`): groundwork needs a named first consumer.
- **Idea before groundwork** (process-authority/ideabeforegroundwork.cfg breaks `IdeaFollowsGroundwork`): groundwork precedes technical work.
- **Agent decides** (process-authority/agentdecides.cfg breaks `OnlyPersonSettlesHumanProcess` and `ValidatedRequiresPersonAndProgram`): only a person settles validation.

### 7.11 Physical realization driven ports

View: [physical realization ports](../daedalus/physical-realization-ports/README.md); model: [models/driven-port](../daedalus/models/driven-port/README.md). Each physical role is one open-standard driven port; adapters live in registry data and wait for a real user; self-building needs a recorded vendor gap and a person's decision.

TLC holds `TypeOK`, `AdapterNeedsPortAndUser`, `CodeNamesNoVendor` and `SelfBuildRequiresGapAndPerson` on driven-port/design.cfg.

- **Speculative adapter** (driven-port/adapterwithoutuser.cfg breaks `AdapterNeedsPortAndUser`): adapters wait for a real user.
- **Vendor in code** (driven-port/vendorincode.cfg breaks `CodeNamesNoVendor`): vendor products live in registry data, never code.
- **Self-build without gap** (driven-port/buildwithoutgap.cfg breaks `SelfBuildRequiresGapAndPerson`): self-build requires a recorded gap and person sign-off.

### 7.12 Element realization: a view claims a 15288 element (not built)

Model: [models/element-realization](../daedalus/models/element-realization/README.md) ([EE-492](../../decisions/EE-492.json)). TLC holds `Truthful` on `element-realization/design.cfg` in 400 distinct states: the coverage check fails exactly when an element is neither realized by a live view, nor set aside, nor a listed gap. The flow is walked in [Standards coverage](../daedalus/standards-coverage/README.md), flow 3.

```mermaid
sequenceDiagram
  PR->>View: adds realizes claim in interface.json
  View->>Graph: declared realizes edge, view to element
  Graph->>Check: element realized; R1 to R4
  Check->>PR: pass, coverage.json lowered
```

Failure paths: `element-realization/index.cfg` (3 steps) keeps the claim in the index, so a view claims an element set aside and the check passes; `element-realization/bothrule.cfg` (3 steps) reads the claims but drops the rule refusing an element both set aside and realized.

## 8. Models

Every stateful protocol bound by this view has a TLC-checked TLA+ model under `docs/master/daedalus/models/`, plus two Lean 4 proofs for pure graph derivation:

| Model | Design config | Bug configs verified to fail |
|---|---|---|
| [`arch-graph/ArchGraph.tla`](../daedalus/models/arch-graph/ArchGraph.tla) | `design.cfg` (54 states) | `registry.cfg` (2 steps) |
| [`spec-life/SpecLife.tla`](../daedalus/models/spec-life/SpecLife.tla) | `design.cfg` | `latecleanup.cfg` (2 steps), `nopin.cfg` (3 steps) |
| [`extension/Extension.tla`](../daedalus/models/extension/Extension.tla) | `design.cfg` | `nogate.cfg`, `nomigrate.cfg` (see [A5](../A5-sdks-and-variation-points/README.md)) |
| [`realizes/Realizes.tla`](../daedalus/models/realizes/Realizes.tla) | `design.cfg` (18 states) | `goneonly.cfg` (1 step), `autolink.cfg` (2 steps) |
| [`element-realization/ElementRealization.tla`](../daedalus/models/element-realization/ElementRealization.tla) | `design.cfg` (400 states) | `index.cfg` (3 steps), `bothrule.cfg` (3 steps) |
| [`health-run/HealthRun.tla`](../daedalus/models/health-run/HealthRun.tla) | `design.cfg` (230 states) | `nobaseline.cfg` (4 steps), `crashcounts.cfg` (4 steps), `nodedupe.cfg` (8 steps) |
| [`inherit/Inherit.tla`](../daedalus/models/inherit/Inherit.tla) | `design.cfg` (95 states) | `latest.cfg`, `nogate.cfg`, `grow.cfg` |
| [`check-run/CheckRun.tla`](../daedalus/models/check-run/CheckRun.tla) | `design.cfg` holds (147 states) | `nopin.cfg`, `nodedup.cfg`, `nodurable.cfg`, `agentfix.cfg` |
| [`port-contract/PortContract.tla`](../daedalus/models/port-contract/PortContract.tla) | `design.cfg` | `handwritten.cfg`, `nogate.cfg`, `removepinned.cfg`, `writeoverwire.cfg` |
| [`rule-life/RuleLife.tla`](../daedalus/models/rule-life/RuleLife.tla) | `design.cfg` holds (2,927 states) | `nocanary.cfg`, `advisoryblocks.cfg`, `blindtoprs.cfg`, `unwired.cfg`, `reuseid.cfg` |
| [`consumer/Consumer.tla`](../daedalus/models/consumer/Consumer.tla) | `design.cfg` | `noflag.cfg`, `push.cfg`, `unguarded.cfg` |
| [`readiness/Readiness.tla`](../daedalus/models/readiness/Readiness.tla) | `design.cfg` | `testsprove.cfg` (7 steps), `branchrun.cfg`, `noaccept.cfg` (6 steps) |
| [`method-run/MethodRun.tla`](../daedalus/models/method-run/MethodRun.tla) | `design.cfg` (128 states) | `skipagree.cfg`, `uncontested.cfg`, `midrundrift.cfg`, `selfverify.cfg` |
| [`process-authority/ProcessAuthority.tla`](../daedalus/models/process-authority/ProcessAuthority.tla) | `design.cfg` | `groundworkunpulled.cfg`, `ideabeforegroundwork.cfg`, `agentdecides.cfg` |
| [`driven-port/DrivenPort.tla`](../daedalus/models/driven-port/DrivenPort.tla) | `design.cfg` | `adapterwithoutuser.cfg`, `vendorincode.cfg`, `buildwithoutgap.cfg` |

Lean 4 proofs: [`packages/naive/lean/Naive/ArchGraph.lean`](../../../packages/naive/lean/Naive/ArchGraph.lean) and [`packages/naive/lean/Naive/Graph/Realizes.lean`](../../../packages/naive/lean/Naive/Graph/Realizes.lean).

## 9. Quality

- **Determinism:** Derived kinds and `realizes` are pure (zero I/O), matching CLI, CI and Lean 4 proofs.
- **Fail-closed pinning:** CI runs the tag in `company/daedalus.json` via [`kit.ts`](../../../packages/daedalus/src/testing/kit.ts), never unpinned branches.
- **Linear walk:** `readRepository` scans module folders (folders with a README), not individual source files.
- **Self-verifying checks:** Each check has known-good and known-bad corpus cases asserting exact `says` output.
- **Context budget:** Under 32 KB (EE-416).

## 10. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): Architecture description viewpoints, stakeholders, concerns and views.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): System life cycle stages and verification methods reported in view headers.
- [ISO/IEC/IEEE 29148](ref:iso-iec-ieee-29148): Bidirectional traceability between view specs, module manifests (`module.json`) and realizing code READMEs.
- [OMG MDA](ref:mda): Platform-specific Effect binding separated from platform-independent views ([A5](../A5-sdks-and-variation-points/README.md) and [C2.8](../C2-8-it-apqc-8-0/README.md)).

## 11. Decisions

Settled decisions realized or referenced by this view:

- **EE-353:** Extension SDK definition (`Extension.make`), `extension-install` kind and door `enabled` gate.
- **EE-354:** Declared-only `realizes` edge in `EDGE_RULES` with Lean 4 proof and TLA+ model.
- **EE-359:** Daedalus build kit packaging, canary corpus and scheduled health run.
- **EE-371:** Release inheritance through `company/daedalus.json` pins and shrink-only upgrade baselines.
- **EE-392:** Daedalus partition under `docs/master/daedalus/` (this view moves there in `daedalus-part`).
- **EE-406, EE-409, EE-410, EE-416:** 13-section complete view shape, shrink-only baselines, white-box binding verification and 32 KB view README context budget.
- **EE-463:** Driving-port `check-run` durability uses Effect `WorkflowEngine` keyed by `(capability, commit, key)` (local file layer for CLI, Neon Postgres for hosted).
- **EE-464:** `packages/daedalus` repository/issue reads route through a typed Effect `GitHubPort` service (with local `gh` token fallback).

## 12. Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | The four derived kinds are derived fresh from git on every read; `extension-install` lives on the box's graph ([White box](#5-white-box)). |
| 2 | answered | Each module declares its view pin in `module.json` and its `realizes` edge; each check run pins its commit SHA ([Runtime view](#7-runtime-view)). |
| 3 | answered | A person's act or a check on a pull request starts every run; nothing starts itself ([White box](#5-white-box)). |
| 4 | answered | A declared module with no folder is `declared` and appears in the plan; a lapsed connection shows actual state as unknown ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). |
| 5 | not applicable | No person step waits inside a check run; views wait for verification as [D12](../D12-roadmap-state/README.md) shows. |
| 6 | not applicable | No events for derived graph kinds: states are derived from git. |
| 7 | answered | The placement check ([7.1](#71-placement-a-pull-request-adds-an-undeclared-folder)), spec gates ([7.2](#72-spec-lifecycle-a-build-lands-and-its-spec-goes)) and rules E1 to E4 ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)) catch wrong answers. |
| 8 | answered | The tree walk is linear in module folders, and a module is a folder with a README, never a file ([Quality](#9-quality)). |
| 9 | answered | Merging to main behind required checks ([7.1](#71-placement-a-pull-request-adds-an-undeclared-folder)). |
| 10 | answered | Two views declaring one module fail placement ([7.1](#71-placement-a-pull-request-adds-an-undeclared-folder)); two extensions declaring one id fail E1 ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). |
| 11 | answered | A retired view leaves its modules orphaned until deleted ([7.3](#73-realizes-edge-a-view-changes-under-a-built-module)); a disabled extension keeps its data read-only ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). |
| 12 | answered | A person verifies views, enables extensions and accepts capabilities; agents scaffold and build; code derives every state ([Black box](#4-black-box)). |

## 13. Open work

Items marked **not built** above, ordered by the plan Torian agreed at 01:27Z and tracked in `docs/debt/not-built/`:

1. **GitHub connection port for `readRepository` (not built):** replace direct `gh` CLI calls in `packages/daedalus/src/testing/github.ts` and repository reads with the typed GitHub connection port.
2. **`scaffold` CLI entry point (not built):** generate module folders, `module.json` manifests and README stubs directly from a view's partition declaration.
3. **Driving ports over one capability table (not built):** implement CLI, MCP and HTTP entry points with durable `check-run` handles backed by `WorkflowEngine` (checked by `CheckRun.tla` and `PortContract.tla`).
4. **Rule registry and capability pull/prove services (not built):** implement `draft -> candidate -> active -> retired` rule promotion and derived `built -> released -> proven` capability readiness (checked by `RuleLife.tla`, `Consumer.tla` and `Readiness.tla`).
5. **Move this view into `docs/master/daedalus/`:** scheduled under roadmap item `daedalus-part` (EE-392).

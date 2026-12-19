# D14. The build method in Effect

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Effect platform, with the build method's reads of a repository through the GitHub connector |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ models [`models/arch-graph/ArchGraph.tla`](../daedalus/models/arch-graph/ArchGraph.tla), [`models/spec-life/SpecLife.tla`](../daedalus/models/spec-life/SpecLife.tla), [`models/extension/Extension.tla`](../daedalus/models/extension/Extension.tla) [`models/realizes/Realizes.tla`](../daedalus/models/realizes/Realizes.tla) and [`models/health-run/HealthRun.tla`](../daedalus/models/health-run/HealthRun.tla) and [`models/inherit/Inherit.tla`](../daedalus/models/inherit/Inherit.tla). Each design config holds and each bug config breaks, as the Runtime views say |
| Evidence | the four model folders' READMEs |
| Encoded as schema | no |
| Implemented | partly: the extension SDK's definition, install kind and enabled gate (EE-353), the `realizes` edge (EE-354), and the daedalus package with its extension, the architecture graph, the four derived kinds, `module.json`, the tree walk, `plan`, `scaffold` and the placement check, and the build kit's testing phase: the canary corpus and the health run (EE-359) |
| Sources | Fold thread, 2026-12-16 23:02Z to 2026-12-17 01:30Z; Torian's decisions on cards 00:17Z to 01:25Z; drafts in the project folder naive-design/architecture-graph, naive-design/extension-sdk and naive-design/complete-spec |
| Fold pass | new 2026-12-17, decided by Torian on cards (00:17Z to 01:25Z), verified by Torian 02:34Z (message cmsg_01TRojivaFzywKqAKrsycdv8AvQgnYGU8DSq4wtrTtNjuR) |
| Serves | FD1 (the codebase itself is a stateful graph), FD2 (every read and run is an Effect program), FD7 (the repository is reached through the GitHub connector) |
| Binds | [A5](../A5-sdks-and-variation-points/README.md) section 6, [C2.8](../C2-8-it-apqc-8-0/README.md) section 10 |

## What it is

Daedalus now has its own part of the master design, [docs/master/daedalus](../daedalus/README.md) (EE-392, EE-371). This view moves there in roadmap item `daedalus-part`.

The build method ships as one package, the build kit, code name Daedalus (EE-359): one package named daedalus in the product zone, the extension businesses enable and the package every one of our repositories pins.

The Effect binding of two designs:
- the extension SDK (A5 section 6);
- the build-method extension (C2.8 section 10): the architecture graph, the complete-spec standard and how each part is made good.

The extension SDK's three rows are built (EE-353): the extension definition, the install lifecycle and the door's enabled gate. The `realizes` edge is built (EE-354). The daedalus package builds the architecture graph's rows: the graph, the four derived kinds, `module.json`, the tree walk and the placement check. Its testing phase is built: the canary corpus and the health run. The rest is not built.

## The binding

| Part | Effect | Where it will live |
|---|---|---|
| The extension definition | one Effect Schema export per extension (`Extension.make`), with JSON Schema generated from it | built: the schema and `Extension.make` in [`platform/extensions/extension.ts`](../../../packages/naive/src/platform/extensions/extension.ts); each extension's own export lives in its own package, in the product zone |
| The install lifecycle | a node kind on the one machine, `extension-install`, with person-only acts | built: [`engine/kinds/extension-install.ts`](../../../packages/naive/src/engine/kinds/extension-install.ts) |
| The door's enabled gate | the door's kind check reads the box's installs before it admits an event | built: `enabled` in [`platform/graph/admit.ts`](../../../packages/naive/src/platform/graph/admit.ts) |
| Structure of the architecture graph | Effect `Graph`, the same one the element graph uses (EE-188), on the machine's node ids | built: `architectureGraph` in [`packages/daedalus`](../../../packages/daedalus/README.md) (`src/graph.ts`) |
| `module`, `check`, `view`, `standard` | derived kinds: pure state rules, plain functions as the machine's are, mirrored in Lean | built: [`packages/daedalus`](../../../packages/daedalus/README.md) (`src/kinds.ts`), mirrored in [`Naive/ArchGraph.lean`](../../../packages/naive/lean/Naive/ArchGraph.lean) |
| The `realizes` edge | one new row in the machine's edge rules: stale when the view moves past its pin, orphaned when the view is gone; declared only | built: the `realizes` row of `EDGE_RULES` in [`platform/graph/propagate.ts`](../../../packages/naive/src/platform/graph/propagate.ts), proved in [`Graph/Realizes.lean`](../../../packages/naive/lean/Naive/Graph/Realizes.lean) and checked in [models/realizes](../daedalus/models/realizes/README.md); a view deleted from main reads as absent, so absent orphans as gone does |
| `module.json` | Effect Schema: what the folder realizes, its zone, and whether its tree is another project's vendored source | the schema is built in [`packages/daedalus`](../../../packages/daedalus/README.md) (`src/manifest.ts`); one file per module folder |
| Reading the tree, git and GitHub | Effect programs (`Effect.fn`) with tagged errors, files through `VentureFs` and GitHub through the connection port | the tree walk and git reads are built in [`packages/daedalus`](../../../packages/daedalus/README.md) (`readRepository`); the GitHub read waits for the connection port |
| `plan`, `scaffold` and the placement check | Effect programs, run only at entry points (the CLI, MCP, the HTTP API, tests); a long run is an `effect/workflow` | built as CLI entries in [`packages/daedalus`](../../../packages/daedalus/README.md) (`src/plan.ts`, `src/placement.ts`) |
| The stack register | an Effect Schema record, checked against every package manifest | the tools zone |
| The 13-section view check and the spec gates | pure rules plus one Effect entry each, with a shrink-only baseline | the build-method extension's checks |
| Our repository's own CI | runs the last released version of the build kit, never the branch under test | our repository's settings in the company zone |
| The canary corpus | past pull requests kept as cases, known-good ones that must pass and known-bad ones that must fail, with every model's bug paths; run on every change to the build kit before it merges (EE-359) | built: the corpus in [`packages/daedalus/corpus`](../../../packages/daedalus/corpus/checks.json), run by `canary` in [`packages/daedalus/src/testing`](../../../packages/daedalus/src/testing/README.md) on every pull request |
| The health run | a scheduled Effect program (nightly or every 20 merges to main) that re-runs every check on main, feeds each check a seeded bad input and flags a check that did not fail (EE-359) | built: `health` in [`packages/daedalus/src/testing`](../../../packages/daedalus/src/testing/README.md), run from the released kit by [`daedalus-health.yml`](../../../.github/workflows/daedalus-health.yml) |

## Runtime view: a pull request adds a folder no view declares

The model is [models/arch-graph](../daedalus/models/arch-graph/README.md). TLC holds `Truthful` on arch-graph/design.cfg in 54 distinct states, with the check walking every folder.

```mermaid
sequenceDiagram
  participant A as Agent
  participant R as Repository (pull request)
  participant X as Placement check (CI)
  participant G as Architecture graph
  A->>R: add a folder with no manifest
  R->>X: run on the pull request's head
  X->>G: walk every folder, derive each module's state
  Note over G: module: absent -> orphan
  alt orphan or misplaced
    X-->>R: fail: declare it in a view's partition, or delete it
  else every folder declared and in place
    X-->>R: pass
  end
```

- **Failure: a hand-kept list** (arch-graph/registry.cfg breaks in 2 steps). A folder is created, the list isn't updated, and the check passes while the folder is an orphan. So the check walks the tree and never reads a list.
- **End state:** nothing lands on the main branch without a place in the design.

## Runtime view: a build lands and its spec goes

The model is [models/spec-life](../daedalus/models/spec-life/README.md). TLC holds `Safe` on spec-life/design.cfg in 15 distinct states.

```mermaid
sequenceDiagram
  actor T as Torian
  participant V as View on main
  participant P as Preflight
  participant A as Builder agent
  T->>V: verify the view
  A->>A: write the spec, pinned to the view's version
  A->>P: open the build's pull request
  alt the view moved past the spec's pin
    P-->>A: not ready: refresh the spec
  else pinned to the current version
    P-->>A: ready
    A->>V: merge; the same commit deletes the spec
  end
```

- **Failure: a later cleanup** (spec-life/latecleanup.cfg breaks in 2 steps). Main holds a spec for a finished build, and the spec drifts from the code. So the merge commit deletes it.
- **Failure: no pin** (spec-life/nopin.cfg breaks in 3 steps). The view changes after the spec was agreed, and the build merges against the old view. So preflight compares the pin with the view's version on main.
- **End state:** once built, the code and its README are the source of truth.

## Runtime view: a view changes under a built module

The model is [models/realizes](../daedalus/models/realizes/README.md). TLC holds `Truthful` and `NoFalseAlarm` on realizes/design.cfg in 18 distinct states. Each step reads the module node through its one `realizes` edge to the view node, by the `realizes` row of `EDGE_RULES`.

```mermaid
sequenceDiagram
  participant A as Agent
  participant R as Repository (main)
  participant G as Architecture graph
  participant B as Build
  A->>R: merge a pull request that edits the view
  R->>G: read main at the merge commit
  Note over G: view: new version; module: stale (note), the view its root
  B->>R: a build lands against the new view and declares the new pin
  R->>G: read main again
  Note over G: module: sound
  A->>R: merge a pull request that deletes the view
  R->>G: read main: the view is not read, so it is a node nothing knows (stage absent)
  Note over G: module: orphaned (impaired)
```

- **Failure: orphaned only on gone** (realizes/goneonly.cfg breaks in 1 step). The view is deleted from main, reads as absent, and the module stays sound. So the row orphans on absent as well as gone.
- **Failure: the edge re-pins itself** (realizes/autolink.cfg breaks in 2 steps). The view is edited, the pin follows it, and the module reads sound while its code was built against the old view. So the edge is declared only.
- **End state:** a module the edge leaves sound realizes a view that is on main, at the version it was built against.

## Runtime view: the health run proves every check still fires

The model is [models/health-run](../daedalus/models/health-run/README.md). TLC holds `TypeOK`, `NoFalseHealth` and `OneIssue` on health-run/design.cfg in 230 distinct states. The run is the build kit's [testing phase](../../../packages/daedalus/src/testing/README.md), run from the released kit pinned in [`company/daedalus.json`](../../../company/daedalus.json), never from the branch under test.

```mermaid
sequenceDiagram
  participant S as Schedule (GitHub Actions)
  participant K as Released kit (tag daedalus-v<version>)
  participant M as Main checkout
  participant C as Each check
  participant I as Issues (label daedalus-health)
  participant P as Person
  S->>K: nightly, by hand, or the push that crosses each 20th merge (due)
  K->>M: load the corpus and the tree
  loop every case of every check
    K->>C: run on main (known-good) and on a worktree with the case's edits (known-bad)
    C-->>K: exit status and output
    Note over C: check: ok, silent, false-alarm, wrong-finding or cannot-run (judge)
  end
  K->>I: read open daedalus-health issues
  alt a check did not fire and has no open issue
    K->>I: open one issue naming the check
  else it did not fire and its issue is open
    K->>I: comment on that issue
  else it fired and its issue is open
    K->>I: close it
  end
  P->>M: a pull request fixes the check; the next run closes its issue
```

- **Failure: no known-good case** (health-run/nobaseline.cfg breaks in 4 steps). A check fails on main and on its known-bad case, and the run counts it as firing. So every check entry has a known-good case, and coverage fails without one.
- **Failure: a crash counts as firing** (health-run/crashcounts.cfg breaks in 4 steps). A check exits non-zero on its known-bad case without the finding. So a known-bad case names the finding it must print (`says`).
- **Failure: no dedupe** (health-run/nodedupe.cfg breaks in 8 steps). A check stays silent for two runs and gets a second issue. So a run comments on the open issue.
- **End state:** every check on main has fired on its seeded bad input in the last run, or has one open issue that names it.

The extension's own runtime view and its two bug configs are in [A5 section 7](../A5-sdks-and-variation-points/README.md#7-runtime-view-a-software-business-switches-on-the-build-method).

## Runtime view: Daedalus releases a rule Naive breaks

Trigger: a Daedalus pull request adds a rule to a check, and Naive's main already breaks that rule. Everything runs in MGNMTY/Naive and GitHub Actions. People: Torian, who reads the new list lines. The rules are in [Daedalus, testing and releases](../daedalus/testing-and-releases/README.md#how-naive-inherits-the-standard) (EE-371), checked by [models/inherit](../daedalus/models/inherit/README.md). N is the number of views the new rule fails, unknown until the rule exists.

```mermaid
sequenceDiagram
  participant P as Daedalus PR
  participant C as canary corpus (CI)
  participant R as release workflow
  participant U as upgrade PR (company/daedalus.json)
  participant K as Naive CI at the pin
  participant L as shrink-only list
  participant T as Torian
  P->>C: run the corpus
  C-->>P: the new rule fires on its known-bad case and passes its known-good case
  Note over P: merged; Naive's CI still runs the pinned release
  R->>R: tag the next daedalus-v release
  U->>K: run Naive's views against the new release
  K-->>U: N views break the new rule
  U->>L: add the N lines, in this pull request only
  K-->>U: pass at the new pin
  T->>T: reads the N lines and their owners
```

Node states: `daedalus:module/packages/daedalus` stays built. The new rule's `daedalus:check` node moves written, registered, then required. Each listed view keeps its state until its line comes off.

The design config, design.cfg, holds in 95 states. Failure path, from latest.cfg: if Naive's CI checked against Daedalus's newest code, the merge of the rule would turn Naive's main red with no Naive change. Per-pull-request CI reads the pin instead: `.github/workflows/test.yml` checks the pinned tag out as a worktree and `packages/daedalus/src/testing/kit.ts` says which check that release may judge this tree with, falling back to the branch with a printed reason for a release that predates a check. nogate.cfg breaks when the upgrade is checked at the old pin, and grow.cfg breaks when any pull request may add to a list. End state: Naive is pinned to the new release, main is green at its pin, and the list may only shrink from here.

## Runtime view: a driving port serves a check run

The kit has no driving port of its own yet: every check is reached by naming its file. [Daedalus's driving ports](../daedalus/driving-ports/README.md) designs three, and this is their Effect binding: three entry points over one capability table and one service, with the run as the only stateful thing. Nothing of it is built.

### A run keeps the commit it read

A caller asks for a run, is given a durable handle, polls it and reads a verdict, while main moves on. [models/check-run](../daedalus/models/check-run/README.md) holds that lifecycle.

| Config | Result |
|---|---|
| `check-run/design.cfg` | holds in 147 distinct states, depth 9 |
| `check-run/nopin.cfg` | breaks `VerdictPinned` in 5 steps |
| `check-run/nodurable.cfg` | breaks `HandleDurable` in 3 steps |
| `check-run/nodedup.cfg` | breaks `OneRunPerKey` in 3 steps |
| `check-run/agentfix.cfg` | breaks `OnlyPersonWrites` in 5 steps |

1. An agent asks the server to run the placement check at commit c0. The run's handle file is written before the answer that carries it, and the answer is a task id with a time to live and a poll interval.
2. The kit walks git's file list at c0 and derives each module's state, then moves the run to failed with its verdict at c0. Node: the run, Queued to Running to Failed; the check, state failing.
3. Failure path, the bug path of `check-run/nopin.cfg`: a pull request merges while the run is in flight, and a design that writes the verdict against the head reports that c1 passes placement when nothing walked c1. The design fixes `at` when the run is created and the walk reads `at`.
4. Second failure path, the bug paths of `check-run/nodurable.cfg` and `check-run/nodedup.cfg`: a handle kept only in memory is gone after a restart, and a second ask for the same work starts a second run. The handle is written before the answer, and one run key makes one run.
5. Third failure path, the bug path of `check-run/agentfix.cfg`: an agent's act lowers a shrink-only list, which inverts the list's purpose. Only a person's act writes, and the command that writes is not rendered as a tool at all.

End state: the verdict names the commit the run read, and no file in the repository changed.

### A capability is added and all three bindings gain it

The capability table is the one owner of what the kit can do, and each binding is a rendering of it. [models/port-contract](../daedalus/models/port-contract/README.md) holds that.

| Config | Result |
|---|---|
| `port-contract/design.cfg` | holds in 20 distinct states, depth 6 |
| `port-contract/handwritten.cfg` | breaks `NoDriftedBinding` in 2 steps |
| `port-contract/nogate.cfg` | breaks `ContractMatches` in 2 steps |
| `port-contract/writeoverwire.cfg` | breaks `WriteNeverOverTheWire` in 3 steps |
| `port-contract/removepinned.cfg` | breaks `PinnedStillAnswered` in 4 steps |

1. A pull request adds an entry to the table. Every binding renders from the table, so all three gain the capability at once, and the same change regenerates the committed contract document.
2. A consumer repository moves its pin to the published contract version.
3. Failure path, the bug path of `port-contract/handwritten.cfg`: with each binding keeping its own list, the capability is in the table and in the document and in none of the three ports. That measured result is why the table was chosen over three adapters written by hand.
4. Second failure path, the bug paths of `port-contract/nogate.cfg` and `port-contract/writeoverwire.cfg`: the document is published in a later change and lags the table on main, or a binding over the wire offers the one writing capability.
5. Third failure path, the bug path of `port-contract/removepinned.cfg`: the capability is retired while a live pin still names it, and the consumer's next call is refused for something its own contract promises.

End state: the table, the three bindings, the committed document and the consumer's pin all name the same set of capabilities.
## Runtime view: a rule of the registry is written, promoted and retired

Trigger: an agent declares a new rule of the build kit. The rules and the record shape are in [Daedalus, the rule registry](../daedalus/rule-registry/README.md) (EE-392, EE-429 to EE-436), and the lifecycle is [models/rule-life](../daedalus/models/rule-life/README.md), whose own README replays each step. People: Torian, who sets every threshold and signs every promotion and every retirement. The registry is not built.

```mermaid
sequenceDiagram
  participant A as An agent
  participant C as the claim rule
  participant R as daedalus:check/<rule>
  participant K as the canary corpus
  participant T as Torian
  participant G as the forge, required checks
  A->>C: claims an id
  C-->>A: refused when main or another open pull request holds it
  A->>R: declares the Rule and the suite step that runs it
  A->>K: adds a known-good case
  Note over R: merged; it lands advisory and refuses nothing
  T->>R: sets the threshold and clears before_required
  A->>K: adds the known-bad case
  T->>R: promotes it
  G->>R: a required status check now runs it
  T->>R: later retires it; its id stays spent for ever
```

Node states: a rule's `daedalus:check` node reads written, then advisory, then required, and `retired` once a person retires it. Its state is derived on every read and stored nowhere, as EE-354 requires.

The six configs of `models/rule-life`, measured on 2026-12-18 with four workers:

| Config | Switch | Result |
|---|---|---|
| `rule-life/design.cfg` | every design rule on | holds: all eight invariants over the complete graph, 2,927 distinct states of 13,549 generated, depth 11, 0 left on the queue |
| `rule-life/nocanary.cfg` | a rule may become required before the corpus covers it | breaks `RequiredIsCanaried` in 3 steps, which is the silence the canary corpus exists to prevent |
| `rule-life/advisoryblocks.cfg` | an advisory rule may refuse a pull request | breaks `AdvisoryNeverBlocks` in 4 steps, which is a fitness function with no agreed threshold wired as a gate |
| `rule-life/blindtoprs.cfg` | a claim sees only the ids on main | breaks `OneIdPerRule` in 5 steps, which is how the decision log's own check reads today |
| `rule-life/unwired.cfg` | an entry may land without the suite step that runs it | breaks `RequiredIsWired` in 5 steps, which is the `enforcer-unrun` finding of `check-decisions.ts` |
| `rule-life/reuseid.cfg` | a retired rule's id may be handed on | breaks `OneIdPerRule` in 6 steps, which would silently repoint every decision pinned to that id |

End state: the rule refuses builds only while the registry holds it, a step of the suite runs it and the corpus holds both of its cases; demoting it to advisory stops it refusing anything, and retiring it waits on release migrations (EE-434).

## Runtime view: a capability is pulled and proved

Trigger: a design needs a Daedalus capability that does not exist, and later a consumer runs it. The rules are [named first consumer and readiness from real use](../daedalus/consumer-readiness/README.md) ([EE-437](../../decisions/EE-437.json) to [EE-444](../../decisions/EE-444.json)), neither built, checked by [models/consumer](../daedalus/models/consumer/README.md) and [models/readiness](../daedalus/models/readiness/README.md). People: Torian, who signs the first real finding of each capability.

```mermaid
sequenceDiagram
  participant D as the consuming design PR
  participant K as capability node
  participant C as corpus and health run
  participant R as release workflow
  participant CI as the consumer's pipeline
  participant T as Torian
  D->>K: a consumer's interface request, declared as its own uses edge
  Note over K: unasked to asked, then specified and built as the spec freezes and its tests pass
  D->>C: a known-good and a known-bad case
  C-->>K: the health run sees the rule fire on a seeded bad input
  Note over K: built to canaried
  R->>K: a release tag carries it
  Note over K: canaried to released
  CI->>K: a run from the pinned release, against the consumer's own tree, that gated a merge
  Note over K: one counted use, still released
  T->>K: accepts the finding by message id
  Note over K: released to proven
```

Node states: the capability node's rung is derived on every read and never stored, as `daedalus:module` is. The `daedalus:check` node of the same rule keeps answering registration and authority, which is a different question.

The two design configs hold: TLC holds `PulledNotPushed`, `UnusedIsFlagged`, `NeverFlagsUsed` and `NoDanglingUse` on consumer/design.cfg in 26 distinct states, and `TestsRankLower`, `ProvenFromPinnedRelease`, `ProvenNeedsPerson` and `LadderOrdered` on readiness/design.cfg in 37.

- **Failure: a pushed capability** (consumer/push.cfg breaks `PulledNotPushed` in 1 step). The kit writes a capability nobody asked for, and with no rule that is the default outcome. So the first fact of a capability is somebody else's request, in a file the kit does not write.
- **Failure: no unused flag** (consumer/noflag.cfg breaks `UnusedIsFlagged` in 6 steps). A capability ships, its consumer drops its use, two more releases are cut, and nothing says it is unused. So the flag is derived on every read from the consumer set and the releases since.
- **Failure: an unguarded retirement** (consumer/unguarded.cfg breaks `NoDanglingUse`). A capability is retired while a consumer still points at it. So a retirement is guarded by the flag and carried out as a five-step delete.
- **Failure: the kit's own tests prove it** (readiness/testsprove.cfg breaks `TestsRankLower` in 7 steps). The nightly corpus run exercises the capability against Daedalus's own tree, Torian signs that correct finding, and the rung reads proven though nothing outside the kit ever ran it. So `counts` reads the run's subject, and the corpus runner writes `corpus-case/<id>`.
- **Failure: a branch run counts** (readiness/branchrun.cfg breaks `ProvenFromPinnedRelease`). The same path with a run from the branch under test. So fact 1 comes from `kitRun`, which answers release or branch from the kit checkout and the pin.
- **Failure: nobody signs** (readiness/noaccept.cfg breaks `ProvenNeedsPerson` in 6 steps). A real use alone lifts the capability to proven. So the step from released to proven waits on an acceptance record naming a person's message id.

End state: the capability is at `proven`, its rung is derived from facts other parts own, and nothing the kit did to itself moved it there.

## Runtime view: a build method run walks six stages

The full view is [the build method as a program](../daedalus/build-method-program/README.md), and its model is [models/method-run](../daedalus/models/method-run/README.md). One run starts in `ground`, pins the in-force work instruction version and pstack release, routes inquiry questions in code, advances through `sketch`, suspends in `agree` for a person, then runs `build`, `verify` and `ship` to `done`.

The design config holds: TLC holds `TypeOK`, `BuildRequiresPersonAgreement`, `DisputationRequiresSurvey`, `PinnedInstructionsImmutable` and `IndependentVerifier` on method-run/design.cfg in 128 distinct states.

- **Failure: an agent skips person agreement** (method-run/skipagree.cfg breaks `BuildRequiresPersonAgreement` in 5 states). The run jumps from `sketch` directly to `build` with `agreedByPerson = FALSE`. So `build` is reachable only from `agree` via `person-agree` checked by `wellFormedAgreement`.
- **Failure: an uncontested disputation** (method-run/uncontested.cfg breaks `DisputationRequiresSurvey` in 3 states). A scholastic disputation runs with `surveyPositions = 0`. So the pure code router sends `contested` questions to `standards-survey` unless `surveyPositions >= 2`.
- **Failure: mid-run instruction drift** (method-run/midrundrift.cfg breaks `PinnedInstructionsImmutable` in 4 states). A newer work instruction enters force while a run is live, and the next step reads the new version instead of the pinned version. So every step resolves its prompt strictly from the hash pinned at `start`.
- **Failure: builder self-verifies** (method-run/selfverify.cfg breaks `IndependentVerifier` in 8 states). The builder agent approves its own build and enters `ship`. So `verifier-pass` requires `verifier !== builder` in code.

End state: the run reaches `done` on main with person agreement, pinned instructions and an independent verifier, or ends cleanly in `cancelled`.

## Runtime view: groundwork precedes ideas and people settle human processes

The full view is [groundwork and who runs it](../daedalus/groundwork-and-who-runs-it/README.md), and its model is [models/process-authority](../daedalus/models/process-authority/README.md). A named first consumer pulls groundwork before an idea enters technical processes; deterministic code runs verification, and only a person settles validation and other human-owned processes.

The design config holds: TLC holds `TypeOK`, `GroundworkPulledByConsumer`, `IdeaFollowsGroundwork`, `OnlyPersonSettlesHumanProcess` and `ValidatedRequiresPersonAndProgram` on process-authority/design.cfg.

- **Failure: unpulled groundwork** (process-authority/groundworkunpulled.cfg breaks `GroundworkPulledByConsumer`). Groundwork starts with no named first consumer, building speculative inventory.
- **Failure: idea before groundwork** (process-authority/ideabeforegroundwork.cfg breaks `IdeaFollowsGroundwork`). An idea enters technical work before organizational project-enabling groundwork is ready.
- **Failure: an agent settles a human decision** (process-authority/agentdecides.cfg breaks `OnlyPersonSettlesHumanProcess` and `ValidatedRequiresPersonAndProgram`). An agent marks validation settled without a person's sign-off.

End state: groundwork is pulled by a named consumer, the idea completes deterministic program verification, and a person settles validation.

## Runtime view: physical realization driven ports keep vendors in registry data

The full view is [physical realization ports](../daedalus/physical-realization-ports/README.md), and its model is [models/driven-port](../daedalus/models/driven-port/README.md). Each physical realization role is designed as one open-standard driven port before any adapter exists; adapters live in vendor registry data and are built only when a real user needs one; self-building a tool requires a recorded vendor gap and a person's decision.

The design config holds: TLC holds `TypeOK`, `AdapterNeedsPortAndUser`, `CodeNamesNoVendor` and `SelfBuildRequiresGapAndPerson` on driven-port/design.cfg.

- **Failure: speculative adapter without a user** (driven-port/adapterwithoutuser.cfg breaks `AdapterNeedsPortAndUser`). An adapter is built before any real user needs it.
- **Failure: vendor hardcoded in code** (driven-port/vendorincode.cfg breaks `CodeNamesNoVendor`). A vendor product is named directly in Daedalus code instead of vendor registry data.
- **Failure: self-build without a recorded gap and person decision** (driven-port/buildwithoutgap.cfg breaks `SelfBuildRequiresGapAndPerson`). Daedalus builds a tool without a recorded gap showing no vendor fills it and without a person's determination.

End state: the driven port is defined from its open standard, any adapter is selected purely from registry data on real user need, and any self-build rests on a recorded gap and person decision.

## Order of work

From the plan Torian agreed at 01:27Z:
1. this design on main;
2. five-step lines and decisions;
3. the decision-enforcer gate, the standards catalog check and the stack register;
4. the 13-section view check;
5. the extension SDK;
6. the build-method extension;
7. the codebase audit;
8. one migration (the org, the Daedalus code name, Cloudflare and the three zones).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A view change re-derives every module and spec on the next read ([spec runtime view](#runtime-view-a-build-lands-and-its-spec-goes)); an extension upgrade runs its migration in the same act ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk), rule E4). |
| 2 | answered | Every architecture state is derived on each read from git, so nothing stored can go stale ([The binding](#the-binding)). |
| 3 | answered | A person's act or a check on a pull request starts every run; nothing starts itself ([The binding](#the-binding)). |
| 4 | answered | A declared module with no folder is `declared` and appears in the plan; a lapsed connection shows the actual state as unknown ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). |
| 5 | not applicable | No person step waits inside a run; views wait for verification as D12 shows. |
| 6 | not applicable | No events: the states are derived from git. |
| 7 | answered | The placement check ([placement runtime view](#runtime-view-a-pull-request-adds-a-folder-no-view-declares)), the spec gates ([spec runtime view](#runtime-view-a-build-lands-and-its-spec-goes)) and rules E1 to E4 ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)) catch wrong answers. |
| 8 | answered | The tree walk is linear in module folders, and a module is a folder with a README, never a file ([The binding](#the-binding)). |
| 9 | answered | Merging to main, behind the required checks ([placement runtime view](#runtime-view-a-pull-request-adds-a-folder-no-view-declares)). |
| 10 | answered | Two views declaring one module fail the placement check ([placement runtime view](#runtime-view-a-pull-request-adds-a-folder-no-view-declares)); two extensions declaring one id fail E1 ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). |
| 11 | answered | A retired view leaves its modules orphaned until they are deleted ([placement runtime view](#runtime-view-a-pull-request-adds-a-folder-no-view-declares)); a disabled extension keeps its data read-only ([A5 section 6](../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)). |
| 12 | answered | A person verifies views and enables extensions; agents scaffold and build; code derives every state ([The binding](#the-binding)). |

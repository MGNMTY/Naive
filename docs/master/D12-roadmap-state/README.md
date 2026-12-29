# D12. Roadmap state

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Binding |
| Layer (MOF) | binding |
| Platform (MDA, relative) | specific to the Naive platform's own repository |
| Stage (ISO/IEC/IEEE 15288) | design definition |
| Verification method | analysis: TLA+ models [`models/roadmap/Roadmap.tla`](../daedalus/models/roadmap/Roadmap.tla) (derived.cfg holds in 25 distinct states, stored.cfg breaks in two steps) and [`models/roadmap-plan/RoadmapPlan.tla`](../daedalus/models/roadmap-plan/RoadmapPlan.tla) (its design config holds in 4,778 distinct states, and its 8 bug configs are listed in What TLC checked when the plan changes); the bug paths are in What TLC checked and the runtime views |
| Encoded as schema | yes: the roadmap file as Effect Schema in `packages/daedalus/scripts/roadmap-state.ts` |
| Evidence | tests `packages/naive/src/engine/kinds/roadmap-item-test.ts`, `packages/daedalus/scripts/roadmap-state-test.ts`, `packages/daedalus/scripts/roadmap-state-plan-test.ts` (EE-360); build contract [`kinds/roadmap-item.json`](kinds/roadmap-item.json) |
| Implemented | partly: the `roadmap-item` kind, the plan in `docs/master/roadmap/`, and `packages/daedalus/scripts/roadmap-state.ts` with its preflight plan check and plan chart; a phase as a node on the machine is not built, and the master roadmap (products, exit rows, the derived order, coverage and its index, EE-418) is not built |
| Fold pass | new 2026-12-15, verified by Torian 21:46Z (message cmsg_01TRojivaFzywKqAKrsycdv8GQLVqRkGsGzojpLU9cQjrm) |
| Sources | Torian 2026-12-15 13:50Z ("make sure we're managing the state of all of this"); roadmap doc https://claude.ai/artifact/WtbBZAG6TiZ57V1HtGTv64, section "Keeping track of where the roadmap stands"; [D11](../D11-build-readiness/README.md) (EE-339) as the pattern |
| Placement | Like D11, this view is about building Naive's own repository, which is the IT function's work (APQC 8.0). It moves to C2.8 when that function is re-derived. |

## What it is

The roadmap is the plan from today to the end state, in phases 0 to 6. Each phase holds items such as "B4 program generator" or "Strategy re-derived and built". Nobody records where an item stands by hand. It is a derived kind, `roadmap-item` ([`roadmap-item.ts`](../../../packages/naive/src/engine/kinds/roadmap-item.ts)), on the one machine, and its state is worked out from the records at one commit on every read. `node packages/daedalus/scripts/roadmap-state.ts` prints the result. It is a repo script, not a `naive` command (`naive roadmap` names a business's decision roadmaps).

This follows the same rule as the `build` kind in D11: never store a readiness that you can derive. Here the stored version breaks in two steps (What TLC checked).

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Torian | One master roadmap beside the master design: what each product needs before each phase ends, in an order he can trust, with no dates, and what waits on him. |
| Builders (Claude threads, Hermes, Cursor) | Which work comes next, read from the builder queue in the derived order, and never a plan change made without a person's citation. |
| Reviewers and the verifier | That an item reads done only when its builds merged, its views verified and its phase's exit evidence holds. |
| Our own company | The work to run our business on Naive as its own product partition, while our business's facts stay in our box and our folder stays in the private Dogfood repository. |

## Context

The entity of interest is the master roadmap of this repository: one plan, its products, their phases and items. Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| A person (Torian) | Outside | The intent: products, phases, exit rows, the item set and pins, each cited by `agreed_by`. |
| The master design | `docs/master/` | Each view's header rows and its declared uses edges (`interface.json`). |
| The build readiness view | `docs/master/builds/` and the preflight workflow | Build records merged or not, and the claims and builder queue that read the order. |
| The decision log | `docs/decisions/` | Whether each listed decision is in force. |
| The not-built ledger | `docs/debt/not-built/` | Open entries per covered view. |
| Git | The repository | Every read is at one commit; the plan's history is git's. |

```mermaid
flowchart LR
  P[Person] -- signs intent, agreed_by --> PL[plan.json and items: products, phases, exit rows, pins]
  MD[Master design views and interface.json] -- headers, uses edges --> RS[roadmap-state.ts: derived states, exit, rank]
  PL --> RS
  B[Build records, claims] --> RS
  DEC[Decision log] --> RS
  NB[Not-built ledger] --> RS
  RS -- states and order --> Q[Builder queue]
  RS -- generated --> IDX[Master roadmap index and ROADMAP.md]
  RS -- refuses an uncited change --> PF[Preflight]
```

## Black box

What this view provides to the views written against it, and what it requires, one row per aspect. The required members are declared as `uses` edges in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Every phase's exit traces to the goal of phase 4, our own business run in a box ([The master roadmap](#the-master-roadmap)). | None: the goal is Torian's, signed in the plan. |
| Function | The plan, its states and the derived order inside each phase, read by the builder queue ([Command and doc](#command-and-doc)). | Build records and their readiness: `D11:build`. The builder queue that orders claims by the same rank: `D11:claim`. |
| Authority | Only a person changes the plan's intent; every change cites `agreed_by` ([Command and doc](#command-and-doc)). | A listed decision counts only when a person's decision is in force: `B6:decision`. |
| Behavior | Item states by the first unmet gate; a phase adds `exit-unmet` when its items are done and an exit row's evidence fails ([States](#states-the-first-unmet-gate), [The master roadmap](#the-master-roadmap)). | None beyond the members above. |
| Structure | The plan's records: products, phases, items, exit rows and pins ([The records it reads](#the-records-it-reads)). | None. |
| Derivation | States, the order inside a phase, ROADMAP.md and the index, all computed on read and never stored. | None. |
| Effects | None: the script only reads git. | None. |
| Observation | The plan as a flowchart coloured by state, and what changed since a ref, in every pull request's job summary. | None. |

## White box

How the roadmap meets each face, one row per aspect. Each row names its binding.

| Aspect | How |
|---|---|
| Purpose | Binding: none: the goal is a person's statement in plan.json, read and not computed. |
| Function | The script reads the plan and the records at one commit. Binding: [roadmap-state.ts](../../../packages/daedalus/scripts/roadmap-state.ts). |
| Authority | `--check-plan` refuses an uncited change of intent in the preflight workflow. Binding: [roadmap-state.ts](../../../packages/daedalus/scripts/roadmap-state.ts). |
| Behavior | The `roadmap-item` kind derives the state by gates. Binding: [the roadmap-item contract](kinds/roadmap-item.json). |
| Structure | The plan's schema. Binding: [roadmap-state.ts](../../../packages/daedalus/scripts/roadmap-state.ts). |
| Derivation | Ranking by uses-edge dependents. Binding: [claims.ts](../../../packages/daedalus/scripts/claims.ts). |
| Effects | Binding: none: reads git and writes nothing. |
| Observation | The preflight workflow's job summary. Binding: [preflight.yml](../../../.github/workflows/preflight.yml). |

## The records it reads

1. **The plan**, the only record a person writes for the roadmap (EE-360). [`docs/master/roadmap/plan.json`](../roadmap/plan.json) holds the phases and the `agreed_by` behind the set of items. Each item is its own file, `docs/master/roadmap/items/<id>.json`, so two pull requests that change two items never conflict. An item has an `id`, a `phase` (0 to 6), a `title`, `after` (the items it waits on), `agreed_by`, and what shows it is finished: `views` it finishes, `designs` it needs verified, `decisions` it needs in force and `builds` (D11 build record ids) it needs merged. It may be the one `standing` item (maintenance), a `milestone`, or wait on a named person (`waits_on`, answered by a person's message id). The person gate is a precondition and never shows the item finished. An item whose output is not code, such as an audit's verdicts, names it in `accepts` (`person`, `output`, and `answered_by`, the person's message id once they accept it); an acceptance counts as something to show, and the item reads `built` until it is answered. `scope` records what the item covers beyond its title, as agreed.
2. **The views it covers**, from the header rows that already exist: Stage, Fold pass (verified by), and Implemented.
3. **The not-built ledger**: open entries in `docs/debt/not-built/` whose file is one of the covered views.
4. **The builds**: a listed build is merged when its record `<id>.json` is on the commit read, in either build folder (D11, EE-361). A revert removes the record, so the item regresses on the next read.
5. **The decisions**: a listed decision's `status` must read `in-force`.
6. **The gap tables**: a covered view listed in `packages/daedalus/src/checks/gap-table/` has no gap table yet, so its 12 rows are open and unowned. Every open row in a written table has an owner, because check-gap-table refuses one without a ledger entry.

## States: the first unmet gate

Gates are read in order, and the item is in the state of the first gate that fails.

| Order | Gate | Edge it reads | Fails as |
|---|---|---|---|
| 0 | it is not the standing item | `requires` (`standing/`) | standing, never done |
| 1 | every item in `after` is done | `follows` | waiting |
| 2 | every person it waits on has answered | `requires` (`person/`) | waiting-on-person |
| 3 | it lists a view, design, decision, build or acceptance, or is a milestone | `requires` | unplanned |
| 4 | every design and covered view is on main and verified | `requires` (`design/`, `view/`) | undesigned |
| 5 | every decision it lists is in force | `requires` (`decision/`) | undecided |
| 6 | every covered view has its gap table | `requires` (`view/`) | gapped |
| 7 | every listed build is merged, one of them has acceptance tests, and every covered view reads Implemented: yes | `requires` (`build/`, `tested/`, `view/`) | building |
| 8 | the covered views' not-built ledger entries are closed, their stage reads "implemented and verified", every output it names is accepted, and the recorded use of every listed build goes as it should ([EE-589](../../decisions/EE-589.json)) | `requires` (`view/`, `acceptance/`, `used/`) | built |
| none fail | | | done |

A recorded use is somebody doing, step by step, what the thing is for, as the person it is for ([groundwork](../../../packages/daedalus/src/groundwork/README.md)). It is recorded before the build and fails then, so a build merges while its use fails, and no pull request is refused for it. `usesAt` in [`roadmap-state.ts`](../../../packages/daedalus/scripts/roadmap-state.ts) reads every `*.recording.json` in the folder of the design a build names. A design with no recording beside it counts as failing, because nobody has shown it is used. A build that names no design is not held.

A covered view's own state is the level it has reached (undesigned, gapped, building, built, done), and the item takes the lowest level among its views. An item that lists nothing is unplanned, never done, whatever it follows; a `milestone` lists nothing of its own and is done when everything it comes after is done.

A phase is done when all its items are done, and otherwise it takes the earliest state among them (`rollup`); the standing item never counts. The script computes phases. A phase as a node on the machine is not built.

## Command and doc

- [`node packages/daedalus/scripts/roadmap-state.ts`](../../../packages/daedalus/scripts/roadmap-state.ts) prints each phase, its items and their states, at `HEAD` or `--ref <ref>`. For an item that is not done, it shows the failing gate and what fails it, and for a waiting item its own views' levels. `--json` gives the same output for tools. `--plan <ref>` reads the plan at one commit and the records at another, so today's plan replays against the history. The script refuses a plan with a duplicate item, an unknown item in `after`, a cycle, an item after the standing item, a build listed by two items or an `agreed_by` that names no person's message or EE id (`Refused`). It stops with `CannotRun` when git cannot read the ref or `plan.json` is missing.
- `--mermaid` prints the plan as a flowchart coloured by state, and with `--since <ref>` the items whose state changed, regressions first. The preflight workflow writes both to every pull request's job summary.
- `--check-plan --base <ref> --head <ref>` checks a change to the plan (EE-360) against the commit where it left `--base`; preflight runs it on every pull request: a build record the change adds is listed by an item; no listed build is unlisted, only moved (to the standing item when no other fits); an item removed has its followers rewired onto what it came after, or a follower that loses an earlier item cites the change; any other change to an item's intent gives it a new `agreed_by`, and an item added or removed, or a phase changed, gives `plan.json` a new one. Listing builds and recording a person's answer need no citation.
- `--plan-chart` prints the plan as a chart without states. Nothing is committed: states are printed on read, and a committed chart would go stale on every merge and conflict between pull requests (EE-361). `test.ts` runs `--plan-chart --check`, which renders the page to a temporary file, so a chart that stops rendering from the plan fails the suite.
- `--critical-path` and `--init-roadmap` group each Release by `lifecycle_phase` and V-Model `verification_level` ([lifecycle.md](lifecycle.md)).
- `--requirements` prints [the live state of every requirement](requirements.md), from recorded runs (EE-558).
- The Claude Doc roadmap stays the prose plan; its top note points to `roadmap-state.ts` as live state.
- Roadmap vs critical path: [lifecycle.md](lifecycle.md). It also walks Torian asking where the roadmap stands.

## The master roadmap

The master roadmap is to the plan what the master design is to the architecture (EE-418). Torian agreed to it on 2026-12-18 at 02:10Z without having read it, as a starting point he will enhance later (message cmsg_01TRojivaFzywKqAKrsycdv89vYovBJ4VNdwLD5dcrqt5k), so the index flags it for his review until he answers. The plan names its products, and every phase and item one of them, with exit rows on the phases (built, checked by `problems` in `roadmap-state.ts`). Order, coverage and the index are built; a reader of exit evidence is not built.

1. **Products.** One plan with a `product` field on every item and phase (shape A). The products are `naive`, `daedalus`, `monorepo` (the zones, and bringing other apps in) and `business`. The `business` product holds only the work items for running our own business on Naive (stage 0, our business folder, the import into our box): our business's facts live in our box on the hosted Naive platform, and our folder stays in the private Dogfood repository. Once stage 0 runs, those items move into our box as the business's own plan records. A folder per product (shape B) would copy the plan machinery and need a second resolver for edges across products.
2. **Phases per product.** A phase is `{product, phase, title, exit}`. Each product has its own web app, so the Daedalus product gets its own web app item and phase (the architecture graph, its views and the build queue over Daedalus's HTTP driving port), beside Naive's web app for founders.
3. **Exit criteria as readiness levels.** A phase's `exit` is a list of rows `{capability, level, evidence}`, with levels 1 to 9 after NASA's technology readiness levels ([ISO 16290](ref:iso-16290)), of which the plan uses 3 designed, 5 built, 7 used and 9 dogfooded: designed (the view verified), built (its builds merged), used (a named consumer's uses edge, the consumer-readiness rule) and dogfooded (our business ran it, counted on its timeline). A phase is done only when its items are done and every exit row's evidence holds; otherwise it reads `exit-unmet`. Nothing is called dogfooded without that evidence. Until a reader per level is built, a row holds when it names `met_by`, a person's message or EE id attesting it.
4. **Order computed, intent signed.** A person signs the products, phases, exit rows, the item set and any `pin` (an item placed first in its phase), each with `agreed_by`. The order inside a phase is derived on every read: items ranked by how many other items depend on them through their views' uses edges, the same rank the builder queue uses for views. It is never stored.
5. **Coverage.** Every view is in exactly one item and every build record is listed by one item; tracing not-built ledger lines is not built. A shrink-only baseline holds today's misses (EE-409): the SDKs, plans, nouns and metrics, and business folder views in no item, the programs view in three, and the unlisted build records.
6. **No dates.** The plan holds order only; measured throughput (the token line, cycle time per build) may later project when.
7. **The index.** A README in the roadmap folder, generated: per product, its phases with exit rows, the items in derived order, their states ([done only when closed](lifecycle.md#when-an-item-reads-done)) and what waits on a person, including the decisions a person agreed to without reading, listed in plan.json's `owed_reads` (`{decision, what}`, closed by `answered_by`). It is linked from the master design's README beside the views.

## What TLC checked

`Truthful`: the state shown for every item equals the state computed from the views and the items it comes after.

Bug path ([`stored.cfg`](../daedalus/models/roadmap/stored.cfg), each item's state stored and updated only when its own view changes). At the start, item 2 is `waiting`. Item 2's view moves to designed, so the store rewrites item 2 as `undesigned` and loses the fact that item 1 is not done. The same happens in reverse when a done view is reopened (a new not-built line appears): items after it keep showing open. The design refuses this by deriving every item's state on every read. `derived.cfg` holds the rule over all 25 reachable states.

## What TLC checked when the plan changes

[`RoadmapPlan.tla`](../daedalus/models/roadmap-plan/RoadmapPlan.tla) models items added, removed and rescoped midway, builds opened, merged and reverted, a person gate and the standing item. Its rules (done means something was built and tested) and each bug config's shortest path are in [its README](../daedalus/models/roadmap-plan/README.md).

| Config | Result |
|---|---|
| `roadmap-plan/design.cfg` | holds in 173,764 distinct states |
| `roadmap-plan/no-rewire.cfg` | breaks `OrderKept` |
| `roadmap-plan/drop-builds.cfg` | breaks `NoOrphanBuild` |
| `roadmap-plan/no-list-check.cfg` | breaks `NoOrphanBuild` |
| `roadmap-plan/cycle-allowed.cfg` | breaks `NoCycle` |
| `roadmap-plan/follow-standing.cfg` | breaks `NothingFollowsStanding` |
| `roadmap-plan/gate-ignored.cfg` | breaks `PersonGateHolds` |
| `roadmap-plan/vacuous-done.cfg` | breaks `DoneMeansShown` |
| `roadmap-plan/accept-unanswered.cfg` | breaks `DoneMeansShown` |
| `roadmap-plan/plan-counts.cfg` | breaks `DoneMeansShown` |
| `roadmap-plan/use-ignored.cfg` | breaks `DoneMeansUsed` |
| `roadmap-plan/uncited.cfg` | breaks `AllCited` |

The first design let a rescope drop a merged build; TLC broke `NoOrphanBuild` when the build was later reverted, so a listed build is now never unlisted, only moved.

## What TLC checked for a phase's exit and order

[`PhaseExit.tla`](../daedalus/models/roadmap-exit/PhaseExit.tla) models one phase: items finish and reopen, exit evidence holds and regresses, uses edges change, and an agent proposes a pin that a person signs. Its rules: a phase reads done only when every exit row's evidence holds (`ExitHolds`), the order shown is the order the current uses edges and signed pins give (`RankFresh`), and an unsigned pin moves nothing (`PinSigned`). [Its README](../daedalus/models/roadmap-exit/README.md) gives each bug path.

| Config | Result |
|---|---|
| `roadmap-exit/design.cfg` | holds in 7,810 distinct states |
| `roadmap-exit/no-exit-check.cfg` | breaks `ExitHolds` in 3 steps |
| `roadmap-exit/stored-rank.cfg` | breaks `RankFresh` in 1 step |
| `roadmap-exit/unsigned-pin.cfg` | breaks `PinSigned` in 1 step |

## Runtime view: a phase reaches its exit

Trigger: the last item of a phase merges its last build. The phase is the Daedalus product's phase 0, with an exit row "the build kit, level used: a named consumer pins a release".

```mermaid
sequenceDiagram
  participant B as Builder
  participant GH as GitHub (merge)
  participant RS as roadmap-state.ts
  participant Q as Builder queue
  participant P as Torian
  B->>GH: last build of the phase's last item merges
  GH-->>RS: next read at main
  RS->>RS: items: all done (gates 0 to 8)
  RS->>RS: exit row: consumer's uses edge to a released pin? no
  RS-->>Q: phase daedalus/0 reads exit-unmet, row "used" fails
  RS-->>P: index shows the phase and the failing row
  P->>GH: a consumer pins the release (a cited plan change or a consumer's PR)
  GH-->>RS: next read
  RS-->>P: phase daedalus/0 done
```

1. The builder's pull request merges. Node: the item's `roadmap-item`, state `built` then `done` on the next read; the build's `build` node, state `merged`.
2. `roadmap-state.ts` reads the phase at main. Every item is done, so it reads the exit rows. Node: the phase (computed by the script; a phase as a node on the machine is not built), state `exit-unmet`.
3. The exit row's evidence is a consumer's uses edge to a released pin; none exists, so the row fails, and the index lists it under the phase.
4. Failure path, the TLC bug path of `no-exit-check.cfg`: a design that reads a phase as done when its items are done shows the phase done in step 3, with no consumer ever having used the kit. The design reads the exit rows on every read, so the phase stays `exit-unmet`.
5. Second failure path, the TLC bug paths of `unsigned-pin.cfg` and `stored-rank.cfg`: while the phase waits, an agent proposes a pin to move its own item first, or a uses edge is added and a stored order keeps the old first place. The design counts a pin only once its `agreed_by` names a person's message or an EE id, and derives the order on every read, so the builder queue keeps the order the uses edges give.
6. A person acts: a consumer pins a release, or Torian changes the exit row in a cited plan change. The next read shows the phase done.

End state: the phase reads done only with every exit row's evidence holding, and the next phase's first items move up the builder queue.

## Runtime view: an item is removed while its build is in flight

This scenario walks the bug paths of `no-rewire.cfg` and `drop-builds.cfg`. Items a, b and c come in that order, and b lists build w whose pull request is open.

```mermaid
sequenceDiagram
  participant P as Person (pull request to docs/master/roadmap/)
  participant W as preflight workflow (packages/daedalus/scripts/roadmap-state.ts --check-plan)
  participant R as Repository main
  P->>W: delete items/b.json, plan.json agreed_by = the person's message
  alt c still lists b in after (dangling)
    W-->>P: FAIL c comes after unknown item b
  else c's after is emptied (no-rewire.cfg)
    W-->>P: FAIL c no longer comes after a: rewire it, or give c a new agreed_by
  else w is no longer listed (drop-builds.cfg)
    W-->>P: FAIL build w was listed by b and no item lists it now
  else the design: c after a, w moved to maintenance
    W-->>P: pass, and the job summary shows "removed b"
    P->>R: merge
    R->>R: next read: c waits on a, maintenance lists w
  end
```

End state: the order a before c holds, the open pull request for w is still on the roadmap under maintenance, and nothing was stored.

## Runtime view: a requirement's code changes after it passed

The code changes after a proof passes ([drawn](requirements.md)). Each broken [model](../daedalus/models/requirement-state/README.md) says passing, against `PassingIsTrue`:

| Config | The walk | Result |
|---|---|---|
| `requirement-state/design.cfg` | any order of edits and runs | holds in 3,154 states |
| `trust-latest.cfg` | a line breaks; the design reads stale | breaks |
| `key-by-commit.cfg` | the same, not committed | breaks |
| `record-anyway.cfg` | saved while its proof runs; the design records nothing | breaks |
| `stand-in-passes.cfg` | the proof met a stand-in, not the real service | breaks |
| `empty-passes.cfg` | no test runs; the design reads built | breaks |

## Runtime view: a plan change the preflight refuses

This scenario walks the bug paths of `no-list-check.cfg`, `cycle-allowed.cfg`, `follow-standing.cfg` and `uncited.cfg`, and the derived states `gate-ignored.cfg`, `vacuous-done.cfg`, `accept-unanswered.cfg`, `plan-counts.cfg` and `use-ignored.cfg` get wrong. Each failure is a seeded bad input in the plan, accept, tested or used test of [`packages/daedalus/scripts/`](../../../packages/daedalus/scripts/).

```mermaid
sequenceDiagram
  participant P as Person or agent (pull request)
  participant W as preflight workflow (packages/daedalus/scripts/roadmap-state.ts --check-plan)
  participant M as machine (roadmap-item kind)
  alt no-list-check.cfg: adds docs/master/builds/w.json, and no item lists w
    W-->>P: FAIL build record w is not listed by any roadmap item
  else cycle-allowed.cfg: a after b, b after a
    W-->>P: FAIL cycle through a
  else follow-standing.cfg: a after maintenance
    W-->>P: FAIL a comes after the standing item maintenance, so it could never start
  else uncited.cfg: b gains an item in after, agreed_by unchanged
    W-->>P: FAIL b changes what was agreed: cite the person's message or EE id
  else the design: each change cited, every build listed
    W-->>P: pass
  end
  Note over M: gate-ignored.cfg: an item that waits on Torian reads waiting-on-person, whatever its builds
  Note over M: vacuous-done.cfg: an item that lists nothing reads unplanned, never done
  Note over M: accept-unanswered.cfg: an item whose output Torian has not yet accepted reads built, not done
  Note over M: plan-counts.cfg: an item whose only merged build lists no acceptance test reads building
```

End state: only a plan that keeps every rule reaches main, and every read derives states from it.

## Runtime view: an item's own view moves while the item it follows is not done

This scenario replays the bug path of [`stored.cfg`](../daedalus/models/roadmap/stored.cfg), and shows how the derived design answers it. Item 2 comes after item 1, and each item covers one view.

```mermaid
sequenceDiagram
  participant P as Person (pull request to a view)
  participant R as Repository main
  participant M as machine (roadmap-item kind)
  Note over R: item 1's view absent, item 2's view absent
  R->>M: read: item 1 undesigned, item 2 waiting
  P->>R: merge: item 2's view is designed
  alt stored.cfg: each item's state is stored and rewritten only for the item whose view changed
    R->>M: the store rewrites item 2 from its own view
    Note over M: item 2 shows undesigned, and Truthful breaks: item 1 is not done
  else derived.cfg, the design: nothing is stored
    R->>M: read: derive every item again
    Note over M: item 2 still shows waiting, and Truthful holds
  end
```

End state: item 2 shows `waiting` until item 1 is `done`, however far item 2's own view moves. Because the state is derived on every read, the test "waiting comes first, and names the items it waits on" in [`roadmap-item-test.ts`](../../../packages/naive/src/engine/kinds/roadmap-item-test.ts) checks this end state: an item that follows an unfinished item reads `waiting` whatever its own view says.

## Relationships

| View | Relationship |
|---|---|
| The build readiness view | Build records, claims and the builder queue; the queue reads this view's order. |
| The Decisions view | A listed decision counts only when in force. |
| The master design index | The index of views this roadmap covers, one item per view. |
| The nouns and metrics view | Throughput, once measured, is a metric. |
| The consumer readiness design | The "used" readiness level reads a consumer's uses edge. |

## Models

[Roadmap.tla](../daedalus/models/roadmap/Roadmap.tla) (derived states), [RoadmapPlan.tla](../daedalus/models/roadmap-plan/RoadmapPlan.tla) (the plan while it changes) and [PhaseExit.tla](../daedalus/models/roadmap-exit/PhaseExit.tla) (a phase's exit and order). Each bug config is walked in What TLC checked and the runtime views.

## Quality

| Quality | Target | Measured by |
|---|---|---|
| Truthfulness | No state, order or index is stored where it can be derived. | The three models and the staleness check on ROADMAP.md (built); the index's check is not built. |
| Coverage | Every view in exactly one item. | The coverage check is not built; its baseline starts at five views. |
| Authority | No change of intent without a person's citation. | `--check-plan` in the preflight workflow (built). |
| Cost | A read is local and takes seconds. | The preflight job time. |

## Standards

- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): the system of interest, which the plan calls a product.
- [ISO 16290](ref:iso-16290): technology readiness levels, the scale of exit rows.
- [ISO/IEC/IEEE 42010:2022](ref:iso-iec-ieee-42010): the master design whose views the roadmap covers.
- [TLA+](ref:tla-plus): the three models; [arc42](ref:arc42) section 6: the runtime views.

## Decisions

| Decision | What it says | Enforcer |
|---|---|---|
| EE-360 | The roadmap is live state: one file per item, derived states, `--check-plan`. | `roadmap-state-plan-test.ts` |
| EE-409 | A check that starts with violations ships a shrink-only baseline. | the preflight baselines registry |
| EE-418 | The master roadmap: products, phases per product, exit rows, derived order, coverage, no dates, the index; agreed without being read. | needs judgment until the master roadmap builds land |

## Open work

The `master-roadmap` item's four open builds, not built: `roadmap-coverage`, `roadmap-rank`, `roadmap-exit` and `roadmap-index`.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Changing the plan is a pull request to an item file or plan.json; states are derived, so nothing is left to migrate ([The records it reads](#the-records-it-reads)). |
| 2 | answered | Derived on every read ([What TLC checked](#what-tlc-checked)). |
| 3 | answered | A person's command or a tool reading it; it never starts itself ([Command and doc](#command-and-doc)). |
| 4 | answered | An item that names a view missing from main fails gate 4. A missing plan.json fails closed: git cannot read it, and the script stops with `CannotRun` ([Command and doc](#command-and-doc)). |
| 5 | not applicable | No person step: a person moves the state only by acting on what it reads. |
| 6 | not applicable | A pure read. |
| 7 | answered | A view's header is written by agents; "verified by" must cite a message or decision id that a check resolves ([D11](../D11-build-readiness/README.md), decided 20:56Z). |
| 8 | answered | Bounded by the size of the repository; reads are local, with no model call ([Command and doc](#command-and-doc)). |
| 9 | not applicable | Nothing leaves. |
| 10 | not applicable | Reads only. |
| 11 | answered | A dropped item's file is deleted in a cited pull request that rewires its followers and moves its builds, and git keeps its history ([Command and doc](#command-and-doc)). |
| 12 | answered | Anyone may read it; only a merged pull request changes the plan, and a change to its intent must cite a person's message or decision id, which `--check-plan` checks in the preflight workflow ([Command and doc](#command-and-doc)). |

## Gap table for `roadmap-item`

| # | State | Answer |
|---|---|---|
| 1 | answered | The kind has no stored state, so a change to its gates needs no migration ([States](#states-the-first-unmet-gate)). |
| 2 | answered | Derived on every read, never stored ([What TLC checked](#what-tlc-checked)). |
| 3 | answered | It has no events; it is derived when the script reads it ([Command and doc](#command-and-doc)). |
| 4 | answered | A view missing from main reads as undesigned, and an unknown level counts as undesigned ([States](#states-the-first-unmet-gate)). |
| 5 | not applicable | No person step and no wait. |
| 6 | not applicable | No events, so nothing can arrive twice. |
| 7 | answered | Its inputs are header rows a check keeps honest ([D11](../D11-build-readiness/README.md) "verified by"). |
| 8 | answered | One node per item and view, read locally ([Command and doc](#command-and-doc)). |
| 9 | not applicable | Nothing leaves. |
| 10 | not applicable | Reads only. |
| 11 | answered | An item whose file is removed stops being derived; git keeps its history ([The records it reads](#the-records-it-reads)). |
| 12 | answered | Every event is refused (`no-event`); only a merged pull request to the plan changes it ([Command and doc](#command-and-doc)). |

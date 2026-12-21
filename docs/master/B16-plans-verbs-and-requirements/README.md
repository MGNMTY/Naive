# B16. Plans, verbs and requirements

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | independent of the Naive platform's realization |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | concept, being considered: Torian asked for it as part of the architecture "we're actually considering" (2026-12-16 01:39Z, message cmsg_01TRojivaFzywKqAKrsycdv8LsUWs4ExZt4xLnfFAcM8Xh). Each section below names the message that agreed it. |
| Verification method | analysis: [TLA+](ref:tla-plus) models [Plan.tla](models/plan/Plan.tla), [Funds.tla](models/plan/Funds.tla), [NoneFound.tla](models/failure-modes-1-1-1/NoneFound.tla), [ObligationRequest.tla](models/failure-modes-1-1-1/ObligationRequest.tla) and [SourceHash.tla](models/failure-modes-1-1-1/SourceHash.tla) (14 TLC configs verified) |
| Evidence | [models/plan/Plan.tla](models/plan/Plan.tla), [models/plan/Funds.tla](models/plan/Funds.tla), [models/failure-modes-1-1-1/NoneFound.tla](models/failure-modes-1-1-1/NoneFound.tla), [models/failure-modes-1-1-1/ObligationRequest.tla](models/failure-modes-1-1-1/ObligationRequest.tla), [models/failure-modes-1-1-1/SourceHash.tla](models/failure-modes-1-1-1/SourceHash.tla) |
| Encoded as schema | no (except built E1/E5/E7/E8 failure-mode fixes in Strategy 1.1.1) |
| Implemented | partly: EE-345 failure-mode fixes in [p1-1-1.ts](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts) and [sources.ts](../../../packages/naive/src/engine/program/sources.ts); plan types, verb catalog and funds check are unbuilt |
| Fold pass | new 2026-12-16; 13-section spec 2026-12-19 |
| Sources | Fold thread, 2026-12-15 22:06Z to 2026-12-16 01:39Z; EE-095, EE-345 |
| Serves | FD1 (one graph), FD3 (signed acts, one door), FD6 (decisions), FD8 (code decides, models answer) |

## 1. Stakeholders and concerns

| Stakeholder | Concern | How this view answers it |
|---|---|---|
| Founder and function leads | Commit roadmaps and budgets without dangling items, two plans in force at once, or projects starting without real money | Plan versions have at most one committed version (`OneInForce`), person-only commit (`PersonCommits`), item existence checks (`NoDanglingItems`) and live balance derivation (`NoUncoveredStart`) |
| Finance holder | Control encumbrances against live bank balances and surface every item a cut would defund | Allocations serialize at the door; funded is derived on every read from original bank balances; defunding is proposed explicitly with person waits |
| Program authors and verifiers | Know what inputs, controls, instruments and failure handlers every element verb requires without coupling children to the whole graph | Verb catalog and frame rules declare required instruments and inherited failure modes (T1 to T9); parents wire requirements down |
| Risk and compliance owner | Ensure regulatory obligations and possible infringements never stay buried in prose notes | E5 and E7 exit checks refuse completion until a typed `B8:request` reaches Risk and compliance; E8 hashes cited sources for staleness |

## 2. Context

This view covers four things: what a plan is (and where a roadmap fits among plans); the verb catalog and frame rules; how levels narrow verbs and declare effects and failure modes; and how elements discover requirements without knowing the graph.

### Plan is a superset; roadmap is one class

A plan is a stored statement of intended or expected future action over time. Under the superset rule of [B5](../B5-needs-amendments-and-the-membership-test/README.md), Plan is never written directly. Each class has its own writer, and Plan as a whole is a derived union owned by the venture (level 0).

Two fields separate plan classes:
- **Schedules:** what moves over time (changes, money, people, materials, assets).
- **Stance:** either a **commitment** (we intend this, and a person commits it, e.g. PCF 9.1.2.2 budgets) or an **expectation** (we think this will happen, computed from stored assumptions, nobody commits it, e.g. PCF 9.1.2.4 financial forecasts). PCF 9.1.2.5 variance analysis compares the two.

The PCF draws the stance line itself:

- 9.1.2.2 "Prepare periodic budgets and plans" is a commitment.
- 9.1.2.4 "Prepare periodic financial forecasts" is an expectation.
- 9.1.2.5 "Perform variance analysis against forecasts and budgets" compares the two.

So a financial projection is a forecast, a sibling of the budget, and not a roadmap.

A **roadmap** is the commitment class that schedules changes to what the business is or offers: horizons (dated or now/next/later), themes or goals, firmness per item (committed, planned, exploring), and links across market need, product and technology (Phaal). A roadmap places items without owning them; its owners follow [B7](../B7-ownership-and-master-records/README.md) lowest common ancestor: Strategic (1.3.3, 1.3.7 -> 1.3), Product (2.1.1.3, 2.1.1.5, 2.1.1.6 -> 2.1), Customer experience (1.2.8.4 -> 1.2), IT transformation (8.1.4.9 -> 8.1).

Every plan class has three parts: **stored** (versions or assumptions), **computed** (item states, variance, forecast figures; [D12](../D12-roadmap-state/README.md) `roadmap-item` is Naive's own computed part), and **compiled** (key document per audience, [B9](../B9-documents-and-snapshots/README.md)). Agreed 2026-12-15 22:24Z to 2026-12-16 00:27Z (message cmsg_01TRojivaFzywKqAKrsycdv8TKZiN3KAz4kzCVswKrg6ne).

## 3. Black box

| Aspect | Contract |
|---|---|
| Purpose | Unify plans (commitments and expectations), verb frames, element failure-mode declarations and requirement discovery into one platform-independent metamodel so every commitment is backed by live funds and every failure has a declared handler. |
| Function | Classify plans by schedule and stance; map each verb+object frame to its output type, controls, instruments, mechanisms, person step and failure template (T1 to T9); narrow verbs and objects down levels 1 to 6; discover requirements from verb ancestors and check parent wiring; gate project starts on live derived funds availability. |
| Authority | Only a person commits a plan version (`PersonCommits`), decides a budget allocation (roadmap owner proposes, Finance holder decides), confirms a none-found market outcome (`NoneMetOnlyApproved`), or resolves a defunded project wait (deadline climbs to CEO, never a model). |
| Behavior | Committed plan version lifecycle: draft -> proposed -> committed -> superseded (plus withdrawn), with at most one version in force (`OneInForce`) and no dangling placed items (`NoDanglingItems`). Commitment guards are acyclic; proposal loops are bounded by policy rounds; computations are acyclic or bounded solvers. |
| Structure | Plan classes (stored versions/assumptions, computed state/variance, compiled documents), verb-frame catalog rows on the Naive platform, element Effect declarations (Success, Failures, Requirements), and encumbrance allocations per budget line. |
| Derivation | Funded state is derived on every read from live balance facts (cash fetched from bank + policy inflows - committed spend), never stored (`NoUncoveredStart`). Balance origin sets grade: bank-fetched is "original", person-stated is "funded (stated)", harness-claimed never counts. Plan as a whole is a derived union of its classes. |
| Effects | Door-admitted signed acts commit plan versions, serialize allocations on a budget line, and raise typed `B8:request` nodes for missing inputs (`RecordMissing`), obligations (E5), infringements (E7), and plan amendments. Cited URLs are fetched and SHA-256 hashed on read (E8). |
| Observation | Plan versions record input versions for staleness ([B15](../B15-programs/README.md)); variance against actuals triggers replanning; source hashes record `sha256`, `fetched` and `changed` status; losing competing items keep their recorded decision reason; lower-graded outcomes (none-found, stated balance, missing optional inputs, rescoped projects) carry explicit grades. |

## 4. White box

| Aspect | Realization and binding |
|---|---|
| Purpose | Realized as a metamodel over B1:element and B15:workflow-run; built failure-mode fixes live in [p1-1-1.ts](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts) and [sources.ts](../../../packages/naive/src/engine/program/sources.ts), while plan types, verb frames and funds checks remain open work. |
| Function | Built E1/E5/E7/E8 handlers in [p1-1-1.ts](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts) and [sources.ts](../../../packages/naive/src/engine/program/sources.ts); verb catalog, frame/qualia checks, bound/narrowing checks and design-time requirement checks bind to the term engine (EE-095, [ontology.json](../../../packages/naive/src/terms/ontology.json)). |
| Authority | Door enforcement of person-only plan commit and serialized line allocations binds to B12:permission ([B12](../B12-authority-and-threat-model/README.md)) and B14:role ([B14](../B14-operators/README.md)), verified in [Plan.tla](models/plan/Plan.tla) and [NoneFound.tla](models/failure-modes-1-1-1/NoneFound.tla). |
| Behavior | Plan versioning (`OneInForce`, `PersonCommits`, `NoDanglingItems`) is modeled in [Plan.tla](models/plan/Plan.tla); funds derivation (`NoUncoveredStart`) in [Funds.tla](models/plan/Funds.tla); Strategy 1.1.1 failure modes in [NoneFound.tla](models/failure-modes-1-1-1/NoneFound.tla), [ObligationRequest.tla](models/failure-modes-1-1-1/ObligationRequest.tla) and [SourceHash.tla](models/failure-modes-1-1-1/SourceHash.tla). |
| Structure | Request records use B8:request ([request.schema.json](../../../packages/naive/src/records/request.schema.json)); computed build-roadmap items use D12:roadmap-item ([D12](../D12-roadmap-state/README.md)); compiled plan documents use B9:document ([B9](../B9-documents-and-snapshots/README.md)); plan commitment records have no schema yet (none: unbuilt, see Open work). |
| Derivation | Live funds availability derivation is verified in [Funds.tla](models/plan/Funds.tla) (binding: none: funds check is unbuilt); source-hash staleness detection is built in [sources.ts](../../../packages/naive/src/engine/program/sources.ts). |
| Effects | Obligation and infringement requests emit B8:request records in [p1-1-1.ts](../../../packages/naive/src/functions/strategy/programs/p1-1-1.ts); bank balance fetches route through outside connectors ([A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md), A5:extension-install); compensation has no helper in vendored Effect workflow (binding: none: custom undo or upstream contribution needed). |
| Observation | Source citation hashes (`sha256`, `fetched`, `changed`) are written by [sources.ts](../../../packages/naive/src/engine/program/sources.ts); plan-level variance and decision ranking telemetry bind to B6:decision ([B6](../B6-decisions/README.md)) and B15:workflow-run ([B15](../B15-programs/README.md)). |

### Verb catalog, narrowing and effects

Each element has a content verb and a generic verb (MIT Process Handbook: create, modify, preserve, destroy, combine, separate, decide, manage). Each verb class gets a catalog row on the Naive platform (keyed on output class as well as verb word):

| Part | Meaning |
|---|---|
| Output type | stored, computed or compiled |
| Controls it needs | the rules and the plans in force that constrain it |
| Instruments that help it | key documents, records, decision frames, models |
| Mechanisms allowed | code, worker, person, or an outside system through a connector |
| Person step | whether a person must decide, commit or approve |

The element declares its full [IDEF0](ref:idef0) ICOM contract ([B2](../B2-the-element-contract-icom/README.md)).

A check compares each element with its verb class's row. Every expected instrument the element does not declare is a finding: either a gap Naive should fill itself, or a connector to offer ([A5](../A5-sdks-and-variation-points/README.md), [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md)). The check is not built.

Plan pairs with monitor: variance against actuals (9.1.2.5) triggers replanning, and a plan version records the input versions it used so [B15](../B15-programs/README.md) staleness applies. Agreed 2026-12-16 00:43Z (message cmsg_01TRojivaFzywKqAKrsycdv8KnGdRZLsMuS7DdHYdw5rmf).

Verbs narrow by level (1 to 2: governance verbs manage/develop/govern; 3 process: catalog classes plan/design/produce/deliver/monitor/assess/decide; 4 activity: outcome verbs only; 5 task: draft/compute/compile/decide/approve/request; 6 step: closed step grammar). Vague verbs are forbidden below level 3; "decide" is person-only at every level. Full APQC calibration, FrameNet/VerbNet frame rules, Pustejovsky qualia roles, ending bounds, T1 to T9 templates and Strategy 1.1.1 E1 to E8 worked examples live in [verbs-and-failure-modes.md](verbs-and-failure-modes.md).

The frame catalog, the qualia roles, the bound check and the narrowing check are not built.

Agreed 2026-12-16 02:02Z and 02:11Z (messages cmsg_01TRojivaFzywKqAKrsycdv81wdAT28P3cxQ2L39sZvzqN, cmsg_01TRojivaFzywKqAKrsycdv8PiXV9C7vZ9p6WYXeNyhchm) and 2026-12-16 00:59Z (message cmsg_01TRojivaFzywKqAKrsycdv84Us52B55TELubywtxPtSMm).

Every element declares its effects via Effect<Success, Failures, Requirements>, mapping every outcome to a node state (waiting, open, met, unmet, handled, escalated, ended). Unhandled failures climb step -> task -> activity -> process; any failure reaching level 1 unhandled is refused statically. Missing inputs fail with `RecordMissing` ([B8](../B8-inputs-import-fail-request/README.md)). Agreed 2026-12-16 01:52Z (message cmsg_01TRojivaFzywKqAKrsycdv8JYwnzbBNvXJQFdNTdHhkR7).

Requirements are discovered from verb ancestors and verified at design time against parent wiring ([B1](../B1-levels-0-to-6/README.md)); missing cross-function needs become proposed amendments. Agreed 2026-12-16 01:04Z (message cmsg_01TRojivaFzywKqAKrsycdv8LNuyWYh5zddgSwD9VNxKez), with Torian's correction that the roadmap does need the budget.

### 6.1 Funded is a gate, and a real check

- **Funded is a state of the item:** a roadmap item cannot move from planned to committed, nor its project from open to building, until funded.
- **Funding comes from an allocation act:** roadmap owner proposes, Finance holder decides; allocations on a line never exceed the line; the door serializes allocations on a line.
- **Competing items are ranked, then chosen:** [B6](../B6-decisions/README.md) ranks by strategic priority and a person chooses (no first-come-first-served, no automatic split; losing items keep their recorded reason).
- **Money is checked and derived on every read:** encumbrances stay within available balance (bank-fetched cash + policy inflows - committed spend), never stored. Bank-fetched is "original", person-stated is "funded (stated)", harness-claimed never counts. Estimates use committed figure plus policy contingency.
- **Defunding is proposed, never silent:** a cut lists every funded item it would defund; each defunded project holds on a person wait with a deadline escalating to CEO (never a model) to refund, rescope (graded lower) or stop (retire act); committed spend is honoured. Agreed 2026-12-16 01:27Z to 01:33Z (messages cmsg_01TRojivaFzywKqAKrsycdv89caxL7Uu25cBnDZz7Esf7K, cmsg_01TRojivaFzywKqAKrsycdv8943BndFCD8MonamczdTTuT, cmsg_01TRojivaFzywKqAKrsycdv8RiETFF1mY178kHoicDqYdE).
- **Cycles:** commitment guards must be acyclic (static check); proposal loops (e.g. budget <-> roadmap) are bounded by policy rounds and ended by a person committing; computations are acyclic or solved by a bounded code solver with a tagged non-convergence error. Founder attention is measured by the decision-load detector of [B14](../B14-operators/README.md). Elements pin to a verb catalog version. Agreed 2026-12-16 01:35Z (message cmsg_01TRojivaFzywKqAKrsycdv87DJtn6qk3CfgM8TSjp5kRq).

## 5. Relationships

| Target view | Kind or rule | Direction | Why |
|---|---|---|---|
| [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md), [A5](../A5-sdks-and-variation-points/README.md) | outside boundary, A5:extension-install | uses | Bank balance connectors and missing-instrument connector gaps |
| [B1](../B1-levels-0-to-6/README.md), [B2](../B2-the-element-contract-icom/README.md) | B1:element, ICOM contract | uses | Parent requirement wiring and element ICOM declarations |
| [B4](../B4-output-types-and-derivation/README.md), [B5](../B5-needs-amendments-and-the-membership-test/README.md) | output types, B5:idea-slot | uses | Verb output classes and Plan superset rule |
| [B6](../B6-decisions/README.md), [B7](../B7-ownership-and-master-records/README.md) | B6:decision, B7:route | uses | Competing-item ranking, person commits, and roadmap LCA ownership |
| [B8](../B8-inputs-import-fail-request/README.md), [B9](../B9-documents-and-snapshots/README.md) | B8:request, B9:document | uses | Missing-input/obligation/infringement requests and compiled plan documents |
| [B12](../B12-authority-and-threat-model/README.md), [B14](../B14-operators/README.md) | B12:permission, B14:role | uses | Door admission, serialized line allocations, CEO escalation and founder decision-load |
| [B15](../B15-programs/README.md), [D12](../D12-roadmap-state/README.md) | B15:workflow-run, D12:roadmap-item | uses | Plan staleness, durable person waits, and computed build-roadmap items |

## 6. Runtime view

### Scenario 1. Main path: the founder commits a reprioritized product roadmap

```mermaid
sequenceDiagram
  box Hosted (Naive platform)
    participant W as web app
    participant D as door
    participant F as funds check
  end
  box Outside
    participant P as founder
    participant B as bank (connector)
  end
  P->>W: move feature F from later to now (working copy)
  W->>D: draft roadmap (product) v4, propose
  Note over D: roadmap v4: none -> draft -> proposed
  P->>D: commit v4 (signed act)
  D->>D: every placed item exists?
  D->>F: is F's project funded?
  F->>B: fetch balance (original, fresh)
  alt covered
    F-->>D: funded (original)
    Note over D: v4 proposed -> committed; v3 committed -> superseded
    Note over D: F's project open -> building allowed
  else not covered or stale
    F-->>D: unfunded
    Note over D: v4 committed, F stays planned with the reason; its project stays open
  end
```

- **Where each step runs.** The working copy and the door run on the hosted Naive platform. The balance comes from the bank through the business's connector, and Nango holds the token.
- **Failure.** If an item is gone at commit, the act is refused. If the bank connector is down, the balance is stale, so F stays unfunded and the founder sees why.
- **End state.** v4 is in force and every funded item is backed by a fresh original balance.
- **Built or not built.** The door, signed acts and Nango connections are built. Plan types, versions, the funds check and the working copy are not built.

### Scenario 2. Plan and funds bug paths refused

- **Two plans in force (`plan-twoinforce.cfg`):** Without atomic supersede on commit, committing v4 leaves v3 committed too (`OneInForce` breaks). With atomic supersede in the commit act, v3 moves to superseded as v4 commits.
- **Agent commits a plan (`plan-agentcommits.cfg`):** Without the person-only gate, an agent moves v4 from proposed to committed (`PersonCommits` breaks). The door refuses non-person commit acts.
- **Dangling placed item (`plan-dangling.cfg`):** Without the existence check at commit, a roadmap commits placing a deleted item (`NoDanglingItems` breaks). The door checks every placed item exists before admitting commit.
- **Stored funded flag (`funds-stored.cfg`):** Storing `funded=true` at allocation lets a project start building after bank cash drops (`NoUncoveredStart` breaks). Deriving funded on every read blocks the start.
- **Stale or stated balance (`funds-stale.cfg`):** Accepting a stale or person-stated balance as original lets an uncovered project start (`NoUncoveredStart` breaks). Requiring a fresh bank-fetched balance refuses uncovered starts and grades stated balances lower.

### Scenario 3. Strategy 1.1.1 failure-mode bug paths refused (EE-345)

- **Empty market loops forever (`nonefound-today.cfg`) or skips person approval (`nonefound-noperson.cfg`):** Without the none-found branch, a genuinely new market with zero competitors stays unmet forever (`EventuallyMet` breaks). Without the person gate, a worker marks none-found met unilaterally (`NoneMetOnlyApproved` breaks). With E1, task 1.1.1.1.N4 writes `competitors-none-found` and person task 1.1.1.1.N5 must approve it.
- **Silent regulatory obligation (`request-today.cfg`):** Without the request gate, 1.1.1.5 finishes met while a named obligation sits in a note with no request to Risk and compliance (`NamedNeverSilent` breaks). With E5/E7, the exit check refuses met until a `B8:request` exists.
- **Changed or vanished cited source (`sourcehash-today.cfg`):** Without comparing SHA-256 hashes on re-read, a claim stays met after its source changes or disappears (`MetRestsOnLastRead` breaks). With E8 ([sources.ts](../../../packages/naive/src/engine/program/sources.ts)), a differing re-read marks `changed` and the exit check refuses the claim.

## 7. Models

All 14 [TLA+](ref:tla-plus) configurations across both model folders were verified with TLC (via pinned `tla2tools-1.7.4.jar`, since each folder holds multiple `.tla` modules):

| Model | Config | Turns off | Result |
|---|---|---|---|
| [Plan.tla](models/plan/Plan.tla) | `plan-design.cfg` | nothing | holds, 510 distinct states (`OneInForce`, `PersonCommits`, `NoDanglingItems`) |
| [Plan.tla](models/plan/Plan.tla) | `plan-twoinforce.cfg` | supersede on commit | breaks: `OneInForce` (143 states) |
| [Plan.tla](models/plan/Plan.tla) | `plan-agentcommits.cfg` | person-only commit | breaks: `PersonCommits` (18 states) |
| [Plan.tla](models/plan/Plan.tla) | `plan-dangling.cfg` | item existence check at commit | breaks: `NoDanglingItems` (36 states) |
| [Funds.tla](models/plan/Funds.tla) | `funds-design.cfg` | nothing | holds, 216 distinct states (`NoUncoveredStart`) |
| [Funds.tla](models/plan/Funds.tla) | `funds-stored.cfg` | live derivation (stores funded at allocation) | breaks: `NoUncoveredStart` (31 states) |
| [Funds.tla](models/plan/Funds.tla) | `funds-stale.cfg` | origin and freshness check | breaks: `NoUncoveredStart` (31 states) |
| [NoneFound.tla](models/failure-modes-1-1-1/NoneFound.tla) | `nonefound-design.cfg` | nothing | holds, 7 distinct states (`EventuallyMet`, `NoneMetOnlyApproved`) |
| [NoneFound.tla](models/failure-modes-1-1-1/NoneFound.tla) | `nonefound-today.cfg` | none-found branch | breaks: `EventuallyMet` (7 states) |
| [NoneFound.tla](models/failure-modes-1-1-1/NoneFound.tla) | `nonefound-noperson.cfg` | person gate | breaks: `NoneMetOnlyApproved` (7 states) |
| [ObligationRequest.tla](models/failure-modes-1-1-1/ObligationRequest.tla) | `request-design.cfg` | nothing | holds, 34 distinct states (`NamedNeverSilent`) |
| [ObligationRequest.tla](models/failure-modes-1-1-1/ObligationRequest.tla) | `request-today.cfg` | request gate | breaks: `NamedNeverSilent` (9 states) |
| [SourceHash.tla](models/failure-modes-1-1-1/SourceHash.tla) | `sourcehash-design.cfg` | nothing | holds, 26 distinct states (`MetRestsOnLastRead`) |
| [SourceHash.tla](models/failure-modes-1-1-1/SourceHash.tla) | `sourcehash-today.cfg` | compare on re-read | breaks: `MetRestsOnLastRead` (20 states) |

The model does not cover an item retired under a plan that is already committed. The proposed rule for that case: the retirement files a request to amend the plan, and the retire act waits for a person. The model for that rule is not built.

## 8. Quality

Grounded in [ISO/IEC 25010](ref:iso-iec-25010):

- **Functional suitability (completeness and correctness):** Every element verb+object frame declares its output class, instruments, ending bound and failure handlers; zero unhandled failures may reach level 1; obligations and infringements cannot remain silent prose notes.
- **Reliability (fault tolerance and freshness):** Live funds derivation prevents uncovered project starts; source SHA-256 hashing catches vanished or mutated evidence; proposal cycles and solvers are bounded.
- **Security (integrity and authority):** Only a person commits a plan, allocates funds, approves a none-found market, or decides a defunded project's fate; allocations serialize at the door.


### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| B16-C1 | At most one committed version of a plan may be in force at a time. | model invariant | [plan-design.cfg](models/plan/plan-design.cfg) (`OneInForce`) |
| B16-C2 | Only a person may commit a plan version. | model invariant | [plan-design.cfg](models/plan/plan-design.cfg) (`PersonCommits`) |
| B16-C3 | A committed plan version may place only items that exist at commit time. | model invariant | [plan-design.cfg](models/plan/plan-design.cfg) (`NoDanglingItems`) |
| B16-C4 | A project must not start building unless funded is derived live on read from an original, fresh balance covering its encumbrance. | model invariant | [funds-design.cfg](models/plan/funds-design.cfg) (`NoUncoveredStart`) |
| B16-C5 | A genuinely empty market (none-found) must reach met only when a person approves the none-found outcome. | model invariant | [nonefound-design.cfg](models/failure-modes-1-1-1/nonefound-design.cfg) (`EventuallyMet`, `NoneMetOnlyApproved`) |
| B16-C6 | A named regulatory obligation or infringement must never stay silent in prose; exit refuses met until a `B8:request` exists. | model invariant | [request-design.cfg](models/failure-modes-1-1-1/request-design.cfg) (`NamedNeverSilent`) |
| B16-C7 | A met claim resting on a cited URL must rest on the latest SHA-256 hash read; a changed or vanished source refuses met. | model invariant | [sourcehash-design.cfg](models/failure-modes-1-1-1/sourcehash-design.cfg) (`MetRestsOnLastRead`) |
| B16-C8 | Commitment guards must be acyclic; proposal loops must stay within policy round limits; computations must be acyclic or solved by a bounded solver. | code predicate | `none: not built` |
| B16-C9 | Every failure reaching level 1 unhandled must be refused statically; vague verbs are forbidden below level 3. | code predicate | `none: not built` |
| B16-C10 | Allocations on a budget line are serialized by the door and must never exceed the line. | code predicate | `none: not built` |

## 9. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) and [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): metamodel architecture description and concept/design stage.
- [APQC PCF](ref:apqc-pcf): budget (9.1.2.2), forecast (9.1.2.4), variance (9.1.2.5) and roadmap writer numbering.
- [IDEF0](ref:idef0): element ICOM contract and decomposition into parts.
- [TLA+](ref:tla-plus): formal verification of Plan, Funds, NoneFound, ObligationRequest and SourceHash invariants.
- [ISO/IEC 25010](ref:iso-iec-25010): functional suitability, reliability and security quality attributes.
- External references without local term records yet: MIT Process Handbook (verb specialization), Phaal technology roadmapping, FrameNet/VerbNet (verb frames), Pustejovsky Generative Lexicon (qualia), Vendler aspect, FMEA, and encumbrance accounting.

## 10. Decisions

- **Adopted:** EE-095 (term engine admission for new frames/words), EE-345 (Strategy 1.1.1 failure-mode fixes E1, E5, E7, E8 built in PR 645 and main).
- **Agreed in fold thread (2026-12-15 to 2026-12-16):** Plan superset and roadmap ownership; verb catalog and frame/qualia rules; failure-mode inheritance; requirement discovery from verb tree (with Torian's correction that roadmaps require budgets); live derived funds gate and bounded cycles.

## 11. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | Plans and verb-catalog rows are versioned; elements pin to a catalog version ([section 6.1](#61-funded-is-a-gate-and-a-real-check)). |
| 2 | answered | A plan version records the input versions it used, and funded is derived on every read ([White box](#4-white-box), [section 6.1](#61-funded-is-a-gate-and-a-real-check)). |
| 3 | answered | Planning runs on a schedule, on a variance threshold, or when a plan above it changes; a commit is always a person's act ([White box](#4-white-box)). |
| 4 | answered | A missing input fails with `RecordMissing` and the element waits ([White box](#4-white-box)). |
| 5 | answered | A held project after defunding is a person wait with a deadline that escalates to the CEO operator ([section 6.1](#61-funded-is-a-gate-and-a-real-check)). |
| 6 | answered | Allocations and commits are acts the door admits once ([B12](../B12-authority-and-threat-model/README.md)). |
| 7 | answered | Funded needs an original, fresh balance; a stated balance is graded lower ([Models](#7-models), `funds-stale.cfg`). |
| 8 | answered | Proposal loops have a round limit; solvers have a tolerance and a maximum number of rounds ([section 6.1](#61-funded-is-a-gate-and-a-real-check)). |
| 9 | open | A connector send that follows a commit (for example to a product tool) is held until the commit is signed; the outbound sync rule for plans is not built. |
| 10 | answered | The door serializes allocations on a line, and OneInForce holds ([Models](#7-models)). |
| 11 | open | Defunding is covered ([section 6.1](#61-funded-is-a-gate-and-a-real-check)); an item retired under a committed plan files an amendment request, and its model is not built. |
| 12 | answered | Only a person commits a plan or decides an allocation; the roadmap owner proposes and Finance's holder decides ([section 6.1](#61-funded-is-a-gate-and-a-real-check)). |

## 12. Open work

- **Plan node kinds and working copy:** Define `plan-version` and `allocation` node kinds, door serialization on budget lines, live funds availability check, and web-app working copy (owner F-master).
- **Verb catalog, frames, qualia and static checks:** Build the Naive platform verb-frame catalog, qualia roles, unbounded-object bound check, object-narrowing check, instrument-gap check, and level-1 unhandled-failure check (owner F-master).
- **Outbound plan sync and committed-item retirement:** Specify and model outbound connector sync after plan commit (gap 9) and item retirement under a committed plan (gap 11, owner F-master).
- **Model folder hygiene:** Split `models/plan/` and `models/failure-modes-1-1-1/` to one `.tla` module per folder so `tla.ts` runs all 14 configs directly, and remove committed `_TTrace_*` artifacts.

## Folded out of this view

- Detailed APQC calibration counts, FrameNet/VerbNet frame rules, Pustejovsky qualia roles, ending bounds, T1 to T9 failure templates, and Strategy 1.1.1 E1 to E8 worked examples live in [verbs-and-failure-modes.md](verbs-and-failure-modes.md) to keep this view README under the 32 KB budget.

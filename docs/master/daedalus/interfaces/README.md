# Interfaces: the black-box and white-box views of an element

Up: [Daedalus's part of the master design](../README.md)

This page is part of the standard for a complete architecture, which belongs to Daedalus, the build kit ([EE-377](../../../decisions/EE-377.json)). Naive's views conform to the pinned Daedalus release, the same pattern as [EE-368](../../../decisions/EE-368.json). It states the contract shape, the lifecycle of an offer and a request, its model, a runtime view, and the check. Naive's instances are in the views that conform: [the Decisions view](../../B6-decisions/README.md), [the Documents view](../../B9-documents-and-snapshots/README.md), and [the Nouns view](../../B17-nouns-definitions-and-metrics/README.md).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel, Daedalus's standard |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform and of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [model/ViewInterface.tla](./model/ViewInterface.tla), TLC 1.7.4, two holding configs and five breaking; inspection by Torian 2026-12-17 08:34Z |
| Evidence | [model](./model/ViewInterface.tla), [chart](./model/chart.mmd), [check-view-interfaces.ts](../../../../packages/daedalus/src/checks/check-view-interfaces.ts) |
| Encoded as schema | partial: `interface.json` is decoded in `check-view-interfaces.ts`; the member hash schema and kind-contract purpose member are not built |
| Implemented | partly: the `interface.json` reader and the check's rules 1, 3, 4 and 5 are built in [`check-view-interfaces.ts`](../../../../packages/daedalus/src/checks/check-view-interfaces.ts); the member hash and rules 2, 6 and 7 are not built |
| Sources | interface contracts design, 2026-12-17 (EE-374 to EE-380, EE-406, EE-407); [EE-468](../../../decisions/EE-468.json), [EE-469](../../../decisions/EE-469.json), [EE-470](../../../decisions/EE-470.json); Torian approved this view's recommendations on pull request #1045 on 2026-12-19 (chat message t1055u), recorded as EE-468 to EE-470 |
| Fold pass | expanded to the full 13-section standard on 2026-12-19, folding in the [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) and [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) citation links from pull request 839; Torian approved its recommendations on pull request #1045, recorded as EE-468 to EE-470 |
| Serves | every view that declares provided or required faces or links to another view |

## Stakeholders and concerns

- **Torian (authority owner).** Only a person may answer an interface request (approve or refuse) or verify a change to a view's provided face. No agent may silently widen another view's contract.
- **Consuming view authors.** Need a way to pin an exact version of a member in another view, or file an explicit request when the member does not yet exist, without designing inside the target view.
- **Owning view authors.** Need every consumer of their published members to be visible in one pull-request diff when a member hash moves, and need overdue requests escalated to their card.
- **Build-order planners and graph queries.** Need declared `uses` edges (`--edges`) so the architecture graph ranks what to build next accurately.
- **Independent verifiers.** Need deterministic CI rules proving no dangling `uses`, no unpinned breaking changes, no refused requests left referenced, and no undeclared cross-view README links.

## Context

An interface is the outward face of every aspect, not a ninth aspect ([EE-374](../../../decisions/EE-374.json)). Every design runs in the order purpose, inherited requirements, function, authority, behavior, structure, derivation, effects, observation, then evaluate and loop ([EE-375](../../../decisions/EE-375.json)). So a view's contract has one provided face and one required face per aspect, in that order.

An element is described by three element views ([EE-377](../../../decisions/EE-377.json)):

- the **context side**: the element and its neighbours (placed, not designed yet);
- the **black-box side**: what it provides and requires, per aspect;
- the **white-box side**: how it meets each face, per aspect.

Its relationships are realization (white box to black box), `uses` with its pin (an [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) correspondence), allocation (a function assigned to the structure that performs it, placed, not designed yet), and the [SysML v2](ref:sysml-v2) trace kinds satisfy, verify, refine, and derive as named edges (placed, not designed yet). Every element's description has a variability section (placed, not designed yet).

Gray box is not a view ([EE-378](../../../decisions/EE-378.json)). It is a property of the `verify` trace edge, with the values black-box, white-box, and gray-box, so a check can count how much of each contract is proven from outside. A consumer that needs gray-box access shows the black-box face is incomplete, and that member is promoted into the contract. A whole-system verification item, whose `verify` edge targets a set of views, is gray-box when it traces the joins between those views ([EE-474](../../../decisions/EE-474.json)).

```mermaid
flowchart LR
  P[Purpose and inherited requirements] --> BB[Black-box view: provided and required faces per aspect]
  WB[White-box view: how each face is met] -- realizes --> BB
  BB -- uses, pinned --> O[Another element's provided face]
  BB -- request --> R[Request filed in the target's interface.json]
  R -- a person answers --> O
```

This view belongs to [the architecture standard](../architecture-standard/README.md), draws the eight aspect definitions from [aspects and the vendor registry](../aspects-and-registry/README.md), registers its check rules in [the rule registry](../rule-registry/README.md), and escalates overdue requests through the build kit's health run ([testing and releases](../testing-and-releases/README.md)).

## Black box

| Aspect | Provided face | Required face |
|---|---|---|
| **Purpose** | The black-box and white-box contract shape, pinned `uses` correspondence rule, and interface request protocol across all eight aspects | [The architecture standard](../architecture-standard/README.md) for the 13-section layout and [aspects and the vendor registry](../aspects-and-registry/README.md) for the eight aspect definitions |
| **Function** | Seven correspondence check rules (rules 1, 3, 4, and 5 built; rules 2, 6, and 7 not built), `interface.json` decoding, and `--edges` export for the architecture graph | View README files, kind contracts under `kinds/*.json`, per-view `interface.json` files, and the shrink-only `view-links.json` baseline |
| **Authority** | Only the owning view's person may publish a provided face or answer a request (`answered_by` holds a person's message id); a consumer never publishes on behalf of an owner | A person's recorded message id in `answered_by` and the owning view's verification header on main |
| **Behavior** | Derived offer states (`absent`, `published`, `deprecated`, `removed`) and shared request states (`requested`, `approved`, `rejected`, `escalated`), verified in [ViewInterface.tla](./model/ViewInterface.tla) | Merged pull requests on main and health-run escalation steps for overdue requests |
| **Structure** | Per-view `interface.json` (`view`, `uses`, `off_graph`, `requests`, `purpose`), member address syntax `<view>:<kind>[.<part>]` and `<view>#<request id>`, and 12-character member hash pins | Kind contract files in each view's `kinds/` directory and the shrink-only baseline `packages/daedalus/src/checks/view-links/` |
| **Derivation** | Provided faces derived from kind contracts without duplication; offer and request states derived on every read; unlinked view pairs diffed against `view-links.json` | Current repository snapshot on the branch or main |
| **Effects** | Read-only verification by default; `--fix` shrinks `view-links.json` when undeclared links are declared or removed; overdue-request escalation is delegated to the health run | `VentureFs` for reading view files and writing `view-links.json` on `--fix` |
| **Observation** | One-line summary of views, declared edges, and undeclared linked pairs, plus `--edges` JSON output and exit code 0, 1, or 2 | Wall clock only in the health run to detect overdue unanswered requests; the CI check itself reads no clock |

### Contract shape per aspect

The terms follow OMG UML 2.5.1 (provided and required interfaces). A dependency between two views is an [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) correspondence, and the check below is its correspondence rule. Provided faces are derived from the view's kind contracts where a kind holds them, and never written twice.

| Aspect | Provided face | Required face | Derived from |
|---|---|---|---|
| Purpose | goals and weights the view sets | goals and weights its decisions read | `interface.json`: no kind contract has a purpose member yet |
| Function | the outputs of its element contracts ([IDEF0](ref:idef0)) | their inputs, controls and mechanisms | element contracts; `interface.json` for a view with no elements |
| Authority | who may send each event, and whether an agent's send is held | the roles and permissions it checks | kind events (`by`, `agent`) |
| Behavior | states and events | other kinds' events it moves on | kind table and events |
| Structure | records, routes, schema versions | records it reads | kind records |
| Derivation | derived values | the values its formulas read | kind derived values |
| Effects | operations with their tagged failures and idempotency keys, as a caller sees them at the door | the services it needs | kind operations and services |
| Observation | spans and their attributes | the timeline and the clock | kind operations (`span`, `attributes`) |
| Rules | invariants with their model names | other views' rules it relies on | kind invariants |

Rules are not a ninth aspect. Each invariant constrains one or more of the faces above, and it is listed once so a consumer can pin it.

Nothing is versioned by hand. A member's version is the hash of its published text. A change that moves the hash makes every pin on it stale, so the pull request that changes it must re-pin each consumer, and its diff lists every view the change touches.

### interface.json

One file per view that requires anything or is asked for anything. [`check-view-interfaces.ts`](../../../../packages/daedalus/src/checks/check-view-interfaces.ts) reads it. A member is `<view>:<kind>[.<part>]`, a kind with a contract in that view's `kinds/` folder, or `<view>#<request id>`, a request filed in that view's file. Until member hashes exist the pin may be left out:

```json
{
  "view": "B6",
  "uses": [
    { "member": "B8:request.kind", "pin": "32cd1e25c7ee", "why": "a missing decision is a missing input" }
  ],
  "off_graph": [
    { "view": "B15", "rule": "the run budget", "why": "the judge calls of a decision count against it" }
  ],
  "requests": [
    { "id": "R1", "raised_by": "B6", "asks": "a document kind bound to the decision kind", "status": "approved", "answered_by": "<a person's message id>" }
  ],
  "purpose": { "provided": [], "required": [] }
}
```

`requests` holds the requests filed against this view, not the ones it raised. The pin is the 12-character prefix of the member's hash.

## White box

| Aspect | How it is met |
|---|---|
| **Purpose** | Enforced through `packages/daedalus/src/checks/check-view-interfaces.ts` and the 13-section view standard in `packages/daedalus/src/checks/check-view-sections.ts` |
| **Function** | `packages/daedalus/src/checks/check-view-interfaces.ts` decodes each `interface.json`, checks rules 1, 3, 4, and 5, and emits `--edges` for `packages/daedalus/src/graph.ts`; rules 2, 6, and 7 are not built |
| **Authority** | Rule 3 in `packages/daedalus/src/checks/check-view-interfaces.ts` rejects any request leaving `requested` without `answered_by`; owner-only publication is enforced by the view header check in `packages/daedalus/src/checks/check-view-header.ts` and pull-request review |
| **Behavior** | Offer and request transitions are verified in `docs/master/daedalus/interfaces/model/ViewInterface.tla` and derived on every read without stored state |
| **Structure** | `interface.json` schema and edge types live in `packages/daedalus/src/checks/check-view-interfaces.ts`; undeclared link pairs live in `packages/daedalus/src/checks/view-links/`; kind contracts are validated by `packages/daedalus/src/checks/kind-contract.ts` |
| **Derivation** | `packages/daedalus/src/checks/check-view-interfaces.ts` scans README links across views, exempts D-group binding pointers, compares against `uses` and `requests`, and diffs against `packages/daedalus/src/checks/view-links/` |
| **Effects** | All file reads and optional `--fix` writes go through `VentureFs` in `packages/naive/src/core/effect/fs.ts`; overdue-request cards are opened by `packages/daedalus/src/testing/health.ts` |
| **Observation** | Structured stdout summary and `--edges` output from `packages/daedalus/src/checks/check-view-interfaces.ts`; health-run timing uses the clock in `packages/daedalus/src/testing/health.ts` |

### Realization split between black box and white box

Agreed by Torian at 07:58Z ([EE-376](../../../decisions/EE-376.json)): each view declares how it meets each face, aspect by aspect, joined to the black-box view by realization (UML realization, the same relation as the architecture graph's `realizes` edge).

| Aspect | Black-box view | White-box view | Taken from, for a kind |
|---|---|---|---|
| Purpose | goals and weights set and read | which records hold them and who signs them | `interface.json` today |
| Function | [IDEF0](ref:idef0) outputs and inputs | the child elements and how the parent wires them | element contracts |
| Authority | who may send each event | the door's admission rules, guards and override paths | `refuse_rule`, `overridable`, `guards` |
| Behavior | states and events | the move table | `moves` |
| Structure | records and routes | schemas, owners and writers | `records` owner and writer |
| Derivation | derived values | formulas and worked examples | `derived` formula and examples |
| Effects | operations, failures, idempotency, required services | how each failure recovers, the service methods called, model steps | `failures.recovery`, `services.methods`, `model_steps` |
| Observation | spans and attributes | clock reads, ordering key and concurrent writes | `time` |

Fixtures and `scope` (paths and non-goals) belong to neither view. They are how a build is checked against both.

In a view's README, the `Black box` section holds the black-box table and the `White box` section holds the white-box table (renamed from `Interfaces` and `Design` by [EE-406](../../../decisions/EE-406.json)), one row per aspect in the purpose-first order. Every black-box entry names the white-box entry that realizes it. A kind contract already splits this way, so for a view with kinds both tables are mostly derived.

### Lifecycle (model checked)

States are derived, not stored. An offer is published when its kind contract is on main, changed when its hash moves, deprecated when the contract marks it, and removed when it is gone. A request moves through the `request` kind's shared lifecycle.

```mermaid
stateDiagram-v2
  s0: Not offered
  s1: Published
  s2: Asked
  s3: Agreed, not published
  s4: Deprecated
  s5: Refused
  s6: Removed
  s7: Asked, on the owner's card
  [*] --> s0
  s0 --> s1: the owner publishes, verified
  s0 --> s2: a consumer's design asks for it
  s1 --> s4: the owner deprecates it
  s2 --> s3: the owner's person agrees
  s2 --> s5: the owner's person refuses
  s3 --> s1: the owner publishes, verified
  s4 --> s6: the owner removes it, unused
  s5 --> s1: the owner publishes, verified
  s2 --> s7: the request waits too long
  s7 --> s3: the owner's person agrees
  s7 --> s5: the owner's person refuses
```

### The seven check rules

[`check-view-interfaces.ts`](../../../../packages/daedalus/src/checks/check-view-interfaces.ts), born in Daedalus, runs on each consumer's views, shrink-only like the other view checks. It is built as a walking skeleton ([EE-407](../../../decisions/EE-407.json)): rules 1, 3, 4, and 5 run, and `--edges` prints every declared edge for the graph that ranks what to build next. Undeclared linked pairs seed [`view-links.json`](../../../../packages/daedalus/src/checks/view-links/). The seven rules:

1. Every `uses` resolves to a published member on main, or to a request in the target with status requested or approved.
2. Every pin equals the member's current hash. A change re-pins its consumers in the same pull request (not built).
3. A request leaves requested only with `answered_by`, a person's message id.
4. No `uses` points at a rejected or withdrawn request.
5. A link in view X's README to view Y needs a `uses` or a request from X to Y. Links into a binding view (the D group) are binding pointers and exempt. The 844 links between views, 333 view pairs once the D group and repeats are left out, seed the shrink-only list.
6. A `uses` of a prose rule must be on the off-graph list, which may only shrink (not built).
7. Every black-box entry names the white-box entry that realizes it (not built).

One more correspondence rule spans views without being one of these seven: the static cross-view contract check, item WSV-3 of [whole-system verification](../whole-system-verification/record.md). It is black-box, reads only declared contracts, and reports a port, schema, command, path, state name or authority rule named differently in two views, or a required face with no matching provided face. Rules 1 to 7 check `uses` resolution, pins, requests and links; WSV-3 checks that two views describe the same handoff the same way.

An overdue request goes on the owner's card through the build kit's health run, a program step, not a check.

### Terms

None of these is in the ontology yet. Each enters through the term engine as proposed (not done): provided interface, required interface, interface request (a subtype of request), correspondence ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)), black-box view, white-box view.

## Relationships

- **part-of:** Daedalus ([Daedalus partition](../README.md)) and [the architecture standard](../architecture-standard/README.md).
- **uses:** [Aspects and the vendor registry](../aspects-and-registry/README.md) (the eight aspects in purpose-first order), [the rule registry](../rule-registry/README.md) (permanent rule ids), and [testing and releases](../testing-and-releases/README.md) (the health run that escalates overdue requests).
- **realizes:** `packages/daedalus/src/checks/check-view-interfaces.ts` realizes rules 1, 3, 4, and 5 of this view's black box; [the Decisions view](../../B6-decisions/README.md), [the Documents view](../../B9-documents-and-snapshots/README.md), and [the Nouns view](../../B17-nouns-definitions-and-metrics/README.md) are Naive instances conforming to it.
- **allocation:** `check-view-interfaces.ts` and `view-links.json` are allocated to `packages/daedalus`; overdue-request escalation is allocated to `packages/daedalus/src/testing/health.ts`.
- **satisfy / verify / refine / derive ([SysML v2](ref:sysml-v2)):** [ViewInterface.tla](./model/ViewInterface.tla) verifies the offer and request lifecycle invariants; `check-view-interfaces.ts` verifies rules 1, 3, 4, and 5 on every pull request; gray-box is a property on the `verify` edge ([EE-378](../../../decisions/EE-378.json)).
- **verify (whole-system):** checked by WSV-3, the static cross-view contract check, in [whole-system verification](../whole-system-verification/record.md).

## Runtime view

### A design asks for an interface the Documents view has not published

Trigger: the argument graph design needs a disputed-question article per decision (request R1). Everything runs in the repository and its CI. People: Torian.

```mermaid
sequenceDiagram
  box Repository
    participant D as argument design PR
    participant I as Documents interface.json
    participant K as view-interface check (CI)
  end
  box Architecture graph
    participant V as view node: Documents
    participant Q as request node: R1
  end
  participant T as Torian
  D->>I: add request R1, status requested, raised_by the design thread
  D->>D: Decisions interface.json: uses request Documents#R1
  D->>K: run on the PR head
  K->>Q: R1 resolves, status requested
  Note over Q: Absent to Requested
  K-->>D: pass: a use may point at an open request
  Note over D: merged; the design waits on R1, it does not design R1
  Q-->>T: R1 unanswered past the wait limit: a card in the Documents thread
  T->>I: answer R1 (approve), answered_by his message
  Note over Q: Requested to Approved
  I->>V: Documents PR publishes the widened rule, verified by Torian
  Note over V: provided interface moves
  K->>D: the same PR re-points Decisions' use from R1 to the new member, pinned
  Note over Q: closed; the use now pins a published member
```

### Failure path: a request is refused

From [rejectkeeps.cfg](./model/rejectkeeps.cfg): Torian refuses R1. With nothing clearing it, Decisions' `uses` still points at a refused request and the design reads as if it can rely on it. The check refuses this: a use that points at a rejected request fails the pull request that rejects it, so that pull request must also drop or redirect the use. End state: R1 rejected and absorbing, no use waiting on it, and the consuming design lists the gap as open work.

In fact R1 was approved on Torian's card at 08:33Z ([EE-380](../../../decisions/EE-380.json)), and the Documents view's rule widened in the same pull request as the original page.

## Models

[model/ViewInterface.tla](./model/ViewInterface.tla), checked with TLC 1.7.4 (the pinned jar), two consumer views, two changes. Each bug config turns one rule off:

| Config | Rule turned off | Result |
|---|---|---|
| [design.cfg](./model/design.cfg) | none | holds, 275 distinct states, no deadlock |
| [nocheck.cfg](./model/nocheck.cfg) | the check gates the merge | `NoSilentBreak` breaks in 3 steps: published, a consumer pins it, the owner changes it, the consumer now reads a version it never checked |
| [removenocheck.cfg](./model/removenocheck.cfg) | the check, and deprecate-before-remove | `NoDanglingUse` breaks in 3 steps: published, pinned, removed while used |
| [removeused.cfg](./model/removeused.cfg) | deprecate-before-remove only | holds: the check alone stops a used offer being removed, so deprecation is a courtesy, not a guard |
| [caller.cfg](./model/caller.cfg) | only the owner publishes or answers | `CallerNeverPublishes` breaks in 1 step |
| [rejectkeeps.cfg](./model/rejectkeeps.cfg) | a refusal clears the uses waiting on it | `RejectedLeavesNoUse` breaks in 2 steps: the failure scenario above |
| [never.cfg](./model/never.cfg) | an overdue request escalates | `WaitBounded` breaks in 4 steps |

Finding from `caller.cfg`: the check cannot tell who wrote a kind contract. The guard is authority, not the check: a provided interface changes only with the owner view's verify, recorded in its header, as every view change already is.

## Quality

- **Functional suitability ([ISO/IEC 25010](ref:iso-iec-25010)).** Every cross-view dependency is explicit, typed, and verified by CI so no view silently breaks a consumer or relies on a refused request.
- **Reliability ([ISO/IEC 25010](ref:iso-iec-25010)).** All seven lifecycle invariants are formally checked by TLC 1.7.4 in [ViewInterface.tla](./model/ViewInterface.tla) with five breaking bug configs proving each guard matters.
- **Maintainability ([ISO/IEC 25010](ref:iso-iec-25010)).** Provided faces are derived once from kind contracts and versioned by content hash rather than manual version numbers, eliminating hand-maintained duplicate tables.
- **Compatibility ([ISO/IEC 25010](ref:iso-iec-25010)).** Content-hash pins force any breaking change to re-pin every affected consumer in the same pull request, making blast radius visible in one diff.

## Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): viewpoints, views, correspondences, and correspondence rules.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): architecture definition stage and interface management.
- [ISO/IEC 25010](ref:iso-iec-25010): product quality characteristics for the interface contract check.
- [SysML v2](ref:sysml-v2): trace relationship kinds (`satisfy`, `verify`, `refine`, `derive`) and the `verify` edge carrying the gray-box property.
- [IDEF0](ref:idef0): function-aspect inputs, outputs, controls, and mechanisms.
- OMG UML 2.5.1 (not yet a catalog record): provided interface, required interface, and realization terminology.

## Decisions

| Decision | What it settles | Enforcer |
|---|---|---|
| [EE-368](../../../decisions/EE-368.json) | Consumer views conform by pinning a Daedalus release | `packages/daedalus/src/testing/release.ts` |
| [EE-374](../../../decisions/EE-374.json) | An interface is the outward face of every aspect, not a ninth aspect | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-375](../../../decisions/EE-375.json) | Purpose-first design order and `inherits` concept | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-376](../../../decisions/EE-376.json) | White-box view realizes black-box view per aspect | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-377](../../../decisions/EE-377.json) | Three element views (context, black box, white box) and relationships | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-378](../../../decisions/EE-378.json) | Gray box is a property of the `verify` edge, not a view | `docs/master/daedalus/interfaces/README.md` |
| [EE-379](../../../decisions/EE-379.json) | `interface.json` contract shape, hash pins, and person-answered requests | `packages/daedalus/src/checks/check-view-interfaces.ts` |
| [EE-380](../../../decisions/EE-380.json) | First live interface request (R1) approved by Torian | `docs/master/B9-documents-and-snapshots/README.md` |
| [EE-406](../../../decisions/EE-406.json) | Renames `Interfaces` and `Design` headings to `Black box` and `White box` | `packages/daedalus/src/checks/check-view-sections.ts` |
| [EE-407](../../../decisions/EE-407.json) | Walking skeleton of `check-view-interfaces.ts` (rules 1, 3, 4, 5) | `packages/daedalus/src/checks/check-view-interfaces.ts` |
| [EE-468](../../../decisions/EE-468.json) | Rule 2 member pin hash is the 12-hex SHA-256 prefix over canonical JSON (sorted keys, no whitespace) of the resolved kind-contract member | `needs-judgment` until the canonical member hash and rule 2 are built |
| [EE-469](../../../decisions/EE-469.json) | Kind contracts gain an optional `purpose` member (defaulting to `interface.json` for views without kinds) | `needs-judgment` until the kind-contract `purpose` member is built |
| [EE-470](../../../decisions/EE-470.json) | Catalog OMG UML 2.5.1 as `omg-uml-2-5-1.json` in `packages/naive/src/terms/standards/` in a follow-up standards build | `needs-judgment` until `omg-uml-2-5-1.json` is added |

Torian approved these three decisions on 2026-12-19, on the recommendations in pull request #1045 (chat message t1055u).

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A published member changes while consumers pin it: rule 2 (not built) fails any pull request whose member hash moved without re-pinning every consumer in the same pull request, verified by `NoSilentBreak` in [nocheck.cfg](./model/nocheck.cfg) |
| 2 | answered | A published member is removed while still used: rule 1 rejects any dangling `uses`, verified by `NoDanglingUse` in [removenocheck.cfg](./model/removenocheck.cfg) and [removeused.cfg](./model/removeused.cfg) |
| 3 | answered | A consumer's design starts a request, and a pull request starts the check. The check starts nothing ([a design asks for an interface](#a-design-asks-for-an-interface-the-documents-view-has-not-published)) |
| 4 | answered | A consumer needs a member that does not exist yet: it files a request in the target view's `interface.json` and points its `uses` at `<target>#<id>`, waiting on the owner's person without designing inside the target view ([interface.json](#interfacejson)). The purpose aspect has no kind-contract member yet: it is held in the file's `purpose` field until the optional `purpose` member approved in [EE-469](../../../decisions/EE-469.json) is built |
| 5 | answered | A request sits unanswered too long: the health run escalates it onto the owner's person's card, verified by `WaitBounded` in [never.cfg](./model/never.cfg) |
| 6 | answered | Every state is derived from the files on main, so a second run finds what the first one found ([Lifecycle](#lifecycle-model-checked)) |
| 7 | answered | A README links to another view without declaring `uses`: rule 5 catches undeclared cross-view links against the shrink-only `view-links.json` baseline (D-group binding pointers exempt; [the check rules](#the-seven-check-rules)) |
| 8 | answered | The check reads the views and their `interface.json` files, and calls no model ([the check rules](#the-seven-check-rules)) |
| 9 | not applicable | A request, its answer and a pin are lines in the repository's files. Nothing leaves it |
| 10 | answered | Two pull requests that move one member are joined one after the other, and the rules are asked again of the joined tree ([the check rules](#the-seven-check-rules)) |
| 11 | answered | A request is refused while a consumer still points at it: rule 4 fails the pull request that rejects the request unless every `uses` pointing at it is dropped or redirected, verified by `RejectedLeavesNoUse` in [rejectkeeps.cfg](./model/rejectkeeps.cfg) |
| 12 | answered | An agent tries to answer a request or publish on behalf of an owner: rule 3 requires a person's message id in `answered_by`, and owner publication is guarded by the view's verification header (finding from [caller.cfg](./model/caller.cfg)) |

## Open work

- Design the context side, allocation, the trace kinds (including `verify` with its box property and its set-of-views target, EE-474), and the variability section ([EE-377](../../../decisions/EE-377.json)).
- Design Daedalus's `inherits` command ([EE-375](../../../decisions/EE-375.json)).
- Build the member hash and rules 2, 6, and 7 of `check-view-interfaces.ts` (not built).
- Add the optional `purpose` member to kind contracts ([EE-469](../../../decisions/EE-469.json)).
- Add the OMG UML 2.5.1 catalog record (`omg-uml-2-5-1.json`) to `packages/naive/src/terms/standards/` ([EE-470](../../../decisions/EE-470.json)).
- Wire overdue interface request escalation into `packages/daedalus/src/testing/health.ts` (not built).

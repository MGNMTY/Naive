# Interfaces: the black-box and white-box views of an element

Up: [Daedalus's part of the master design](../README.md)

This page is part of the standard for a complete architecture, which belongs to Daedalus, the build kit (EE-377). Naive's views conform to the pinned Daedalus release, the same pattern as EE-368. It states the contract shape, the lifecycle of an offer and a request, its model, a runtime view and the check. Naive's instances are in the views that conform: [the Decisions view](../../B6-decisions/README.md#interfaces), [the Documents view](../../B9-documents-and-snapshots/README.md#interfaces) and [the Nouns view](../../B17-nouns-definitions-and-metrics/README.md#interfaces).

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Metamodel, Daedalus's standard |
| Layer (MOF) | M2, metamodel |
| Platform (MDA, relative) | Independent of the Effect platform and of the Naive platform |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | architecture definition |
| Verification method | analysis: [model/ViewInterface.tla](./model/ViewInterface.tla), TLC 1.7.4; inspection by Torian 2026-12-17 08:34Z |
| Evidence | [model](./model/ViewInterface.tla), [chart](./model/chart.mmd) |
| Encoded as schema | no |
| Implemented | partly: the `interface.json` reader and the check's rules 1, 3, 4 and 5 are built in [`check-view-interfaces.ts`](../../../../packages/daedalus/src/checks/check-view-interfaces.ts); the member hash and rules 2, 6 and 7 are not built |
| Sources | interface contracts design, 2026-12-17 (EE-374 to EE-379) |

## Where this sits

An interface is the outward face of every aspect, not a ninth aspect (EE-374). Every design runs in the order purpose, inherited requirements, function, authority, behavior, structure, derivation, effects, observation, then evaluate and loop (EE-375). So a view's contract has one provided face and one required face per aspect, in that order.

An element is described by three element views (EE-377):

- the **context view**: the element and its neighbours (placed, not designed yet);
- the **black-box view**: what it provides and requires, per aspect (part 1);
- the **white-box view**: how it meets each face, per aspect (part 2).

Its relationships are realization (white box to black box), `uses` with its pin (an [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) correspondence), allocation (a function assigned to the structure that performs it, placed, not designed yet), and the [SysML](ref:sysml-v2) trace kinds satisfy, verify, refine and derive as named edges (placed, not designed yet). Every element's description has a variability section (placed, not designed yet).

Gray box is not a view (EE-378). It is a property of the `verify` trace edge, with the values black-box, white-box and gray-box, so a check can count how much of each contract is proven from outside. A consumer that needs gray-box access shows the black-box face is incomplete, and that member is promoted into the contract.

```mermaid
flowchart LR
  P[Purpose and inherited requirements] --> BB[Black-box view: provided and required faces per aspect]
  WB[White-box view: how each face is met] -- realizes --> BB
  BB -- uses, pinned --> O[Another element's provided face]
  BB -- request --> R[Request filed in the target's interface.json]
  R -- a person answers --> O
```

## 1. The black-box view: the contract

The terms are UML's (OMG UML 2.5.1, provided and required interfaces). A dependency between two views is an [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) correspondence, and the check in part 5 is its correspondence rule.

- **Provided faces.** What other views may rely on. Each is derived from the view's kind contracts where a kind holds it, and never written twice.
- **Required faces.** What the view needs from others, declared in `docs/master/<view>/interface.json`. Each entry is a `uses` edge to one published member, such as `decision.event.decide`, pinned to that member's hash, or a pointer to an interface request. Inherited requirements (what a view must satisfy because of where it sits on the graph) will be computed by Daedalus's `inherits` command, which is designed first (not built).
- **Interface requests.** A view that needs something another view does not publish raises a request, the inputs view's `request` kind with its shared lifecycle. The request is filed in the target view's `interface.json`. The caller never designs the target's interface. Only a person answers, through the target view's verify.
- **Offers not on the graph.** A view may rely on a prose rule of another view (for example "the run budget") only while that rule is on a shrink-only list. Each entry is a rule that should become an invariant of a kind.

| Aspect | Provided face | Required face | Derived from |
|---|---|---|---|
| Purpose | goals and weights the view sets | goals and weights its decisions read | `interface.json`: no kind contract has a purpose member yet |
| Function | the outputs of its element contracts (IDEF0) | their inputs, controls and mechanisms | element contracts; `interface.json` for a view with no elements |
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

## 2. The white-box view

Agreed by Torian at 07:58Z (EE-376): each view also declares how it meets each face, aspect by aspect, joined to the black-box view by realization (UML realization, the same relation as the architecture graph's `realizes` edge).

| Aspect | Black-box view (part 1) | White-box view | Taken from, for a kind |
|---|---|---|---|
| Purpose | goals and weights set and read | which records hold them and who signs them | `interface.json` today |
| Function | IDEF0 outputs and inputs | the child elements and how the parent wires them | element contracts |
| Authority | who may send each event | the door's admission rules, guards and override paths | `refuse_rule`, `overridable`, `guards` |
| Behavior | states and events | the move table | `moves` |
| Structure | records and routes | schemas, owners and writers | `records` owner and writer |
| Derivation | derived values | formulas and worked examples | `derived` formula and examples |
| Effects | operations, failures, idempotency, required services | how each failure recovers, the service methods called, model steps | `failures.recovery`, `services.methods`, `model_steps` |
| Observation | spans and attributes | clock reads, ordering key and concurrent writes | `time` |

Fixtures and `scope` (paths and non-goals) belong to neither view. They are how a build is checked against both.

In a view's README, the `Interfaces` section holds the black-box table and the `Design` section holds the white-box table, one row per aspect in the purpose-first order. Every black-box entry names the white-box entry that realizes it. A kind contract already splits this way, so for a view with kinds both tables are mostly derived.

## 3. Lifecycle (model checked)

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

## Models

[model/ViewInterface.tla](./model/ViewInterface.tla), checked with TLC 1.7.4 (the pinned jar), two consumer views, two changes. Each bug config turns one rule off:

| Config | Rule turned off | Result |
|---|---|---|
| [design.cfg](./model/design.cfg) | none | holds, 275 distinct states, no deadlock |
| [nocheck.cfg](./model/nocheck.cfg) | the check gates the merge | `NoSilentBreak` breaks in 3 steps: published, a consumer pins it, the owner changes it, the consumer now reads a version it never checked |
| [removenocheck.cfg](./model/removenocheck.cfg) | the check, and deprecate-before-remove | `NoDanglingUse` breaks in 3 steps: published, pinned, removed while used |
| [removeused.cfg](./model/removeused.cfg) | deprecate-before-remove only | holds: the check alone stops a used offer being removed, so deprecation is a courtesy, not a guard |
| [caller.cfg](./model/caller.cfg) | only the owner publishes or answers | `CallerNeverPublishes` breaks in 1 step |
| [rejectkeeps.cfg](./model/rejectkeeps.cfg) | a refusal clears the uses waiting on it | `RejectedLeavesNoUse` breaks in 2 steps: the failure scenario in part 4 |
| [never.cfg](./model/never.cfg) | an overdue request escalates | `WaitBounded` breaks in 4 steps |

Finding from caller.cfg: the check cannot tell who wrote a kind contract. The guard is authority, not the check: a provided interface changes only with the owner view's verify, recorded in its header, as every view change already is.

## 4. Runtime view: a design asks for an interface the Documents view has not published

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

Failure path, from [rejectkeeps.cfg](./model/rejectkeeps.cfg). Torian refuses R1. With nothing clearing it, Decisions' `uses` still points at a refused request and the design reads as if it can rely on it. The check refuses this: a use that points at a rejected request fails the pull request that rejects it, so that pull request must also drop or redirect the use. End state: R1 rejected and absorbing, no use waiting on it, and the consuming design lists the gap as open work.

In fact R1 was approved on Torian's card at 08:33Z (EE-380), and the Documents view's rule widened in the same pull request as this page.

## 5. The check

[`check-view-interfaces.ts`](../../../../packages/daedalus/src/checks/check-view-interfaces.ts), born in Daedalus, runs on each consumer's views, shrink-only like the other view checks. It is built as a walking skeleton (EE-407): rules 1, 3, 4 and 5 run, and `--edges` prints every declared edge for the graph that ranks what to build next. Today's 333 linked pairs with no edge seed [`view-links.json`](../../../../packages/daedalus/src/checks/view-links.json). The rules:

1. Every `uses` resolves to a published member on main, or to a request in the target with status requested or approved.
2. Every pin equals the member's current hash. A change re-pins its consumers in the same pull request.
3. A request leaves requested only with `answered_by`, a person's message id.
4. No `uses` points at a rejected or withdrawn request.
5. A link in view X's README to view Y needs a `uses` or a request from X to Y. Links into a binding view (the D group) are binding pointers and exempt. The 844 links between views, 333 view pairs once the D group and repeats are left out, seed the shrink-only list.
6. A `uses` of a prose rule must be on the off-graph list, which may only shrink.
7. Every black-box entry names the white-box entry that realizes it.

An overdue request goes on the owner's card through the build kit's health run, a program step, not a check.

These checks sit in Naive's tree today and move to Daedalus in build-method step 8 or 9, not in this change: `check-view-sections` with `view-sections.json`, `check-view-header`, `check-design-docs` with its text, models and contracts parts and `design-docs.json`, `check-gap-table` with `gap-table.json`, and `kind-contract`. `check-not-built` stays with Naive, because its ledger is Naive's own debt.

## Terms

None of these is in the ontology yet. Each enters through the term engine as proposed (not done): provided interface, required interface, interface request (a subtype of request), correspondence ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)), black-box view, white-box view.

## Open work

- Design the context view, allocation, the trace kinds and the variability section (EE-377).
- Design Daedalus's `inherits` command (EE-375).
- Build the member hash and rules 2, 6 and 7 of the check (not built).
- Give kind contracts a purpose member, a kind-contract amendment for a person to agree.

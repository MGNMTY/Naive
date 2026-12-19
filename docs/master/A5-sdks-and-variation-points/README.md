# A5. SDKs, variation points and connectors by industry

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Context |
| Layer (MOF) | M2 |
| Platform (MDA, relative) | the Naive platform's outside boundary |
| Serves | FD3, FD4, FD7 (every client act enters through the one door; businesses add elements only through the membership test; outside systems are reached through connectors that hold pointers) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | concept, being considered: Torian asked for it as part of the architecture "we're actually considering" (2026-12-16 01:39Z, message cmsg_01TRojivaFzywKqAKrsycdv8LsUWs4ExZt4xLnfFAcM8Xh); the three-way split is agreed |
| Verification method | none |
| Encoded as schema | no |
| Evidence | [models/extension](../daedalus/models/extension/README.md) ([TLA+](ref:tla-plus)); [`extension-test.ts`](../../../packages/naive/src/platform/extensions/extension-test.ts) |
| Implemented | partly: the extension SDK of section 6 (EE-353, [`platform/extensions/`](../../../packages/naive/src/platform/extensions/README.md)) |
| Fold pass | new 2026-12-16; extension SDK sections 6 and 7 added 2026-12-17; verified by Torian 02:34Z (message cmsg_01TRojivaFzywKqAKrsycdv8AvQgnYGU8DSq4wtrTtNjuR); rewritten to the 13 sections (EE-406), awaiting review |
| Sources | Fold thread, 2026-12-16 00:22Z to 01:39Z; [B16](../B16-plans-verbs-and-requirements/README.md); [A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) |

## 2. Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founder and product owner (Torian) | Businesses adapt Naive without weakening the door, person-only decisions or the gate (section 1). |
| A business's developers and scripts | A typed client for the door, the same one the Naive web app and the CLI use (section 4). |
| A business's operators (function holders) | Configuration may add scrutiny, raise a bar or move work to a person, and never the reverse (section 2). |
| Maintainers of the Naive platform | Extensions enter as reviewed, bundled code, pass E1 to E4, and are switched on per box by a person (section 6). |
| The build-method extension (Daedalus) | Its first user, which needs the extension SDK (Torian, 2026-12-17 00:12Z; [C2.8](../C2-8-it-apqc-8-0/README.md#10-the-build-method-extension), [D14](../D14-the-build-method-in-effect/README.md)). |
| Businesses in other industries | A connector per record class their industry keeps outside, and an honest industry-fit answer (section 3). |

## 3. Context

This view sits at the Naive platform's outside boundary: how a business's software, configuration and reviewed extension code reach one box, and how outside tools connect by record class and industry.

| Neighbour | Direction | What passes |
|---|---|---|
| [Authority and threat model](../B12-authority-and-threat-model/README.md) | Inbound | The door is the only way in, acts are signed, and each act id is admitted once. |
| [Plans, verbs and requirements](../B16-plans-verbs-and-requirements/README.md) | Inbound | The allocation, person decision and funds check that a client script drives (section 4). |
| [The outside boundary](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) | Inbound | Connector manifests, the four tests for holding a record type, and the system-of-record states. |
| [Needs, amendments and the membership test](../B5-needs-amendments-and-the-membership-test/README.md) | Inbound | The test a business's own elements and an extension's realized elements pass. |
| [Operators](../B14-operators/README.md) | Inbound | The holding's budget, the ceiling of a task's configurable budget. |
| [Ownership and master records](../B7-ownership-and-master-records/README.md) | Inbound | The owner-change rule under which configuration values migrate. |
| [IT (APQC 8.0)](../C2-8-it-apqc-8-0/README.md) and [The build method in Effect](../D14-the-build-method-in-effect/README.md) | Outbound | The build-method extension and the Effect binding of the extension SDK. |
| Business scripts, the Naive web app, the CLI | Inbound | Signed acts and reads through the client SDK (section 4). |

## 4. Black box

What this view provides and what it requires, one row per aspect. Required members are declared in [`interface.json`](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | Three SDKs with separate risk rules, declared variation points, and connectors per record class and industry, so a business adapts Naive without loosening a guarantee. | The one door and signed acts ([B12](../B12-authority-and-threat-model/README.md)). |
| Function | Typed client reads and signed acts; typed configuration checked against variation points; reviewed extension code that adds kinds, record types, checks and more; connector tags and industry fit per record class. | The membership test (`B5:idea-slot`) and the outside boundary's manifests (section 3). |
| Authority | A worker may propose and never decide; only a person enables, upgrades, disables or retires an extension; each variation point names the role allowed to change it. | Permissions and signing keys (`B12:permission`, `B12:signing-key`), roles and holdings (`B14:role`). |
| Behavior | An extension install moves through available, enabled, upgrading, disabled and retired (`A5:extension-install`). A configuration change is an act through the door, audited and revertible. | Decisions a client proposes wait on a person (`B6:decision`). |
| Structure | The three SDK definitions, the variation point table (section 2), the connector catalog by record class and NAICS sector (section 3), and one install node per box and extension. | The element contract and its slots (section 2). |
| Derivation | Industry fit per record class and NAICS code: first-party, connector or none. The module and check nodes of a build plan, derived by the build-method extension (section 7). | Documents compiled from records ([B9](../B9-documents-and-snapshots/README.md)). |
| Effects | Client acts reach the door; connectors read and send to outside tools under A3's approval classes; retiring an extension deletes its data only after a final export. | Owner routes for records (`B7:route`), requests for missing inputs (`B8:request`). |
| Observation | Rules E1 to E4 report broken extensions at build time; the extension model checks the install lifecycle; the not-built ledger tracks the other SDKs and connector tags. | Metering of runs and cost (`B11:gap`). |

## 5. White box

How each of the eight aspects above is met inside this view.

| Aspect | How this view meets it |
|---|---|
| Purpose | [Section 1](#1-three-sdks) splits the three SDKs and their rules; [section 2](#2-variation-points) holds the two agreed principles ([B12](../B12-authority-and-threat-model/README.md): the door is the only way in). |
| Function | [`extension.ts`](../../../packages/naive/src/platform/extensions/extension.ts) holds `Extension.make`, the definition schema and `qualify`; the client and configuration SDKs are specified in [section 1](#1-three-sdks) and [section 2](#2-variation-points). |
| Authority | [`extension-install.ts`](../../../packages/naive/src/engine/kinds/extension-install.ts) refuses an agent on every install act (`installAdmission`); person-only rules live in [`rules.ts`](../../../packages/naive/src/platform/extensions/rules.ts) (E3) and [`B12:permission`](../B12-authority-and-threat-model/kinds/permission.json). |
| Behavior | [`A5:extension-install`](kinds/extension-install.json) is the install lifecycle; [section 7](#7-runtime-view-a-software-business-switches-on-the-build-method) walks it, and [`admit.ts`](../../../packages/naive/src/platform/graph/admit.ts) reads the enabled gate. |
| Structure | [`extension.ts`](../../../packages/naive/src/platform/extensions/extension.ts) `Definition` lists what an extension declares; the variation point table is in [section 2](#2-variation-points). |
| Derivation | [Section 3](#3-connectors-by-record-class-and-industry) defines industry fit; [`rules.ts`](../../../packages/naive/src/platform/extensions/rules.ts) `migrateState` derives where a node lands after an upgrade. |
| Effects | [Section 4](#4-runtime-view-a-businesss-script-commits-an-allocation-through-the-client-sdk) and [section 7](#7-runtime-view-a-software-business-switches-on-the-build-method) walk the acts through the door; [`bundled.ts`](../../../packages/naive/src/platform/extensions/bundled.ts) is the `Bundled` port the core reads extensions through (EE-420). |
| Observation | [`extension-test.ts`](../../../packages/naive/src/platform/extensions/extension-test.ts) breaks each rule on a copy; [`check-extensions.ts`](../../../packages/daedalus/scripts/check-extensions.ts) runs E1 to E4; [models/extension](../daedalus/models/extension/README.md) checks the lifecycle. |

## 6. Relationships

Declared in [`interface.json`](interface.json). No other view has filed a request on this view.

This view uses `B12:permission` and `B12:signing-key` (every client, configuration and install act enters the door signed), `B14:role` (the role allowed to change a variation point, and the holding's budget), `B5:idea-slot` (the membership test for a business's own elements and an extension's realized elements), `B6:decision` (decisions a client proposes), `B7:route` (configuration values migrate under the owner-change rule), `B8:request` (a client call naming a missing record), `B9:document` (a compile step's template never changes a fact), `B11:gap` (metering covers runs, not client calls), `B15:recipe` (the sandboxed precedent for pure extension code) and `C2.8:software-release` (the build-method extension, the first user). It publishes `A5:extension-install`.

## 1. Three SDKs

"SDK" names three different things, each with its own risk. The split was agreed by Torian ("I love the 3-way split", 01:39Z).

| SDK | What it does | Power it adds | Rule it keeps |
|---|---|---|---|
| Client | A typed TypeScript package for the door, over the HTTP API and MCP: read records and submit signed acts | none; every act still enters through the door | the door is the only way in ([B12](../B12-authority-and-threat-model/README.md)) |
| Configuration | Typed data that shapes one business's box, checked by schema and pinned to a Naive platform version | only at declared variation points (section 2) | businesses supply data, not code (decided 2026-12-14 06:32Z) |
| Extension | New code for the Naive platform: a step kind, a computation, a connector | real | enters the Naive platform only by review, versioning and tests, like a certified marketplace |

The Naive web app, the CLI and the simulator's simulated people would all use the client SDK, so the clients a business uses and the clients we use are the same.

The extension SDK has one sandboxed precedent, the `recipe` kind (EE-300). It runs pure code in a QuickJS sandbox that fails closed on clock, randomness, files and environment. An agent's candidate is kept only on the evaluator's score, a holdout check guards it, a person accepts it, and a monitor proposes rollbacks. Rule 3 of [B4](../B4-output-types-and-derivation/README.md) ("there are no custom computations") stands. Recipes stay a narrow, named exception, never a general way to run a business's own code.

Order: the extension SDK is specified first, because the build-method extension needs it (Torian, 2026-12-17 00:12Z), then the client SDK and the configuration SDK. Section 6 specifies it. None of the three is built.

## 2. Variation points

What a business may configure is declared in code, never in prose.

- **Fixed or configurable.** Each slot of the element metamodel is either fixed (opinionated) or a variation point. The term comes from software product lines.
- **What a variation point declares:** its type, its bounds, its default, and the role allowed to change it.
- **Where they sit.** Variation points sit at levels 5 (task) and 6 (step), as Torian directed (01:39Z). The one exception is the numbers in an activity's exit check, which may only be raised. Even at levels 5 and 6, only the parts in the table below are configurable.
- **Two principles** (agreed by Torian 2026-12-16 01:48Z, message cmsg_01TRojivaFzywKqAKrsycdv86bEfMr79ceKVaVAKYgzkCv):
  1. **More scrutiny, never less.** A business may add a review, raise a bar or move work to a person. It may never remove a check, lower a bar or hand a person's step to a worker.
  2. **Neutral choices are free, within bounds and behind a test.** Wording, model and layout must pass the task's eval set before they go live, and they can be reverted like a recipe.
- **The variation points:**

  | Part | Level | Configurable | Bounds |
  |---|---|---|---|
  | Performer | task | worker to person only | never person to worker, never code to model |
  | A review after a task | task | add only | a judge (worker) or a person |
  | Prompt text | task | yes | passes the eval set; versioned and revertible |
  | Model of a worker task | task | yes | from the allowed list, within the task's budget, passes the eval set |
  | Budget | task | yes | at most the holding's budget ([B14](../B14-operators/README.md)) |
  | Person deadline and reminders | task | yes | between a floor and a ceiling; escalation stays with a person |
  | Cadence of a scheduled task | task | yes | within bounds that the trigger-cycle check allows |
  | Retries | step | yes | from 0 up to a cap |
  | Timeout of an outside call | step | yes | within the outside-call deadline rule ([B15 8.6](../B15-programs/README.md#86-every-outside-call-has-a-deadline)) |
  | Template of a compile step | step | yes | design only; it never changes a fact ([B9](../B9-documents-and-snapshots/README.md)) |
  | Numbers in an activity's exit check | activity | raise only | the one exception above level 5: a bar may go up, never down |
  | Reads, writes, schemas, the door, step order, adding or removing steps | all | no | fixed by the step grammar and the contract |
  | Hold on a send until approved | step | no | always held; who approves comes from role configuration |

- **How a change is made.** A configuration change is an act through the door, so it is audited and can be reverted. It pins to the Naive platform version it was written against. When a variation point changes, its values migrate under the owner-change rule ([B7](../B7-ownership-and-master-records/README.md)).

These are never variation points, because the product's guarantees rest on them:

- the door and signed acts;
- person-only decisions;
- the funds check ([B16 section 6.1](../B16-plans-verbs-and-requirements/README.md#61-funded-is-a-gate-and-a-real-check));
- ownership by rule;
- the level 1 boundary contract;
- failure handling up the levels ([B16 section 5](../B16-plans-verbs-and-requirements/README.md#5-effects-states-and-failure-modes));
- the gate.

A business adds its own elements (activities and tasks below APQC's) only as proposals that the membership test ([B5](../B5-needs-amendments-and-the-membership-test/README.md)) admits. It never adds them as configuration, so every business keeps one shared, checked metamodel. This is recommended, not yet decided.

The variation point declarations and the configuration SDK are not built.

## 3. Connectors by record class and industry

[A3](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md) gives each outside system a manifest and the four tests for when Naive should hold a record type. Plans pass test 1 (institutional), so by default Naive holds them. Until a plan class is modelled end to end, test 3 fails, and the honest answer is "external for now, gap recorded".

Two additions:

1. **Each connector names the record classes it can hold and the NAICS sectors it serves.** Starting examples for roadmaps, to verify before any row is written:
   - software: Linear, Jira Product Discovery, Productboard, Aha!
   - construction: Primavera P6, Procore
   - manufacturing: PLM suites such as Arena and Teamcenter
   - pharmaceuticals: Planisware
2. **Industry fit is computed per record class, never blended into one score.** For a NAICS code, each record class its elements need is in one of three states:
   - first-party: A3 test 3 holds;
   - connector: a verified manifest exists for that class and sector;
   - none.

   The "none" rows are that industry's build list. APQC's industry-specific PCFs would sharpen the needs; they are not in the repository.

A business that keeps its product roadmap in Linear has the roadmap's system-of-record state set to `synced` or `external` (A3 4.2), chosen by a person. The connector catalog tags and the industry-fit computation are not built.

## 4. Runtime view: a business's script commits an allocation through the client SDK

The script runs on the business's own server, and the door on the hosted Naive platform. The client SDK is not built. Everything below the SDK call is built or designed in B16.

```mermaid
sequenceDiagram
  box Outside
    participant S as business script (client SDK)
    participant P as Finance holder
  end
  box Hosted (Naive platform)
    participant D as door
  end
  S->>D: propose allocation (signed by the script's worker key)
  Note over D: allocation: none -> proposed; a worker may propose, never decide
  D-->>P: decision card
  P->>D: decide (passkey-approved session key)
  D->>D: funds check (B16 6.1)
  alt covered
    Note over D: allocation: proposed -> decided; item: planned -> funded
  else not covered
    Note over D: refused; the item stays planned with the reason
  end
```

- **Failure.** A script that tries to decide is refused by the door, because a worker never decides.
- **End state.** The item is funded only after a person's decision and a passed funds check.

## 6. The extension SDK

Specified 2026-12-17. Torian decided the four choices below on cards between 00:17Z and 00:18Z. Built 2026-12-17 (EE-353): `Extension.make`, rules E1 to E4, the `extension-install` kind and the door's enabled gate, in [`platform/extensions/`](../../../packages/naive/src/platform/extensions/README.md). Daedalus, the build-method extension, is the one bundled extension ([`packages/daedalus`](../../../packages/daedalus/README.md)).

An extension is reviewed, versioned code that adds capabilities to the Naive platform, which a business switches on for its own box. Its first user is the build-method extension ([C2.8](../C2-8-it-apqc-8-0/README.md#10-the-build-method-extension), [D14](../D14-the-build-method-in-effect/README.md)).

Three rules keep it inside the product's guarantees:

1. **It adds, it never loosens.** An extension may add node kinds, element modules, checks, record types and connector requirements. It may never touch what section 2 says is never a variation point: the door, signed acts, person-only decisions, the funds check, ownership, the level 1 boundary and the gate.
2. **Switched on per box, by a person.** Enabling, upgrading, disabling and retiring are configuration acts through the door, audited and reversible up to retirement.
3. **The core never imports an extension.** An extension imports only the metamodel and the SDK. The Naive platform loads it through the kind registry. The core declares a port, the `Bundled` service in the extension SDK, and reads the bundled extensions only through it; the composition root (the build kit's own entry and its tests) provides the bundle (EE-420).

**The four decisions:**

1. **Bundled, then enabled per box.** An extension is reviewed code compiled into the Naive platform's build: a package in the monorepo, or a reviewed outside package pinned by version. A person enables it for their box. Code uploaded at run time and run in a sandbox waits for a third-party marketplace. This fits the Cloudflare hosting of D13, where loading code by a computed path breaks in a Worker.
2. **Namespaced ids.** Everything an extension adds is named `<extension>:<id>`, so it can never collide with the core or another extension. The separator is `:` because a node id is `<kind>/<key>` and keys already hold `/`.
3. **Disable keeps data read-only.** A disabled extension's nodes and records stay readable, and no event of its kinds is admitted. Re-enabling resumes them where they stopped. Deletion happens only on retirement, after a final export.
4. **The text is split** across this section (the SDK), D14 (its Effect binding) and C2.8 (the build-method extension).

**What an extension declares:** its id, version (Semantic Versioning), the Naive platform versions it runs on, the APQC elements whose code it carries, its node kinds, record types, checks, programs, connector needs, variation points and migrations. The binding is in D14.

**Four rules checked when the Naive platform is built:**

- **E1.** No id collides with the core or another extension.
- **E2.** Every element it realizes passes the membership test ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
- **E3.** No kind lets a worker fire an event the element contract gives to a person.
- **E4.** Every state a later version removes has a migration.

**The install lifecycle**, one node per box and extension:

```mermaid
stateDiagram-v2
  [*] --> available: the Naive platform version bundles it
  available --> enabled: a person enables it
  enabled --> upgrading: a person picks a newer version
  upgrading --> enabled: the migration runs in the same act
  enabled --> disabled: a person disables it
  disabled --> enabled: a person re-enables it
  disabled --> retired: a person retires it, after a final export
  retired --> [*]
```

**Standards:** Semantic Versioning (adopted). The OSGi bundle lifecycle (OSGi Core R8, chapter 4) is mapped: installed, resolved, active, stopped and uninstalled map onto available, enabled, disabled and retired. Considered, not adopted: the VS Code extension manifest (its shape, a declared engine range plus declared contributions), the WebAssembly Component Model and Cloudflare `Workers for Platforms`, both for a future third-party marketplace.

## 7. Runtime view: a software business switches on the build method

The model is [models/extension](../daedalus/models/extension/README.md). TLC holds `Safe` on extension/design.cfg in 16 distinct states.

```mermaid
sequenceDiagram
  actor P as Person (IT holder)
  box Hosted (the Naive platform, one Durable Object per box)
    participant D as door
    participant X as build-method extension
    participant C as connection port
  end
  box Outside
    participant G as GitHub
  end
  P->>D: enable build-method (signed act)
  Note over D: extension-install: available -> enabled
  P->>D: connect a GitHub repository (signed act)
  Note over D: connection: none -> connected
  D->>X: run plan
  X->>C: read the tree, commits, pull requests and CI
  C->>G: GitHub API with the box's connection
  G-->>C: actual state
  X-->>D: module and check nodes, derived
  D-->>P: the build plan, in dependency order
```

- **Failure: an upgrade with no migration** (extension/nomigrate.cfg breaks in 5 steps). A node reaches a state that version 2 drops, the extension upgrades, and the node sits in a state its kind no longer knows. Rule E4 refuses such a version when the Naive platform is built.
- **Failure: no enabled gate** (extension/nogate.cfg breaks in 1 step). The door admits an event of the kind while the box has the extension off. So the door's kind check reads the box's installs.
- **Failure: the connection lapses.** The plan says the actual state is unknown since the last read and never guesses.
- **End state:** the person sees the plan. A worker can never enable, upgrade, disable or retire an extension, because the door refuses it.

## 8. Gap table

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | A configuration pins to the Naive platform version it was written against, and its values migrate under the owner-change rule ([section 2](#2-variation-points)). |
| 2 | answered | A configuration change is an act through the door, so readers see it like any other write ([section 2](#2-variation-points)). |
| 3 | answered | Every SDK call is started by its caller; nothing in an SDK starts itself ([section 1](#1-three-sdks)). |
| 4 | answered | A client call that names a missing record gets `RecordMissing` from the door ([B8](../B8-inputs-import-fail-request/README.md)). |
| 5 | answered | Decisions a client proposes are person waits under [B15 8.5](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step). |
| 6 | answered | Client acts carry act ids the door admits once ([B12](../B12-authority-and-threat-model/README.md)). |
| 7 | open | A configuration value inside its bounds can still be harmful, and the simulation that exercises each business's real configuration is not built. |
| 8 | open | Rate limits and budgets per client key are not built; the metering of [B11](../B11-outcomes-and-cost-metering/README.md) covers runs, not client calls. |
| 9 | answered | Connector sends follow A3's approval classes, and the outside tool's system-of-record state is a person's choice ([section 3](#3-connectors-by-record-class-and-industry)). |
| 10 | answered | Two clients writing one record are serialized by the door, and a conflict on synced data is to be filed as a decision ([A3 4.2](../A3-the-outside-boundary-roles-system-of-record-capabi/README.md#42-the-lifecycle-a-node-kind-per-record-type)). |
| 11 | answered | Disabling an extension keeps its nodes and records read-only, and re-enabling resumes them; retiring it follows a final export ([section 6](#6-the-extension-sdk)). Revoking a client key follows the retire act. |
| 12 | answered | A client acts with the key of a person or worker, and only a person decides; variation points name the role that may change each one ([section 2](#2-variation-points)). |

## 9. Gap table for `extension-install`

The 12 questions are in [the master design's gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | An upgrade moves each node to the state the new version's migration names, in the same write, and rule E4 refuses a version with a dropped state and no migration ([section 7](#7-runtime-view-a-software-business-switches-on-the-build-method)). |
| 2 | answered | The door reads the install's state on every event of the extension's kinds, so a disable takes effect on the next event ([section 7](#7-runtime-view-a-software-business-switches-on-the-build-method)). |
| 3 | answered | Only a person's act starts an install's move; the release system only marks a migration a person's upgrade began ([section 6](#6-the-extension-sdk)). |
| 4 | answered | A caller that names no installs enables none, so a forgotten read refuses rather than admits ([models/extension](../daedalus/models/extension/README.md), nogate.cfg). |
| 5 | not applicable | Nothing waits on a person: an extension stays in its state until a person acts. |
| 6 | answered | A repeated act finds the install in its target state, which has no row for it, so nothing changes ([section 6](#6-the-extension-sdk)). |
| 7 | answered | Rules E1 to E4 refuse a wrong definition when the Naive platform is built ([section 6](#6-the-extension-sdk)). |
| 8 | answered | One node per business and extension, and one string comparison per event at the door ([section 6](#6-the-extension-sdk)). |
| 9 | answered | Retiring deletes after a final export, and nothing else leaves ([section 6](#6-the-extension-sdk)). |
| 10 | answered | Two acts on one install are ordered by the timeline like any other node's, and the second meets the first's state ([section 6](#6-the-extension-sdk)). |
| 11 | answered | A disabled extension's nodes stay read-only and resume on re-enable; retired is absorbing ([section 6](#6-the-extension-sdk)). |
| 12 | answered | A person enables, upgrades, disables and retires; an agent or a worker is refused ([section 7](#7-runtime-view-a-software-business-switches-on-the-build-method)). |

## 10. Models

| Model | Config | Result | What it shows |
|---|---|---|---|
| [models/extension](../daedalus/models/extension/README.md), `Extension.tla` | design.cfg | holds | `Safe` holds in 16 distinct states: an enabled gate and migrations keep every node in a state its kind knows. |
| same | nomigrate.cfg | breaks in 5 steps | An upgrade drops a state with no migration, and the node sits in a state its kind no longer knows; rule E4 refuses such a version when the Naive platform is built. |
| same | nogate.cfg | breaks in 1 step | The door admits an event of the kind while the box has the extension off; so the door's kind check reads the box's installs. |

Configuration changes have no model of their own yet; they reuse the door's admission and the owner-change rule (open work 3).

## 11. Quality

Against [ISO/IEC 25010](ref:iso-iec-25010):

| Characteristic | Promise | How it is shown |
|---|---|---|
| Security: integrity | Every act enters through the door signed, and a worker never decides. | [Section 4](#4-runtime-view-a-businesss-script-commits-an-allocation-through-the-client-sdk); `B12:permission`. |
| Functional suitability: correctness | An extension never loosens a guarantee, and no id collides with the core or another extension. | Rules E1 to E4 in [`rules.ts`](../../../packages/naive/src/platform/extensions/rules.ts); nogate.cfg and nomigrate.cfg. |
| Reliability: recoverability | A disabled extension keeps its nodes read-only and resumes on re-enable; retirement follows a final export. | [Section 6](#6-the-extension-sdk), decision 3; design.cfg. |
| Maintainability: modifiability | A business changes only declared variation points, and every change is audited and revertible. | [Section 2](#2-variation-points). |
| Compatibility: interoperability | Connectors name their record classes and NAICS sectors; a person chooses an outside tool as system of record. | [Section 3](#3-connectors-by-record-class-and-industry). |

## 12. Standards

- [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010): the view and its viewpoint, context.
- [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288): the stage in the header.
- [ISO/IEC 25010](ref:iso-iec-25010): the quality characteristics in section 11.
- [Semantic Versioning](ref:semver): an extension's version and the Naive platform range it runs on (adopted, section 6).
- [NAICS](ref:naics): the sectors a connector names (section 3).
- [TLA+](ref:tla-plus): the extension model in section 10.
- OSGi Core R8 bundle lifecycle: mapped in section 6, which also names the standards considered and not adopted.

## 13. Decisions

- 2026-12-16 01:39Z (Torian, message cmsg_01TRojivaFzywKqAKrsycdv8LsUWs4ExZt4xLnfFAcM8Xh): the three-way split of SDKs, and variation points at levels 5 and 6.
- 2026-12-16 01:48Z (Torian, message cmsg_01TRojivaFzywKqAKrsycdv86bEfMr79ceKVaVAKYgzkCv): the two variation point principles.
- 2026-12-14 06:32Z: businesses supply data, not code.
- 2026-12-17 00:17Z to 00:18Z (Torian): the four extension decisions in section 6; the extension SDK is specified first (2026-12-17 00:12Z).
- [EE-353](../../decisions/EE-353.json): the extension SDK, built 2026-12-17.
- [EE-300](../../decisions/EE-300.json): one graph of stateful nodes; the sandboxed `recipe` kind.
- [EE-420](../../decisions/EE-420.json): the core reads bundled extensions only through the `Bundled` port.
- [EE-406](../../decisions/EE-406.json): the 13 sections of a complete view.
- Recommended, not yet decided: a business adds its own elements only as proposals the membership test admits (section 2).

## 15. Open work

1. **`a5-variation-point-declarations`**: declare each variation point of section 2 in code with its type, bounds, default and allowed role, and check configuration acts against it at the door.
2. **`a5-client-sdk`**: the typed TypeScript client over the HTTP API and MCP that reads records and submits signed acts, shared by the Naive web app, the CLI and business scripts.
3. **`a5-configuration-sdk`**: typed configuration data pinned to a Naive platform version, with migrations under the owner-change rule, and a model of configuration changes.
4. **`a5-connector-tags-and-industry-fit`**: tag each connector manifest with its record classes and NAICS sectors, and compute industry fit per record class.
5. **`a5-client-key-limits`**: rate limits and budgets per client key (gap 8), and the simulation that exercises each business's real configuration (gap 7).

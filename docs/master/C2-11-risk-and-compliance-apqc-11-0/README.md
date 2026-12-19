# C2.11 Risk and compliance (APQC 11.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint ([ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (only a person commits the business), FD5 (a disclosure is a snapshot of a compiled document) |
| Stage ([ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288)) | design definition, written before the metamodel; re-derive |
| Verification method | model checking: TLC on the eight shared record-type models in [D2](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) and [the disclosure model](models/disclosure/Disclosure.tla) |
| Evidence | [the build contracts](kinds/), [the record lifecycle models](../D2-element-and-record-type-modules-in-effect/models/record-types/), [the disclosure model](models/disclosure/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 7. Risk and compliance (category 11) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; build contracts and pstack pass 2026-12-16; re-derivation pending |

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| Founders and compliance leads | Managing enterprise risk, policies, policy exceptions, controls, regulatory filings, authority notices, audits, audit findings, corrective actions, legal holds, legal matters, continuity plans, exercises, and external disclosures without agents committing the business or leaking withheld fields. |
| Other function owners | Raising B8 requests to `policy`'s single owner at 11.0 (R1 and R4), coordinating legal matters placed here under E4, and receiving corrective actions without duplicating master records. |
| Builders of Naive | Exact D11 build contracts for all fourteen kinds in `kinds/`, single-writer splits for `policy`, `risk`, and `corrective-action`, narrowing `by: anyone` under EE-348, and closing the `NoFilter` disclosure test gap. |
| Auditors and regulators | Traceable [APQC Process Classification Framework](ref:apqc-pcf) 11.0 process contracts across 11.1 through 11.4 and [TLA+](ref:tla-plus) verified invariants on risk handling and external disclosure. |

## Context

The entity of interest is APQC function 11.0 Manage Enterprise Risk, Compliance, Remediation, and Resiliency (process groups 11.1 through 11.4). Its neighbours:

| Neighbour | Where it sits | What passes |
|---|---|---|
| Founders and compliance leads | Outside the box | Signed person acts filing, treating, closing, and reopening `risk`; approving `policy`, `policy-exception`, `continuity-plan`, and `disclosure`; activating `control`, `audit`, `corrective-action`, and `legal-hold`; issuing `filing`; and handling `authority-notice`, `audit-finding`, `legal-matter`, and `exercise`. |
| Regulators and investors | Outside the box | Authority notices entering 11.2.2 and clearance-filtered, sha256-verified `disclosure` snapshots delivered once and logged first. |
| Six other functions defining policies | Inside Naive ([C1](../C1-the-venture-and-the-13-functions/README.md)) | Nine policy-defining processes raise B8 requests to `policy`'s single owner at 11.0 (R1 and R4). |
| External relationships | Inside Naive (C2.12) | Authored the `legal-matter` build contract under E4; ownership sits here at 11.3. |
| Shared Naive engine | Inside Naive ([B7](../B7-ownership-and-master-records/README.md), [B8](../B8-inputs-import-fail-request/README.md), B9, [B12](../B12-authority-and-threat-model/README.md), [B15](../B15-programs/README.md), [D2](../D2-element-and-record-type-modules-in-effect/README.md), [D11](../D11-build-readiness/README.md)) | Master-record routes, B8 cross-function requests, B9 snapshot rendering and sha256 hashing, door permission checks, workflow runs, shared record-type TLA+ models, and build-contract gates. |

## Black box

From outside Risk and compliance, the contract covers all eight Naive aspects (structured per [arc42](ref:arc42) and [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010)):

| Aspect | External contract |
|---|---|
| Purpose | Run APQC 11.0 enterprise risk, compliance, remediation, and resiliency processes (11.1 through 11.4) plus venture-level compliance disclosures across fourteen build-contract kinds alongside target outputs `obligation` and `control-test`. |
| Structure | One level 1 APQC function (11.0) across four level 2 groups (11.1 to 11.4). Owns fourteen build contracts (`policy`, `policy-exception`, `risk`, `control`, `filing`, `authority-notice`, `audit`, `audit-finding`, `corrective-action`, `legal-hold`, `legal-matter`, `continuity-plan`, `exercise`, `disclosure`). |
| Function | Drafts records via schema-checked code acts; accepts signed person acts for all operational, approval, treatment, remediation, and disclosure transitions; enforces clearance filtering, sha256 hash verification, log-before-delivery, and single delivery on `disclosure`; and routes cross-function policy and legal dependencies through B8 requests. |
| Authority | Code fires draft acts after schema validation and evidence/runner events declared by schema. Only a person fires `approve`, `activate`, `issue`, `file`, `treat`, `close`, `reopen`, `dispute`, `fulfil`, `cancel`, `retire`, or disclosure approval. Agents never move any lifecycle (`AgentNeverMoves`, `OnlyPersonApproves`). |
| Behavior | Thirteen kinds follow shared D2 record-type lifecycles (Document, Request, Risk, Register, Commitment, Case, Program, Run), and `disclosure` follows its own four-stage lifecycle (`drafted`, `approved`, `logged`, `delivered`). Invalid or unauthorized writes append nothing; concurrent edits resolve by timeline `seq` or `VersionConflict`. |
| Derivation | `disclosure` renders a clearance-filtered snapshot of compiled documents (B9) and hashes the bytes with sha256; none of the other thirteen kind build contracts declare intra-record derived fields. |
| Effects | Reads and writes master records under `legal/`, `<business>/relationships/matters/`, and `governance/disclosures/`; stores disclosure snapshot bytes in the blob store under their sha256; asks a model to draft records; and appends signed acts through the door. |
| Observation | Emits workflow `step` spans (`engine`, `operation`, `record`, `run`) and `door.act` spans (`business`, `act`, `seq`, `record`, `event`), stamped with `updated` timestamps from the venture clock and disclosure audit logs. |

## White box

Internally, Risk and compliance binds its process catalog and fourteen kind build contracts to graph members and formal models (implementation files are bound in the D views):

| Aspect | Concrete binding |
|---|---|
| Purpose | Realizes APQC 11.0 (11.1.1 through 11.4.5) inside `C1:phase` via fourteen `D11:build` contracts in [`kinds/`](kinds/). |
| Structure | Master records bind to `B7:route` under fourteen single-owner routes: `legal/policies` (11.0), `legal/policy-exceptions` (11.3), `legal/risks` (11.1), `legal/controls` (11.2), `legal/filings` (11.2), `legal/authority-notices` (11.2), `legal/audits` (11.2), `legal/audit-findings` (11.2), `legal/corrective-actions` (11.3), `legal/legal-holds` (11.3), `<business>/relationships/matters` (11.3), `legal/continuity-plans` (11.4), `legal/exercises` (11.4), and `governance/disclosures` (venture, level 0). |
| Function | Binds drafting and door writes to `B15:workflow-run` and `D11:build`, snapshot rendering and sha256 verification for `disclosure` to B9 snapshot rules, and policy/expert/resource/knowledge boundaries to `B8:request`. |
| Authority | Binds sender enforcement to `B12:permission` across all fourteen contracts: `code` on draft events and evidence/runner reports, and `person` on every operational, legal, compliance, and disclosure-approval act. Narrowing `by: anyone` is tracked under EE-348. |
| Behavior | Binds thirteen kinds to shared TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) (`Case.tla`, `Commitment.tla`, `Document.tla`, `Program.tla`, `Register.tla`, `Request.tla`, `Risk.tla`, `Run.tla`) and `disclosure` to [the disclosure model](models/disclosure/Disclosure.tla). |
| Derivation | [disclosure.json](kinds/disclosure.json) follows B9 snapshot rendering and sha256 digesting rules; the other thirteen `D11:build` contracts declare `"derived": []`. |
| Effects | Each `D11:build` contract in [`kinds/`](kinds/) declares model-backed drafting via `B15:workflow-run` and door writes via `write <kind>`; [disclosure.json](kinds/disclosure.json) additionally binds blob-store byte persistence and single delivery. |
| Observation | Each `D11:build` contract declares `updated` clock reads, timeline `seq` ordering, `VersionConflict` conflict handling, and `B15:workflow-run` / door tracing spans; `disclosure` logs approved sha256 bytes before delivery. |

## 7. Risk and compliance (category 11)

| Process | Target outputs |
|---|---|
| 11.1.1 Risk framework and policies | policy |
| 11.1.2, 11.1.3 Enterprise and function risk | risk |
| 11.2.1 Compliance framework | policy, control |
| 11.2.2 Regulatory compliance | obligation, filing, authority-notice, control-test, audit, audit-finding |
| 11.3.1 Remediation plans | corrective-action |
| 11.3.2, 11.3.3 Experts, resources | boundary |
| 11.3.4 Legal aspects | legal-hold; boundary: `legal-matter` |
| 11.3.5 Damage cause | corrective-action |
| 11.3.6 Amend or create policy | policy, policy-exception |
| 11.4.1, 11.4.2, 11.4.4 Resilience, continuity | continuity-plan |
| 11.4.3 Test continuity | exercise |
| 11.4.5 Share risk knowledge | boundary |

`policy` has one owner here. The nine processes in six other functions that define policies raise a request to it (R1 and R4 in [C1](../C1-the-venture-and-the-13-functions/README.md)). The request is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor.

## Build contracts

Each Risk and compliance node kind has a build contract in [kinds/](kinds/), one file per kind, read by the D11 contract gates ([D11](../D11-build-readiness/README.md), "Build contracts"). Every kind comes from its record schema, so each contract names its schema in place of a machine table.

| Kind | Lifecycle shape | Writer | Owner |
|---|---|---|---|
| [policy](kinds/policy.json) | document | 11.3.6 | 11.0 |
| [policy-exception](kinds/policy-exception.json) | request | 11.3.6 | 11.3 |
| [risk](kinds/risk.json) | risk (the case shape, renamed) | 11.1.2 and 11.1.3 | 11.1 |
| [control](kinds/control.json) | register | 11.2.1 | 11.2 |
| [filing](kinds/filing.json) | commitment | 11.2.2 | 11.2 |
| [authority-notice](kinds/authority-notice.json) | case | 11.2.2 | 11.2 |
| [audit](kinds/audit.json) | program | 11.2.2 | 11.2 |
| [audit-finding](kinds/audit-finding.json) | case | 11.2.2 | 11.2 |
| [corrective-action](kinds/corrective-action.json) | program | 11.3.1 and 11.3.5 | 11.3 |
| [legal-hold](kinds/legal-hold.json) | program | 11.3.4 | 11.3 |
| [legal-matter](kinds/legal-matter.json) | case | 11.3 | 11.3 |
| [continuity-plan](kinds/continuity-plan.json) | document | 11.4.1, 11.4.2 and 11.4.4 | 11.4 |
| [exercise](kinds/exercise.json) | run | 11.4.3 | 11.4 |
| [disclosure](kinds/disclosure.json) | its own | the disclose program | the venture |

Every contract declares a person as the sender of each act and code as the sender of each draft and each event the evidence or the runner reports. In the code today, the drafts and some acts are open to anyone. That gap counts under gate contract-2, and one later build narrows it for every kind.

Disclosure sits here because a disclosure to a regulator or an investor is a compliance act. Its writer is the disclose program, and no element declares that write yet. `legal-matter` sits here under E4 ([C1](../C1-the-venture-and-the-13-functions/README.md)); its contract was authored alongside C2.12.

What the contracts declare and the code does not do yet:

- The tests each contract names as fixtures are not built (owner F-master). The disclosure is the exception: its test covers three of its four bug configs, and the NoFilter case is not built (owner F-master).
- Policy, risk and corrective-action each have more than one writer process in this function. The contracts name them together. Their split into one writer each is not built (owner F-master).

## Runtime view: a risk is raised, treated and closed (11.1.2)

Trigger: a person sees that a supplier could fail. Where: the hosted working copy.

1. A person files the risk with its likelihood and impact ranges. Node risk: none to open.
2. A person starts its treatment. Node risk: open to treating.
3. A person resolves it once the treatment is in place. Node risk: treating to closed.
4. A person reopens it when the supplier fails again. Node risk: closed to open.
5. Failure: `Risk-anyone.cfg` breaks `AgentNeverMoves`. It is the code today, where every risk event is open to anyone, so an agent files a risk itself. `Risk-design.cfg` holds, because every act is a person's and an agent's attempt is held.
6. End: the risk is closed, or open again with a new treatment. A risk nobody treats stays open, because dropping one is not a move.

### Runtime view: the business sends an audit pack to an authority (11.2.2)

Trigger: an authority notice asks for evidence. Where: the hosted working copy. The bytes are kept in the blob store.

1. `naive disclose draft` renders the snapshot for the authority's audience and keeps the bytes under their sha256. Node disclosure: none to drafted.
2. A person approves those exact bytes. Node disclosure: drafted to approved.
3. `naive disclose sent` renders the snapshot again and compares the sha256. When they match, it writes the log. Node disclosure: approved to logged.
4. It then marks the disclosure delivered, once. Node disclosure: logged to delivered.
5. Failure: each bug config of [the disclosure model](models/disclosure/) leaves out one rule. `AgentApproves.cfg` breaks `OnlyPersonApproves`, because an agent approves. `DeliverFirst.cfg` breaks `NeverUnlogged`, because the disclosure is delivered before it is logged. `NoHashCheck.cfg` breaks `SentIsApproved`, because a record changes after approval and the new bytes go out. `NoFilter.cfg` breaks `NothingWithheldLeaks`, because a field above the audience's clearance is sent. Design.cfg holds all five invariants under TLC safety checking (`-deadlock`).
6. End: the authority has the approved bytes, sent once, and the log names them.

## Relationships

Declared in [interface.json](interface.json):

- **Uses (`uses`):** `B7:route` (fourteen single-owner master record routes), `B8:request` (policy requests from nine processes across six functions plus cross-function boundaries), `B12:permission` (door sender enforcement across all fourteen kinds), `B15:workflow-run` (workflow runs drafting kinds and running `disclose`), `C1:phase` (venture lifecycle phases, R1, R4, E4), and `D11:build` (kind build contract schema).
- **Off-graph rules (`off_graph`):** `B1` (APQC levels 0 to 6), `B2` (level 3 ICOM authoring rule), `B3` (T8 ownership placement), `B9` (snapshot rendering and sha256 digesting), `C2.12` (E4 placement of `legal-matter` at 11.3), and `D2` (eight shared record-type lifecycle models).

## Models

All eight shared lifecycle shapes in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) are verified with TLC, and [the disclosure model](models/disclosure/Disclosure.tla) is verified with TLC safety checking (`-deadlock`):

| Model | Kinds covered | Design config | Bug config |
|---|---|---|---|
| `Risk.tla` | `risk` | `Risk-design.cfg` holds (`TypeOK`, `PersonOnly`, `SystemOnly`, `AgentNeverMoves`, `AbsorbingStays`) | `Risk-anyone.cfg` breaks `AgentNeverMoves` |
| `Case.tla` | `authority-notice`, `audit-finding`, `legal-matter` | `Case-design.cfg` holds | `Case-anyone.cfg` breaks `AgentNeverMoves` |
| `Commitment.tla` | `filing` | `Commitment-design.cfg` holds | `Commitment-anyone.cfg` breaks `AgentNeverMoves` |
| `Document.tla` | `policy`, `continuity-plan` | `Document-design.cfg` holds | `Document-anyone.cfg` breaks `AgentNeverMoves` |
| `Program.tla` | `audit`, `corrective-action`, `legal-hold` | `Program-design.cfg` holds | `Program-anyone.cfg` breaks `AgentNeverMoves` |
| `Register.tla` | `control` | `Register-design.cfg` holds | `Register-anyone.cfg` breaks `AgentNeverMoves` |
| `Request.tla` | `policy-exception` | `Request-design.cfg` holds | `Request-anyone.cfg` breaks `AgentNeverMoves` |
| `Run.tla` | `exercise` | `Run-design.cfg` holds | `Run-anyone.cfg` breaks `AgentNeverMoves` |
| `Disclosure.tla` | `disclosure` | `Design.cfg` holds all five invariants (`OnlyPersonApproves`, `SentOnce`, `NeverUnlogged`, `SentIsApproved`, `NothingWithheldLeaks`; 14 distinct states under `-deadlock`) | `AgentApproves.cfg`, `DeliverFirst.cfg`, `NoHashCheck.cfg`, `NoFilter.cfg` each break their named invariant |

Note on TLC and the disclosure model: the pinned TLC runner invokes TLC without `-deadlock`, so Design.cfg stops at finite-horizon deadlock after `Done` or after post-approval `RecordChanges` invalidates `approvedHash`. Adding explicit terminal stuttering to `Disclosure.tla` (or passing `-deadlock` for finite-horizon protocol models) is raised as an open point.

## Quality

| Quality characteristic | Target | Verification |
|---|---|---|
| Security (sender authority and clearance) | Zero agent-initiated lifecycle transitions across all fourteen kinds; zero fields above audience clearance leaked in a disclosure. | TLC `AgentNeverMoves`, `PersonOnly`, `SystemOnly`, `OnlyPersonApproves`, and `NothingWithheldLeaks`; EE-348 `by: anyone` narrowing build and `NoFilter` fixture build. |
| Integrity (approved bytes and log-first delivery) | Delivered disclosure bytes always match the person-approved sha256, are logged before delivery, and are delivered at most once. | TLC `SentIsApproved`, `NeverUnlogged`, and `SentOnce` on `Disclosure.tla`. |
| Reliability (absorbing terminal states) | Terminal states never transition again; invalid writes append nothing and concurrent edits fail closed with `VersionConflict`. | TLC `AbsorbingStays` on all eight shared D2 design configs; timeline `seq` ordering in [`kinds/`](kinds/). |

## Standards

| Standard | Catalog reference | Role in this view |
|---|---|---|
| Architecture description | [ISO/IEC/IEEE 42010](ref:iso-iec-ieee-42010) | Viewpoint, stakeholders, concerns, and 13-section view framing. |
| System lifecycle processes | [ISO/IEC/IEEE 15288](ref:iso-iec-ieee-15288) | Lifecycle stage (`design definition`) and verification framing. |
| Process classification | [APQC Process Classification Framework](ref:apqc-pcf) | Category 11.0 Manage Enterprise Risk, Compliance, Remediation, and Resiliency (11.1 through 11.4). |
| Formal verification | [TLA+](ref:tla-plus) | Model checking of the eight shared D2 record-type lifecycles and the `Disclosure` protocol. |
| Architecture template | [arc42](ref:arc42) | Black-box and white-box decomposition across the eight aspects. |

## Decisions

- **EE-348 (adopted):** Kind build contracts in [`kinds/`](kinds/) declare sender authority, operations, invariants, and fixtures; narrowing `by: anyone` is one repo-wide build.
- **EE-406 (adopted):** Every view follows the 13-section architecture standard with eight aspects in both Black box and White box.
- **R1 / R4 / E4 / T8 (adopted in C1 and B7):** `policy` has one owner at 11.0 with nine cross-function writers raising B8 requests; `legal-matter` sits here at 11.3 under E4; owners sit at level 2 or above.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its fourteen kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | Every kind table changes only by a Naive pull request, and a changed record schema gets a new version and migration (declared in [`kinds/`](kinds/) and [D11](../D11-build-readiness/README.md)). |
| 2 | answered | Invalid or refused writes append nothing and leave the record unchanged; a post-approval edit on a `disclosure` causes the sha256 check to refuse logging and delivery ([Runtime view](#runtime-view-the-business-sends-an-audit-pack-to-an-authority-1122) step 3). |
| 3 | answered | A workflow run of the writing process starts each draft, and `naive disclose draft` starts a disclosure ([Runtime view](#runtime-view-the-business-sends-an-audit-pack-to-an-authority-1122) step 1); no kind starts itself. |
| 4 | answered | A missing cross-function input or policy request is a [B8](../B8-inputs-import-fail-request/README.md) request to its owner. |
| 5 | answered | Open risks stay open until a person treats and closes them ([Runtime view](#runtime-view-a-risk-is-raised-treated-and-closed-1112) step 6), and pending filings, exceptions, and disclosures wait for explicit person action ([Build contracts](#build-contracts)). |
| 6 | answered | The door writes each act id once ([`kinds/`](kinds/)), and `disclosure` delivery is idempotent by disclosure id ([Models](#models), `SentOnce`). |
| 7 | answered | Code checks every model draft against the record schema before `create`, `disclose sent` checks the sha256 against the approved bytes ([Runtime view](#runtime-view-the-business-sends-an-audit-pack-to-an-authority-1122) step 3), and a person approves every operational, legal, and disclosure act ([Build contracts](#build-contracts)). |
| 8 | answered | Model drafting steps run inside their workflow run's budget ([White box](#white-box) and [`kinds/`](kinds/)). |
| 9 | answered | Filings, legal holds, authority notices, and external disclosures commit the business to regulators and counterparties, so only a person approves or issues them ([Build contracts](#build-contracts)), and clearance filtering prevents withholding leaks ([Models](#models)). |
| 10 | answered | Concurrent acts are ordered by timeline `seq` and concurrent draft edits fail with `VersionConflict` ([`kinds/`](kinds/)). |
| 11 | answered | Only a person cancels, voids, or retires a record, and terminal states are absorbing ([Models](#models), `AbsorbingStays`). |
| 12 | answered | [Build contracts](#build-contracts): code writes drafts and runner/evidence events, and a person makes every other act. |

## Open work

### Folded out of this view

- "hand off" is replaced by the B8 request (C1 R4, confirmed 04:32Z). R1 and R4 link C1.

### To re-derive

1. ICOM is not authored. These tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md), each level 3 process authors its ICOM first, and levels 1 and 2 are computed from it.

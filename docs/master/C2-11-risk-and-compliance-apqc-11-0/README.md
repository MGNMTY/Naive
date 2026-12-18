# C2.11 Risk and compliance (APQC 11.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | model checking: TLC on the risk shape and the disclosure model (sections 9 and 10) |
| Evidence | [the build contracts](kinds/), [the record lifecycle models](../D2-element-and-record-type-modules-in-effect/models/record-types/), [the disclosure model](models/disclosure/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 11 7. Risk and compliance (category 11) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; build contracts and pstack pass 2026-12-16; re-derivation pending |
| Serves | FD4 (APQC levels and contracts), FD3 (only a person commits the business), FD5 (a disclosure is a snapshot of a compiled document) |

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

## 8. Build contracts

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
| [continuity-plan](kinds/continuity-plan.json) | document | 11.4.1, 11.4.2 and 11.4.4 | 11.4 |
| [exercise](kinds/exercise.json) | run | 11.4.3 | 11.4 |
| [disclosure](kinds/disclosure.json) | its own | the disclose program | the venture |

Every contract declares a person as the sender of each act and code as the sender of each draft and each event the evidence or the runner reports. In the code today, the drafts and some acts are open to anyone. That gap counts under gate contract-2, and one later build narrows it for every kind.

Disclosure sits here because a disclosure to a regulator or an investor is a compliance act. Its writer is the disclose program, and no element declares that write yet.

What the contracts declare and the code does not do yet:

- The tests each contract names as fixtures are not built (owner F-master). The disclosure is the exception: its test covers three of its four bug configs, and the NoFilter case is not built (owner F-master).
- Policy, risk and corrective-action each have more than one writer process in this function. The contracts name them together. Their split into one writer each is not built (owner F-master).

## 9. Runtime view: a risk is raised, treated and closed (11.1.2)

Trigger: a person sees that a supplier could fail. Where: the hosted working copy.

1. A person files the risk with its likelihood and impact ranges. Node risk: none to open.
2. A person starts its treatment. Node risk: open to treating.
3. A person resolves it once the treatment is in place. Node risk: treating to closed.
4. A person reopens it when the supplier fails again. Node risk: closed to open.
5. Failure: Risk-anyone.cfg breaks AgentNeverMoves. It is the code today, where every risk event is open to anyone, so an agent files a risk itself. Risk-design.cfg holds, because every act is a person's and an agent's attempt is held.
6. End: the risk is closed, or open again with a new treatment. A risk nobody treats stays open, because dropping one is not a move.

## 10. Runtime view: the business sends an audit pack to an authority (11.2.2)

Trigger: an authority notice asks for evidence. Where: the hosted working copy. The bytes are kept in the blob store.

1. `naive disclose draft` renders the snapshot for the authority's audience and keeps the bytes under their sha256. Node disclosure: none to drafted.
2. A person approves those exact bytes. Node disclosure: drafted to approved.
3. `naive disclose sent` renders the snapshot again and compares the sha256. When they match, it writes the log. Node disclosure: approved to logged.
4. It then marks the disclosure delivered, once. Node disclosure: logged to delivered.
5. Failure: each bug config of [the disclosure model](models/disclosure/) leaves out one rule. AgentApproves.cfg breaks OnlyPersonApproves, because an agent approves. DeliverFirst.cfg breaks NeverUnlogged, because the disclosure is delivered before it is logged. NoHashCheck.cfg breaks SentIsApproved, because a record changes after approval and the new bytes go out. NoFilter.cfg breaks NothingWithheldLeaks, because a field above the audience's clearance is sent. disclosure/Design.cfg holds all five rules.
6. End: the authority has the approved bytes, sent once, and the log names them.

TLC 1.8.0 results:

| Config | Result |
|---|---|
| Risk-design.cfg | holds: TypeOK, PersonOnly, SystemOnly, AgentNeverMoves, AbsorbingStays (12 distinct states) |
| Risk-anyone.cfg | breaks AgentNeverMoves |
| disclosure/Design.cfg | holds: OnlyPersonApproves, SentOnce, NeverUnlogged, SentIsApproved, NothingWithheldLeaks |
| AgentApproves.cfg, DeliverFirst.cfg, NoHashCheck.cfg, NoFilter.cfg | each breaks the rule named in step 5 |

The other lifecycle shapes (document, request, register, commitment, case, program, run) are checked in [models/record-types](../D2-element-and-record-type-modules-in-effect/models/record-types/), and the views of the kinds that share each shape name its configs.

## Folded out of this view

- "hand off" is replaced by the B8 request (C1 R4, confirmed 04:32Z). R1 and R4 link C1.

## To re-derive

1. ICOM is not authored. These tables list target outputs only. Under [B2](../B2-the-element-contract-icom/README.md), each level 3 process authors its ICOM first, and levels 1 and 2 are computed from it.
2. Every `boundary:` row was a handoff under the old R4. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 (confirmed 04:32Z), it is a [B8](../B8-inputs-import-fail-request/README.md) request that rises to the lowest common ancestor. Each row must name the record type requested and its owner under T5 and T8 ([B7](../B7-ownership-and-master-records/README.md)).
3. If any of the nine other processes writes `policy` instead of requesting it, T8 moves the owner to the venture. Re-derive which of them write.
4. 11.2.2 names obligation and control-test, which have no node kind yet.

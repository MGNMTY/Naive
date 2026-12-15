# Master design: index

Restructured 2026-12-15 (approved by Torian 04:10Z) as an architecture description under ISO/IEC/IEEE 42010. Each view opens with a header: viewpoint, MOF layer, MDA platform (relative: always says which platform), ISO/IEC/IEEE 15288 stage, verification method and evidence. Status is written by hand today; a check that computes it is planned (not built).

Fold pass: every view folded and verified by Torian (04:18Z, 04:32Z, 04:43Z, 04:52Z). C2.1 to C2.13 had a light fold; each ends with a To re-derive list (38 items) for re-derivation under the new metamodel, Strategy first.

Platform rule: "platform" always names which one (the Naive platform, the Effect platform, a harness platform). C2 rule: one view per function; authored parts only, contracts generated; all 13 re-derived under the new metamodel, Strategy first.


## A. Context

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| A0 | [Architecture drivers](views/A0-architecture-drivers.md) | architecture definition | inspection (Torian 05:05Z) | - | no | no |
| A1 | [The box and its zones](views/A1-the-box-and-its-zones.md) | architecture definition | none | - | no | no |
| A2 | [Terms](views/A2-terms.md) | architecture definition | inspection (Torian, 02:06Z card) | - | no | no |
| A3 | [The outside: boundary roles, system of record, capability manifest](views/A3-the-outside-boundary-roles-system-of-record-capabi.md) | architecture definition | analysis | models/system-of-record | no | no |
| A4 | [How people reach the box: channels and harnesses](views/A4-how-people-reach-the-box-channels-and-harnesses.md) | architecture definition | none | - | no | no |

## B. Metamodel

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| B1 | [Levels 0 to 6](views/B1-levels-0-to-6.md) | design definition | inspection (Torian verified 02:48Z) | Superseded text from sections 1 and 17 kept below 24's until the fold pass. | no | no |
| B2 | [The element contract (ICOM)](views/B2-the-element-contract-icom.md) | design definition | none | - | no | no |
| B3 | [Theorems T1 to T8](views/B3-theorems-t1-to-t8.md) | design definition | proof sketch; no Lean | - | no | no |
| B4 | [Output types and derivation](views/B4-output-types-and-derivation.md) | design definition | analysis (13 freshness) | - | no | no |
| B5 | [Needs, amendments and the membership test](views/B5-needs-amendments-and-the-membership-test.md) | design definition | analysis | models/need, models/decision | no | no |
| B6 | [Decisions](views/B6-decisions.md) | design definition | analysis | models/decision | no | no |
| B7 | [Ownership and master records](views/B7-ownership-and-master-records.md) | design definition | none | - | no | no |
| B8 | [Inputs: import, fail, request](views/B8-inputs-import-fail-request.md) | design definition | none | - | no | no |
| B9 | [Documents and snapshots](views/B9-documents-and-snapshots.md) | design definition; Phase A send log implemented | test (Phase A, evidence to link) | - | no | partly |
| B10 | [Wiring, hand-off and resource lifetime](views/B10-wiring-hand-off-and-resource-lifetime.md) | design definition | analysis | models/wiring, models/scope | no | no |
| B11 | [Outcomes and cost metering](views/B11-outcomes-and-cost-metering.md) | design definition | analysis | ../models/metering/Metering.tla (journal.cfg, buffer.cfg) | no | no |
| B12 | [Authority and threat model](views/B12-authority-and-threat-model.md) | design definition | analysis | ../models/authority/WorkerReach.tla (revoke.cfg, sync.cfg); `packages/naive/src/engine/agents/reach.ts`; `packages/naive/src/router/orchestration/keys.ts`; 12-07 Worker.tla finding (hosted-worker) | no | no |

## C. Model

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| C1 | [The venture and the 13 functions](views/C1-the-venture-and-the-13-functions.md) | design definition, written before the metamodel | none | - | no | no |
| C2.1 | [Strategy (APQC 1.0)](views/C2-1-strategy-apqc-1-0.md) | design definition, written before the metamodel; re-derive first | none | contracts/strategy-contracts.md | no | no |
| C2.2 | [Products (APQC 2.0)](views/C2-2-products-apqc-2-0.md) | design definition, written before the metamodel; re-derive | none | contracts/products-contracts.md | no | no |
| C2.3 | [Marketing and sales (APQC 3.0)](views/C2-3-marketing-and-sales-apqc-3-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.4 | [Supply chain (APQC 4.0)](views/C2-4-supply-chain-apqc-4-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.5 | [Service delivery (APQC 5.0)](views/C2-5-service-delivery-apqc-5-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.6 | [Customer service (APQC 6.0)](views/C2-6-customer-service-apqc-6-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.7 | [Human capital (APQC 7.0)](views/C2-7-human-capital-apqc-7-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.8 | [IT (APQC 8.0)](views/C2-8-it-apqc-8-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.9 | [Finance (APQC 9.0)](views/C2-9-finance-apqc-9-0.md) | design definition, written before the metamodel; re-derive | none | contracts/finance-contracts.md | no | no |
| C2.10 | [Assets (APQC 10.0)](views/C2-10-assets-apqc-10-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.11 | [Risk and compliance (APQC 11.0)](views/C2-11-risk-and-compliance-apqc-11-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.12 | [External relationships (APQC 12.0)](views/C2-12-external-relationships-apqc-12-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C2.13 | [Capabilities (APQC 13.0)](views/C2-13-capabilities-apqc-13-0.md) | design definition, written before the metamodel; re-derive | none | contracts/ | no | no |
| C3 | [Relationships, stakeholder profiles and the engagement program](views/C3-relationships-stakeholder-profiles-and-the-engagem.md) | design definition | analysis | models/relationship, models/engagement | no | no |
| C4 | [Meetings and scheduling](views/C4-meetings-and-scheduling.md) | design definition | analysis | models/meetings | no | no |
| C5 | [Channels, activities, conversations, identity and connections](views/C5-channels-activities-conversations-identity-and-con.md) | design definition | analysis | - | no | no |
| C6 | [The stakeholder list](views/C6-the-stakeholder-list.md) | design definition | none | - | no | no |

## D. Binding to the Effect platform

| View | Title | Stage (15288) | Verification | Evidence | Encoded | Implemented |
|---|---|---|---|---|---|---|
| D1 | [The levels in Effect](views/D1-the-levels-in-effect.md) | design definition | analysis | models/wiring, models/scope | no | no |
| D2 | [Element and record-type modules in Effect](views/D2-element-and-record-type-modules-in-effect.md) | design definition | demonstration (spike) | spike-record-modules/RESULTS.md | no | no |
| D3 | [Models and AI](views/D3-models-and-ai.md) | design definition | inspection (Torian verified 03:30Z) | - | no | no |
| D4 | [Durability: cluster and workers](views/D4-durability-cluster-and-workers.md) | design definition | analysis | models/door-entity | no | no |
| D5 | [Other Effect modules](views/D5-other-effect-modules.md) | design definition | inspection (Torian verified 03:30Z) | - | no | no |
| D6 | [Our harness](views/D6-our-harness.md) | design definition; parts implemented since 12-07 | analysis (Session.tla) | - | no | partly |
| D7 | [What ships per harness](views/D7-what-ships-per-harness.md) | design definition | none | - | no | no |
| D8 | [Outside design tools](views/D8-outside-design-tools.md) | design definition | none | - | no | no |
| D9 | [Observability](views/D9-observability.md) | design definition | analysis | none yet | no | no |
| D10 | [The web app](views/D10-the-web-app.md) | design definition | analysis | models/webapp (LiveView.tla, cursor.cfg passes, head.cfg fails) | no | no |

## Outside the design

- [Assessments](outside-the-design/assessments.md): dated measurements, cited as evidence
- [Decisions pending](outside-the-design/decisions-pending.md): to become EE records in the repo
- [Not built and planned checks](outside-the-design/not-built-and-checks.md): for the not-built ledger
- [Plans](outside-the-design/plans.md): next steps and release stages

## Old section to view

| Old section | Now in |
|---|---|
| 1 | [A1](views/A1-the-box-and-its-zones.md), [B1](views/B1-levels-0-to-6.md), [B3](views/B3-theorems-t1-to-t8.md), [B4](views/B4-output-types-and-derivation.md), [B5](views/B5-needs-amendments-and-the-membership-test.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md), [plans](outside-the-design/plans.md) |
| 2 | [C3](views/C3-relationships-stakeholder-profiles-and-the-engagem.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md) |
| 3 | [A3](views/A3-the-outside-boundary-roles-system-of-record-capabi.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md) |
| 4 | [C4](views/C4-meetings-and-scheduling.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md) |
| 5 | [D6](views/D6-our-harness.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md), [plans](outside-the-design/plans.md) |
| 6 | [assessments](outside-the-design/assessments.md) |
| 7 | [C2.1](views/C2-1-strategy-apqc-1-0.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md) |
| 8 | [C2.2](views/C2-2-products-apqc-2-0.md), [C2.9](views/C2-9-finance-apqc-9-0.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md) |
| 9 | [C2.3](views/C2-3-marketing-and-sales-apqc-3-0.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md) |
| 10 | [C1](views/C1-the-venture-and-the-13-functions.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md) |
| 11 | [C1](views/C1-the-venture-and-the-13-functions.md), [C2.10](views/C2-10-assets-apqc-10-0.md), [C2.11](views/C2-11-risk-and-compliance-apqc-11-0.md), [C2.12](views/C2-12-external-relationships-apqc-12-0.md), [C2.13](views/C2-13-capabilities-apqc-13-0.md), [C2.4](views/C2-4-supply-chain-apqc-4-0.md), [C2.5](views/C2-5-service-delivery-apqc-5-0.md), [C2.6](views/C2-6-customer-service-apqc-6-0.md), [C2.7](views/C2-7-human-capital-apqc-7-0.md), [C2.8](views/C2-8-it-apqc-8-0.md), [assessments](outside-the-design/assessments.md) |
| 12 | [B3](views/B3-theorems-t1-to-t8.md), [assessments](outside-the-design/assessments.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md) |
| 13 | [B4](views/B4-output-types-and-derivation.md), [D2](views/D2-element-and-record-type-modules-in-effect.md), [assessments](outside-the-design/assessments.md) |
| 14 | [A4](views/A4-how-people-reach-the-box-channels-and-harnesses.md), [C2.6](views/C2-6-customer-service-apqc-6-0.md), [C5](views/C5-channels-activities-conversations-identity-and-con.md) |
| 15 | [A4](views/A4-how-people-reach-the-box-channels-and-harnesses.md), [D7](views/D7-what-ships-per-harness.md), [assessments](outside-the-design/assessments.md) |
| 16 | [B2](views/B2-the-element-contract-icom.md), [B7](views/B7-ownership-and-master-records.md), [B8](views/B8-inputs-import-fail-request.md), [D2](views/D2-element-and-record-type-modules-in-effect.md), [decisions-pending](outside-the-design/decisions-pending.md), [plans](outside-the-design/plans.md) |
| 17 | [B1](views/B1-levels-0-to-6.md), [B2](views/B2-the-element-contract-icom.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md) |
| 18 | [B9](views/B9-documents-and-snapshots.md), [plans](outside-the-design/plans.md) |
| 19 | [C2.1](views/C2-1-strategy-apqc-1-0.md), [D2](views/D2-element-and-record-type-modules-in-effect.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md) |
| 20 | [B7](views/B7-ownership-and-master-records.md), [decisions-pending](outside-the-design/decisions-pending.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md) |
| 21 | [C6](views/C6-the-stakeholder-list.md), [assessments](outside-the-design/assessments.md) |
| 22 | [B4](views/B4-output-types-and-derivation.md), [B5](views/B5-needs-amendments-and-the-membership-test.md), [B6](views/B6-decisions.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md) |
| 23 | retired |
| 24 | [A2](views/A2-terms.md), [B1](views/B1-levels-0-to-6.md), [B10](views/B10-wiring-hand-off-and-resource-lifetime.md), [D1](views/D1-the-levels-in-effect.md), [not-built-and-checks](outside-the-design/not-built-and-checks.md), [plans](outside-the-design/plans.md) |
| 25 | [D3](views/D3-models-and-ai.md), [D4](views/D4-durability-cluster-and-workers.md), [D5](views/D5-other-effect-modules.md), [decisions-pending](outside-the-design/decisions-pending.md) |

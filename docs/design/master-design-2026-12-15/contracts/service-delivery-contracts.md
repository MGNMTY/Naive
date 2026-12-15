# service-delivery: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 5.1.1 Establish service delivery governance

Workflow: 5-1-1-establish-service-delivery-governance.

| ICOM | Contents |
|---|---|
| Input | service-offer (sibling, produced by 8); engagement (sibling, produced by 9); evidence (unowned, produced by 0); customer (boundary (via venture), produced by 10); telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting service-delivery/intake; raises set-priorities; raises public-commitment |
| Output | service-offer; engagement (plus handoff, decision-record) |
| Mechanism | person:establish-service-delivery-governance-and; code:establish-service-delivery-governance-and; generate:establish-service-delivery-governance-and; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input telos has no producer in any workflow
- input evidence has no owner (T5)

## 5.1.2 Develop service delivery strategies

Workflow: 5-1-2-develop-service-delivery-strategies.

| ICOM | Contents |
|---|---|
| Input | service-offer (sibling, produced by 8); engagement (sibling, produced by 9); telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); validation-pricing (boundary (via venture), produced by 1); product (boundary (via venture), produced by 9); customer (boundary (via venture), produced by 10); connection (boundary (via venture), produced by 36); supplier (boundary (via venture), produced by 15); fixed-asset (boundary (via venture), produced by 15) |
| Control | requires meeting service-delivery/intake; raises set-priorities; raises spend-money; raises strategy-or-constitution |
| Output | service-offer (plus handoff, decision-record) |
| Mechanism | person:establish-service-delivery-governance-and; generate:establish-service-delivery-governance-and; judge; generate |

Findings:

- input telos has no producer in any workflow

## 5.2.1 Manage service delivery resource demand

Workflow: 5-2-1-manage-service-delivery-resource-demand.

| ICOM | Contents |
|---|---|
| Input | opportunity (boundary (via venture), produced by 12); engagement (sibling, produced by 9); service-offer (sibling, produced by 8); customer (boundary (via venture), produced by 10); activity (sibling, produced by 0); validation-team (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting service-delivery/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-service-delivery-resources; person:manage-service-delivery-resources; code:manage-service-delivery-resources; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input activity has no producer in any workflow
- input validation-team has no producer in any workflow
- input team-plan has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: collaborate-with-customers: "record each answer against that client's line in the forecast"

## 5.2.2 Create and manage resource plan

Workflow: 5-2-2-create-and-manage-resource-plan.

| ICOM | Contents |
|---|---|
| Input | engagement (sibling, produced by 9); service-offer (sibling, produced by 8); validation-team (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); supplier (boundary (via venture), produced by 15); budget (boundary (via venture), produced by 10); connection (boundary (via venture), produced by 36) |
| Control | requires meeting service-delivery/intake; raises set-priorities; raises spend-money |
| Output | engagement (plus handoff, decision-record) |
| Mechanism | generate:manage-service-delivery-resources; person:manage-service-delivery-resources; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input team-plan has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: suppliers-and-partners: "record the agreed supplier and amount against that deliverable in the plan"

## 5.2.3 Enable service delivery resources

Workflow: 5-2-3-enable-service-delivery-resources.

| ICOM | Contents |
|---|---|
| Input | service-offer (sibling, produced by 8); engagement (sibling, produced by 9); validation-team (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); process (boundary (via venture), produced by 36) |
| Control | requires meeting service-delivery/intake; raises set-priorities |
| Output | service-offer (plus handoff, decision-record) |
| Mechanism | generate:manage-service-delivery-resources; person:manage-service-delivery-resources; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input team-plan has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: training-plan: "Write, for each live offer, who must be able to run"

## 5.3.1 Perform service delivery system planning

Workflow: 5-3-1-perform-service-delivery-system-planning.

| ICOM | Contents |
|---|---|
| Input | service-offer (sibling, produced by 8); engagement (sibling, produced by 9); connection (boundary (via venture), produced by 36); fixed-asset (boundary (via venture), produced by 15); lease (boundary (via venture), produced by 4); supplier (boundary (via venture), produced by 15); budget (boundary (via venture), produced by 10) |
| Control | requires meeting service-delivery/intake; raises spend-money; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-and-operate-service-delivery-system; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 5.3.2 Perform service delivery system startup

Workflow: 5-3-2-perform-service-delivery-system-startup.

| ICOM | Contents |
|---|---|
| Input | engagement (sibling, produced by 9); service-offer (sibling, produced by 8); connection (boundary (via venture), produced by 36); customer (boundary (via venture), produced by 10) |
| Control | requires meeting service-delivery/intake; raises set-priorities |
| Output | service-offer; engagement (plus handoff, decision-record) |
| Mechanism | generate:manage-and-operate-service-delivery-system; person:manage-and-operate-service-delivery-system; judge; generate |

## 5.3.3 Operate service delivery system

Workflow: 5-3-3-operate-service-delivery-system.

| ICOM | Contents |
|---|---|
| Input | engagement (sibling, produced by 9); service-offer (sibling, produced by 8); evidence (unowned, produced by 0); support-case (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10) |
| Control | requires meeting service-delivery/intake; raises public-commitment; raises set-priorities |
| Output | engagement (plus handoff, decision-record) |
| Mechanism | generate:manage-and-operate-service-delivery-system; person:manage-and-operate-service-delivery-system; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 5.3.4 Assure service delivery system service

Workflow: 5-3-4-assure-service-delivery-system-service.

| ICOM | Contents |
|---|---|
| Input | engagement (sibling, produced by 9); service-offer (sibling, produced by 8); evidence (unowned, produced by 0); support-case (boundary (via venture), produced by 15); obligation (boundary (via venture), produced by 10); customer (boundary (via venture), produced by 10) |
| Control | requires meeting service-delivery/intake; raises public-commitment; raises legal-or-terms; raises set-priorities |
| Output | service-offer (plus handoff, decision-record) |
| Mechanism | code:manage-and-operate-service-delivery-system; generate:manage-and-operate-service-delivery-system; person:manage-and-operate-service-delivery-system; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 5.4.1 Initiate service delivery

Workflow: 5-4-1-initiate-service-delivery.

| ICOM | Contents |
|---|---|
| Input | engagement (sibling, produced by 9); service-offer (sibling, produced by 8); customer (boundary (via venture), produced by 10); opportunity (boundary (via venture), produced by 12); obligation (boundary (via venture), produced by 10); validation-team (unowned, produced by 0) |
| Control | requires meeting service-delivery/intake; raises legal-or-terms; raises public-commitment; raises set-priorities |
| Output | engagement (plus handoff, decision-record) |
| Mechanism | person:deliver-service-to-customer; generate:deliver-service-to-customer; judge:deliver-service-to-customer; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 5.4.2 Execute service delivery

Workflow: 5-4-2-execute-service-delivery.

| ICOM | Contents |
|---|---|
| Input | engagement (sibling, produced by 9); service-offer (sibling, produced by 8); evidence (unowned, produced by 0); customer (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9); connection (boundary (via venture), produced by 36) |
| Control | requires meeting service-delivery/intake; raises set-priorities; raises legal-or-terms; raises spend-money; raises public-commitment |
| Output | engagement (plus handoff, decision-record) |
| Mechanism | generate:deliver-service-to-customer; person:deliver-service-to-customer; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: analyze-environment-and-needs: "record them, write what the deliverable has to fit"

## 5.4.3 Complete service delivery

Workflow: 5-4-3-complete-service-delivery.

| ICOM | Contents |
|---|---|
| Input | engagement (sibling, produced by 9); service-offer (sibling, produced by 8); evidence (unowned, produced by 0); customer (boundary (via venture), produced by 10); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); supplier (boundary (via venture), produced by 15) |
| Control | requires meeting service-delivery/intake; raises domain-fact; raises public-commitment; raises strategy-or-constitution; raises set-priorities |
| Output | engagement; service-offer (plus handoff, decision-record) |
| Mechanism | generate:deliver-service-to-customer; code:deliver-service-to-customer; judge:deliver-service-to-customer; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: finalize-financials: "write-off and any expense to pass on, and hand it to the finance"

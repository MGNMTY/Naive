# supply-chain: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 4.1.1 Develop production and materials strategies

Workflow: 4-1-1-develop-production-and-materials-strategies.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); constraints (boundary (via venture), produced by 2); product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); budget (boundary (via venture), produced by 10) |
| Control | requires meeting supply-chain/intake; raises set-priorities; raises spend-money; raises domain-fact |
| Output | supplier (plus decision-record) |
| Mechanism | person:plan-for-and-align-supply-chain-resources; generate:plan-for-and-align-supply-chain-resources; judge; generate |

Findings:

- input telos has no producer in any workflow

## 4.1.2 Manage demand for products

Workflow: 4-1-2-manage-demand-for-products.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); deal (boundary (via venture), produced by 0); opportunity (boundary (via venture), produced by 12); customer (boundary (via venture), produced by 10); icp (boundary (via venture), produced by 2); purchase-order (sibling, produced by 7); supplier (sibling, produced by 15) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:plan-for-and-align-supply-chain-resources; person:plan-for-and-align-supply-chain-resources; code:plan-for-and-align-supply-chain-resources; judge:plan-for-and-align-supply-chain-resources; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow

## 4.1.3 Create materials plan

Workflow: 4-1-3-create-materials-plan.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting supply-chain/intake; raises public-commitment; raises domain-fact; raises set-priorities; raises spend-money |
| Output | supplier (plus decision-record) |
| Mechanism | generate:plan-for-and-align-supply-chain-resources; judge:plan-for-and-align-supply-chain-resources; judge; generate |

Findings:

- step says it writes but declares no write: define-production-balance-and-control: "Set the rule that keeps parts and builds in step"
- step says it writes but declares no write: feed-decisions-write: "saves, and hand the order of that work to the product"

## 4.1.4 Create and manage master production schedule

Workflow: 4-1-4-create-and-manage-master-production-schedule.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); deal (boundary (via venture), produced by 0) |
| Control | requires meeting supply-chain/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:plan-for-and-align-supply-chain-resources; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow

## 4.1.5 Plan distribution requirements

Workflow: 4-1-5-plan-distribution-requirements.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting supply-chain/intake; raises legal-or-terms; raises set-priorities; raises spend-money |
| Output | supplier (plus decision-record) |
| Mechanism | generate:plan-for-and-align-supply-chain-resources; code:plan-for-and-align-supply-chain-resources; person:plan-for-and-align-supply-chain-resources; judge; judge:plan-for-and-align-supply-chain-resources; generate |

Findings:

- input deal has no producer in any workflow

## 4.1.6 Establish distribution planning constraints

Workflow: 4-1-6-establish-distribution-planning-constraints.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); budget (boundary (via venture), produced by 10); lease (boundary (via venture), produced by 4) |
| Control | requires meeting supply-chain/intake; raises set-priorities; raises spend-money |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:plan-for-and-align-supply-chain-resources; person:plan-for-and-align-supply-chain-resources; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 4.1.7 Review distribution planning policies

Workflow: 4-1-7-review-distribution-planning-policies.

| ICOM | Contents |
|---|---|
| Input | supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); product (boundary (via venture), produced by 9); customer (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting supply-chain/intake; raises legal-or-terms; raises set-priorities |
| Output | supplier (plus decision-record) |
| Mechanism | generate:plan-for-and-align-supply-chain-resources; person:plan-for-and-align-supply-chain-resources; judge; generate |

## 4.1.8 Develop quality standards and procedures

Workflow: 4-1-8-develop-quality-standards-and-procedures.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); supplier (sibling, produced by 15); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting supply-chain/intake; raises public-commitment; raises legal-or-terms; raises domain-fact |
| Output | supplier (plus decision-record) |
| Mechanism | person:plan-for-and-align-supply-chain-resources; generate:plan-for-and-align-supply-chain-resources; judge; generate |

Findings:

- step says it writes but declares no write: develop-standard-testing-procedures: "Write the test procedure for each standard, the sample to take"

## 4.2.1 Provide sourcing governance

Workflow: 4-2-1-provide-sourcing-governance.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); decision-rights (unowned, produced by 0) |
| Control | requires meeting supply-chain/intake; raises set-priorities |
| Output | supplier (plus decision-record) |
| Mechanism | generate:procure-materials-and-services; person:procure-materials-and-services; judge:procure-materials-and-services; judge; generate |

Findings:

- input decision-rights has no producer in any workflow
- input decision-rights has no owner (T5)

## 4.2.2 Develop category plan

Workflow: 4-2-2-develop-category-plan.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); spend-register (boundary (via venture), produced by 13); validation-pricing (boundary (via venture), produced by 1); market-anatomy (boundary (via venture), produced by 0) |
| Control | requires meeting supply-chain/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:procure-materials-and-services; generate:procure-materials-and-services; person:procure-materials-and-services; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow

## 4.2.3 Select suppliers and develop/maintain contracts

Workflow: 4-2-3-select-suppliers-and-develop-maintain-contracts.

| ICOM | Contents |
|---|---|
| Input | supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); product (boundary (via venture), produced by 9); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10) |
| Control | requires meeting supply-chain/intake; raises legal-or-terms; raises set-priorities |
| Output | supplier (plus decision-record) |
| Mechanism | person:procure-materials-and-services; code:procure-materials-and-services; judge; person |

## 4.2.4 Order materials and services

Workflow: 4-2-4-order-materials-and-services.

| ICOM | Contents |
|---|---|
| Input | supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); product (boundary (via venture), produced by 9); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); money-account (boundary (via venture), produced by 13) |
| Control | requires meeting supply-chain/intake; raises spend-money; raises public-commitment; raises domain-fact; raises set-priorities |
| Output | supplier; purchase-order (plus decision-record) |
| Mechanism | code:procure-materials-and-services; person:procure-materials-and-services; generate:procure-materials-and-services; judge; judge:procure-materials-and-services; generate |

## 4.2.5 Manage suppliers

Workflow: 4-2-5-manage-suppliers.

| ICOM | Contents |
|---|---|
| Input | supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); support-case (boundary (via venture), produced by 15); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises legal-or-terms; raises set-priorities |
| Output | supplier (plus decision-record) |
| Mechanism | generate:procure-materials-and-services; judge; code:procure-materials-and-services; person |

## 4.3.1 Schedule production

Workflow: 4-3-1-schedule-production.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); deal (boundary (via venture), produced by 0); fixed-asset (boundary (via venture), produced by 15) |
| Control | requires meeting supply-chain/intake; raises spend-money; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:produce-assemble-test-product; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow

## 4.3.2 Produce/Assemble product

Workflow: 4-3-2-produce-assemble-product.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); purchase-order (sibling, produced by 7); supplier (sibling, produced by 15); fixed-asset (boundary (via venture), produced by 15) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:produce-assemble-test-product; generate:produce-assemble-test-product; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- step says it writes but declares no write: report-maintenance-issues: "Write up each fault in equipment"

## 4.3.3 Perform quality testing

Workflow: 4-3-3-perform-quality-testing.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises legal-or-terms |
| Output | purchase-order (plus decision-record) |
| Mechanism | code:produce-assemble-test-product; judge:produce-assemble-test-product; generate:produce-assemble-test-product; judge; person |

Findings:

- step says it writes but declares no write: calibrate-test-equipment: "record the date, the reference and the result, and refuse to report"

## 4.3.4 Maintain production records and manage lot traceability

Workflow: 4-3-4-maintain-production-records-and-manage-lot.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); purchase-order (sibling, produced by 7); supplier (sibling, produced by 15); support-case (boundary (via venture), produced by 15); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises set-priorities |
| Output | purchase-order (plus decision-record) |
| Mechanism | generate:produce-assemble-test-product; judge; generate |

## 4.4.1 Provide logistics governance

Workflow: 4-4-1-provide-logistics-governance.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); icp (boundary (via venture), produced by 2); product (boundary (via venture), produced by 9); supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); spend-register (boundary (via venture), produced by 13); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting supply-chain/intake; raises public-commitment; raises set-priorities |
| Output | supplier (plus decision-record) |
| Mechanism | generate:manage-logistics-and-warehousing; judge; generate |

## 4.4.2 Plan and manage inbound material flow

Workflow: 4-4-2-plan-and-manage-inbound-material-flow.

| ICOM | Contents |
|---|---|
| Input | purchase-order (sibling, produced by 7); supplier (sibling, produced by 15); product (boundary (via venture), produced by 9); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises set-priorities; raises spend-money |
| Output | purchase-order; supplier (plus decision-record) |
| Mechanism | generate:manage-logistics-and-warehousing; code:manage-logistics-and-warehousing; judge; generate |

## 4.4.3 Operate warehousing

Workflow: 4-4-3-operate-warehousing.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); purchase-order (sibling, produced by 7); supplier (sibling, produced by 15); deal (boundary (via venture), produced by 0); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises set-priorities; raises spend-money |
| Output | purchase-order; supplier (plus decision-record) |
| Mechanism | generate:manage-logistics-and-warehousing; judge:manage-logistics-and-warehousing; code:manage-logistics-and-warehousing; judge; generate |

Findings:

- input deal has no producer in any workflow

## 4.4.4 Operate outbound transportation

Workflow: 4-4-4-operate-outbound-transportation.

| ICOM | Contents |
|---|---|
| Input | supplier (sibling, produced by 15); purchase-order (sibling, produced by 7); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); spend-register (boundary (via venture), produced by 13); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting supply-chain/intake; raises domain-fact; raises spend-money; raises set-priorities |
| Output | supplier (plus decision-record) |
| Mechanism | generate:manage-logistics-and-warehousing; code:manage-logistics-and-warehousing; judge:manage-logistics-and-warehousing; judge; generate |

Findings:

- input deal has no producer in any workflow

## 4.4.5 Deliver last mile delivery services

Workflow: 4-4-5-deliver-last-mile-delivery-services.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); support-case (boundary (via venture), produced by 15); validation-team (unowned, produced by 0) |
| Control | requires meeting supply-chain/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:manage-logistics-and-warehousing; judge:manage-logistics-and-warehousing; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

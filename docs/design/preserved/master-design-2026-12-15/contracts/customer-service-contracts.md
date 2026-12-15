# customer-service: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 6.1.1 Define customer service requirements across the enterprise

Workflow: 6-1-1-define-customer-service-requirements-across-the.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); bug (boundary (via venture), produced by 3); icp (boundary (via venture), produced by 2); telos (boundary (via venture), produced by 0); service-offer (boundary (via venture), produced by 8); marketing-message (boundary (via venture), produced by 6); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities |
| Output | support-policy (plus decision-record) |
| Mechanism | generate:develop-customer-service-strategy; judge; code:develop-customer-service-strategy; person:develop-customer-service-strategy; generate |

Findings:

- input telos has no producer in any workflow

## 6.1.2 Define customer service experience

Workflow: 6-1-2-define-customer-service-experience.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); marketing-brand (boundary (via venture), produced by 2); icp (boundary (via venture), produced by 2) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities |
| Output | support-policy (plus decision-record) |
| Mechanism | generate:develop-customer-service-strategy; judge; generate |

## 6.1.3 Define and manage customer service channel strategy

Workflow: 6-1-3-define-and-manage-customer-service-channel.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); connection (boundary (via venture), produced by 36); marketing-sitemap (boundary (via venture), produced by 0); marketing-message (boundary (via venture), produced by 6) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities |
| Output | support-policy (plus decision-record) |
| Mechanism | generate:develop-customer-service-strategy; code:develop-customer-service-strategy; person:develop-customer-service-strategy; judge; generate |

Findings:

- input marketing-sitemap has no producer in any workflow

## 6.1.4 Define customer service policies and procedures

Workflow: 6-1-4-define-customer-service-policies-and-procedures.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); spend-register (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); customer (boundary (via venture), produced by 10) |
| Control | requires meeting customer-service/intake; raises legal-or-terms; raises set-priorities |
| Output | support-policy (plus decision-record) |
| Mechanism | generate:develop-customer-service-strategy; person:develop-customer-service-strategy; judge; generate |

## 6.1.5 Establish target service level for each customer segment

Workflow: 6-1-5-establish-target-service-level-for-each-customer.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); icp (boundary (via venture), produced by 2); deal (boundary (via venture), produced by 0); money-account (boundary (via venture), produced by 13) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities |
| Output | support-policy (plus decision-record) |
| Mechanism | generate:develop-customer-service-strategy; judge; generate |

Findings:

- input deal has no producer in any workflow
- step says it writes but declares no write: feed-decisions-write: "Record the proposed targets next to what"

## 6.1.6 Identify and define customer service strategy integrations

Workflow: 6-1-6-identify-and-define-customer-service-strategy.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); connection (boundary (via venture), produced by 36); bug (boundary (via venture), produced by 3); validation-team (unowned, produced by 0) |
| Control | requires meeting customer-service/intake; raises defer-or-route; raises set-priorities |
| Output | support-policy (plus handoff, decision-record) |
| Mechanism | generate:develop-customer-service-strategy; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 6.2.1 Plan and manage customer service work force

Workflow: 6-2-1-plan-and-manage-customer-service-work-force.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); validation-team (unowned, produced by 0); time-box (unowned, produced by 0); product (boundary (via venture), produced by 9) |
| Control | requires meeting customer-service/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:plan-and-manage-customer-service-contacts; generate:plan-and-manage-customer-service-contacts; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input validation-team has no producer in any workflow
- input time-box has no producer in any workflow
- input validation-team has no owner (T5)
- input time-box has no owner (T5)

## 6.2.2 Manage customer service problems, requests, and inquiries

Workflow: 6-2-2-manage-customer-service-problems-requests-and.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); connection (boundary (via venture), produced by 36); marketing-content (boundary (via venture), produced by 0) |
| Control | requires meeting customer-service/intake; raises domain-fact; raises public-commitment; raises defer-or-route; raises set-priorities |
| Output | support-case (plus handoff, decision-record) |
| Mechanism | generate:plan-and-manage-customer-service-contacts; judge:plan-and-manage-customer-service-contacts; judge; generate |

Findings:

- input marketing-content has no producer in any workflow

## 6.2.3 Manage customer complaints

Workflow: 6-2-3-manage-customer-complaints.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); bug (boundary (via venture), produced by 3); risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises legal-or-terms; raises defer-or-route; raises spend-money; raises set-priorities |
| Output | support-case (plus handoff, decision-record) |
| Mechanism | generate:plan-and-manage-customer-service-contacts; person:plan-and-manage-customer-service-contacts; code:plan-and-manage-customer-service-contacts; judge; generate |

Findings:

- step says it writes but declares no write: resolve-complaints: "records say happened, with dates, and put the redress options in front"

## 6.2.4 Process returns

Workflow: 6-2-4-process-returns.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); money-account (boundary (via venture), produced by 13); spend-register (boundary (via venture), produced by 13); product (boundary (via venture), produced by 9) |
| Control | requires meeting customer-service/intake; raises spend-money; raises legal-or-terms; raises set-priorities |
| Output | support-case (plus decision-record) |
| Mechanism | person:plan-and-manage-customer-service-contacts; generate:plan-and-manage-customer-service-contacts; judge; generate |

Findings:

- input deal has no producer in any workflow

## 6.2.5 Report incidents and risks to regulatory bodies

Workflow: 6-2-5-report-incidents-and-risks-to-regulatory-bodies.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); support-case (sibling, produced by 15); support-policy (sibling, produced by 8); customer (boundary (via venture), produced by 10); bug (boundary (via venture), produced by 3) |
| Control | requires meeting customer-service/intake; raises legal-or-terms; raises domain-fact |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:plan-and-manage-customer-service-contacts; person:plan-and-manage-customer-service-contacts; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 6.3.1 Register products

Workflow: 6-3-1-register-products.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); money-account (boundary (via venture), produced by 13); support-case (sibling, produced by 15); support-policy (sibling, produced by 8) |
| Control | requires meeting customer-service/intake; raises domain-fact; raises set-priorities |
| Output | support-case (plus decision-record) |
| Mechanism | generate:service-products-after-sales; person:service-products-after-sales; judge; generate |

Findings:

- input deal has no producer in any workflow

## 6.3.2 Process warranty claims

Workflow: 6-3-2-process-warranty-claims.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); obligation (boundary (via venture), produced by 10); supplier (boundary (via venture), produced by 15); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting customer-service/intake; raises domain-fact; raises spend-money; raises legal-or-terms; raises public-commitment; raises set-priorities |
| Output | support-case (plus decision-record) |
| Mechanism | generate:service-products-after-sales; code:service-products-after-sales; judge; person:service-products-after-sales; judge:service-products-after-sales; generate |

Findings:

- input deal has no producer in any workflow

## 6.3.3 Manage supplier recovery

Workflow: 6-3-3-manage-supplier-recovery.

| ICOM | Contents |
|---|---|
| Input | support-case (sibling, produced by 15); supplier (boundary (via venture), produced by 15); purchase-order (boundary (via venture), produced by 7); bug (boundary (via venture), produced by 3); spend-register (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting customer-service/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | judge:service-products-after-sales; person:service-products-after-sales; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 6.3.4 Service products

Workflow: 6-3-4-service-products.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9); service-offer (boundary (via venture), produced by 8); engagement (boundary (via venture), produced by 9); validation-team (unowned, produced by 0) |
| Control | requires meeting customer-service/intake; raises set-priorities; raises public-commitment |
| Output | support-case (plus decision-record) |
| Mechanism | person:service-products-after-sales; generate:service-products-after-sales; code:service-products-after-sales; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 6.4.1 Initiate recall

Workflow: 6-4-1-initiate-recall.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); support-case (sibling, produced by 15); support-policy (sibling, produced by 8); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13) |
| Control | requires meeting customer-service/intake; raises legal-or-terms; raises public-commitment; raises defer-or-route |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:manage-product-recalls-and-regulatory-audits; person:manage-product-recalls-and-regulatory-audits; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow

## 6.4.2 Assess the likelihood and consequences of occurrence of any hazards

Workflow: 6-4-2-assess-the-likelihood-and-consequences-of.

| ICOM | Contents |
|---|---|
| Input | support-case (sibling, produced by 15); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); risk (boundary (via venture), produced by 13); customer (boundary (via venture), produced by 10) |
| Control | requires meeting customer-service/intake; raises defer-or-route; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-product-recalls-and-regulatory-audits; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 6.4.3 Manage recall related communications

Workflow: 6-4-3-manage-recall-related-communications.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); marketing-message (boundary (via venture), produced by 6); marketing-content (boundary (via venture), produced by 0); publication-policy (unowned, produced by 0) |
| Control | requires meeting customer-service/intake; raises public-commitment |
| Output | support-case (plus decision-record) |
| Mechanism | generate:manage-product-recalls-and-regulatory-audits; judge; generate |

Findings:

- input marketing-content has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)

## 6.4.4 Submit regulatory reports

Workflow: 6-4-4-submit-regulatory-reports.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3) |
| Control | requires meeting customer-service/intake; raises legal-or-terms; raises domain-fact |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:manage-product-recalls-and-regulatory-audits; person:manage-product-recalls-and-regulatory-audits; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- step says it writes but declares no write: name-the-duty: "records and say which report this incident or recall owes, to which"

## 6.4.5 Monitor and audit recall effectiveness

Workflow: 6-4-5-monitor-and-audit-recall-effectiveness.

| ICOM | Contents |
|---|---|
| Input | customer (boundary (via venture), produced by 10); support-case (sibling, produced by 15); support-policy (sibling, produced by 8); product (boundary (via venture), produced by 9) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | code:manage-product-recalls-and-regulatory-audits; generate:manage-product-recalls-and-regulatory-audits; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 6.4.6 Manage recall termination

Workflow: 6-4-6-manage-recall-termination.

| ICOM | Contents |
|---|---|
| Input | support-case (sibling, produced by 15); support-policy (sibling, produced by 8); customer (boundary (via venture), produced by 10); obligation (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3) |
| Control | requires meeting customer-service/intake; raises legal-or-terms; raises domain-fact; raises set-priorities |
| Output | support-case; support-policy (plus decision-record) |
| Mechanism | person:manage-product-recalls-and-regulatory-audits; generate:manage-product-recalls-and-regulatory-audits; judge; generate |

Findings:

- step says it writes but declares no write: feed-decisions-write: "Record the end of the recall with the founder's answer to the exit"

## 6.5.1 Measure customer satisfaction with customer problems, requests, and inquiries handling

Workflow: 6-5-1-measure-customer-satisfaction-with-customer.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); validation-feedback (boundary (via venture), produced by 1); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities; raises defer-or-route |
| Output | support-case (plus handoff, decision-record) |
| Mechanism | generate:evaluate-customer-service-operations-and-customer; code:evaluate-customer-service-operations-and-customer; judge; generate |

## 6.5.2 Measure customer satisfaction with customer- complaint handling and resolution

Workflow: 6-5-2-measure-customer-satisfaction-with-customer.

| ICOM | Contents |
|---|---|
| Input | support-policy (sibling, produced by 8); support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); validation-feedback (boundary (via venture), produced by 1); spend-register (boundary (via venture), produced by 13); bug (boundary (via venture), produced by 3) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities; raises domain-fact |
| Output | support-case (plus decision-record) |
| Mechanism | generate:evaluate-customer-service-operations-and-customer; code:evaluate-customer-service-operations-and-customer; judge; generate |

## 6.5.3 Measure customer satisfaction with products and services

Workflow: 6-5-3-measure-customer-satisfaction-with-products-and.

| ICOM | Contents |
|---|---|
| Input | support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); validation-feedback (boundary (via venture), produced by 1); validation-interview (boundary (via venture), produced by 1); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); marketing-content (boundary (via venture), produced by 0); deal (boundary (via venture), produced by 0) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities; raises defer-or-route |
| Output | support-case (plus decision-record, handoff) |
| Mechanism | generate:evaluate-customer-service-operations-and-customer; judge; generate |

Findings:

- input marketing-content has no producer in any workflow
- input deal has no producer in any workflow
- step says it writes but declares no write: gather-post-sale-feedback: "records and public reviews, and draft one question for the founder to send"

## 6.5.4 Evaluate and manage warranty performance

Workflow: 6-5-4-evaluate-and-manage-warranty-performance.

| ICOM | Contents |
|---|---|
| Input | support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); spend-register (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); supplier (boundary (via venture), produced by 15) |
| Control | requires meeting customer-service/intake; raises public-commitment; raises set-priorities; raises legal-or-terms |
| Output | support-case (plus decision-record) |
| Mechanism | generate:evaluate-customer-service-operations-and-customer; code:evaluate-customer-service-operations-and-customer; person:evaluate-customer-service-operations-and-customer; judge; generate |

Findings:

- step says it writes but declares no write: investigate-doubtful-claims: "records that disagree, and hand them to the founder"

## 6.5.5 Evaluate recall performance

Workflow: 6-5-5-evaluate-recall-performance.

| ICOM | Contents |
|---|---|
| Input | support-case (sibling, produced by 15); customer (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9); obligation (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting customer-service/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:evaluate-customer-service-operations-and-customer; generate:evaluate-customer-service-operations-and-customer; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

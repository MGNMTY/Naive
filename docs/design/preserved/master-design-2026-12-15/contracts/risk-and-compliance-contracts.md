# risk-and-compliance: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 11.1.1 Establish the enterprise risk framework and policies

Workflow: 11-1-1-establish-the-enterprise-risk-framework-and.

| ICOM | Contents |
|---|---|
| Input | risk (sibling, produced by 13); obligation (sibling, produced by 10); decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); money-summary (boundary (via venture), produced by 10); budget (boundary (via venture), produced by 10); connection (boundary (via venture), produced by 36); telos (boundary (via venture), produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises set-priorities; raises public-commitment |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | person:manage-enterprise-risk; generate:manage-enterprise-risk; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input telos has no producer in any workflow
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- step says it writes but declares no write: risk-policies: "Write the venture's risk rules on the handoff in under"
- step says it writes but declares no write: risk-tools: "record what the venture already uses to hold"
- step says it writes but declares no write: report-enterprise-risk: "record, and leave sending it to the founder"

## 11.1.2 Oversee and coordinate enterprise risk management activities

Workflow: 11-1-2-oversee-and-coordinate-enterprise-risk-management.

| ICOM | Contents |
|---|---|
| Input | risk (sibling, produced by 13); obligation (sibling, produced by 10); constraints (boundary (via venture), produced by 2); goal (boundary (via venture), produced by 9); ownership (boundary (via venture), produced by 1); lease (boundary (via venture), produced by 4); connection (boundary (via venture), produced by 36); spend-register (boundary (via venture), produced by 13); money-summary (boundary (via venture), produced by 10); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises set-priorities |
| Output | risk (plus handoff, decision-record) |
| Mechanism | generate:manage-enterprise-risk; judge:manage-enterprise-risk; code:manage-enterprise-risk; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: coordinate-function-risk: "records and the treatment evidence it has, and fold the answers into the one"

## 11.1.3 Manage business unit and function risk

Workflow: 11-1-3-manage-business-unit-and-function-risk.

| ICOM | Contents |
|---|---|
| Input | risk (sibling, produced by 13); obligation (sibling, produced by 10); department (unowned, produced by 0); process (boundary (via venture), produced by 36); spend-register (boundary (via venture), produced by 13); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises spend-money; raises domain-fact; raises set-priorities |
| Output | risk; obligation (plus handoff, decision-record) |
| Mechanism | generate:manage-enterprise-risk; code:manage-enterprise-risk; judge; generate |

Findings:

- input department has no producer in any workflow
- input evidence has no producer in any workflow
- input department has no owner (T5)
- input evidence has no owner (T5)

## 11.2.1 Establish compliance framework and policies

Workflow: 11-2-1-establish-compliance-framework-and-policies.

| ICOM | Contents |
|---|---|
| Input | obligation (sibling, produced by 10); risk (sibling, produced by 13); ownership (boundary (via venture), produced by 1); decision-rights (unowned, produced by 0); lease (boundary (via venture), produced by 4); connection (boundary (via venture), produced by 36); validation-team (unowned, produced by 0); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises set-priorities |
| Output | obligation (plus handoff, decision-record) |
| Mechanism | generate:manage-compliance; judge; generate |

Findings:

- input decision-rights has no producer in any workflow
- input validation-team has no producer in any workflow
- input evidence has no producer in any workflow
- input decision-rights has no owner (T5)
- input validation-team has no owner (T5)
- input evidence has no owner (T5)

## 11.2.2 Manage regulatory compliance

Workflow: 11-2-2-manage-regulatory-compliance.

| ICOM | Contents |
|---|---|
| Input | obligation (sibling, produced by 10); risk (sibling, produced by 13); ownership (boundary (via venture), produced by 1); publication-policy (unowned, produced by 0); connection (boundary (via venture), produced by 36); validation-team (unowned, produced by 0); customer (boundary (via venture), produced by 10); knowledge-sources (unowned, produced by 0); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises domain-fact; raises legal-or-terms; raises spend-money; raises public-commitment; raises set-priorities |
| Output | obligation (plus handoff, decision-record) |
| Mechanism | generate:manage-compliance; person:manage-compliance; code:manage-compliance; judge; generate |

Findings:

- input publication-policy has no producer in any workflow
- input validation-team has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input evidence has no producer in any workflow
- input publication-policy has no owner (T5)
- input validation-team has no owner (T5)
- input knowledge-sources has no owner (T5)
- input evidence has no owner (T5)
- step says it writes but declares no write: compliance-reports: "record it came from, and hand it to the founder to file"
- step says it writes but declares no write: regulator-relationships: "record that answers it and a draft answer in the founder"

## 11.3.1 Create remediation plans

Workflow: 11-3-1-create-remediation-plans.

| ICOM | Contents |
|---|---|
| Input | risk (sibling, produced by 13); obligation (sibling, produced by 10); support-case (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10); connection (boundary (via venture), produced by 36); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises legal-or-terms; raises set-priorities |
| Output | risk; obligation (plus decision-record, handoff) |
| Mechanism | generate:manage-remediation-efforts; judge; person:manage-remediation-efforts; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: draft-the-plan: "Write the plan on the handoff in two"

## 11.3.2 Contact and confer with experts

Workflow: 11-3-2-contact-and-confer-with-experts.

| ICOM | Contents |
|---|---|
| Input | risk (sibling, produced by 13); obligation (sibling, produced by 10); budget (boundary (via venture), produced by 10); knowledge-sources (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises spend-money; raises set-priorities |
| Output | risk (plus handoff, decision-record) |
| Mechanism | generate:manage-remediation-efforts; person:manage-remediation-efforts; judge; generate |

Findings:

- input knowledge-sources has no producer in any workflow
- input knowledge-sources has no owner (T5)
- step says it writes but declares no write: frame-the-question: "Write the question for the expert: the facts in order"

## 11.3.3 Identify/dedicate resources

Workflow: 11-3-3-identify-dedicate-resources.

| ICOM | Contents |
|---|---|
| Input | risk (sibling, produced by 13); obligation (sibling, produced by 10); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); money-summary (boundary (via venture), produced by 10); validation-team (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises spend-money; raises set-priorities |
| Output | obligation (plus handoff, decision-record) |
| Mechanism | generate:manage-remediation-efforts; person:manage-remediation-efforts; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 11.3.4 Investigate legal aspects

Workflow: 11-3-4-investigate-legal-aspects.

| ICOM | Contents |
|---|---|
| Input | obligation (sibling, produced by 10); risk (sibling, produced by 13); ownership (boundary (via venture), produced by 1); internal-terms (unowned, produced by 0); lease (boundary (via venture), produced by 4); connection (boundary (via venture), produced by 36); customer (boundary (via venture), produced by 10); support-policy (boundary (via venture), produced by 8) |
| Control | requires meeting risk-and-compliance/intake; raises irreversible-data-change; raises legal-or-terms; raises spend-money; raises set-priorities |
| Output | risk (plus handoff, decision-record) |
| Mechanism | code:manage-remediation-efforts; generate:manage-remediation-efforts; person:manage-remediation-efforts; judge; generate |

Findings:

- input internal-terms has no producer in any workflow
- input internal-terms has no owner (T5)
- step says it writes but declares no write: name-what-needs-a-lawyer: "write each as the question to put to counsel"

## 11.3.5 Investigate damage cause

Workflow: 11-3-5-investigate-damage-cause.

| ICOM | Contents |
|---|---|
| Input | provenance (unowned, produced by 0); postmortem (boundary (via venture), produced by 5); risk (sibling, produced by 13); obligation (sibling, produced by 10); connection (boundary (via venture), produced by 36); support-case (boundary (via venture), produced by 15); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises set-priorities |
| Output | risk (plus handoff, decision-record) |
| Mechanism | generate:manage-remediation-efforts; judge; generate |

Findings:

- input provenance has no producer in any workflow
- input evidence has no producer in any workflow
- input provenance has no owner (T5)
- input evidence has no owner (T5)

## 11.3.6 Amend or create policy

Workflow: 11-3-6-amend-or-create-policy.

| ICOM | Contents |
|---|---|
| Input | obligation (sibling, produced by 10); risk (sibling, produced by 13); decision-rights (unowned, produced by 0); internal-terms (unowned, produced by 0); process (boundary (via venture), produced by 36) |
| Control | requires meeting risk-and-compliance/intake; raises legal-or-terms; raises set-priorities |
| Output | obligation; risk (plus decision-record, handoff) |
| Mechanism | generate:manage-remediation-efforts; judge; person:manage-remediation-efforts; generate |

Findings:

- input decision-rights has no producer in any workflow
- input internal-terms has no producer in any workflow
- input decision-rights has no owner (T5)
- input internal-terms has no owner (T5)

## 11.4.1 Develop the business resilience strategy

Workflow: 11-4-1-develop-the-business-resilience-strategy.

| ICOM | Contents |
|---|---|
| Input | connection (boundary (via venture), produced by 36); product (boundary (via venture), produced by 9); support-policy (boundary (via venture), produced by 8); customer (boundary (via venture), produced by 10); ownership (boundary (via venture), produced by 1); risk (sibling, produced by 13); money-summary (boundary (via venture), produced by 10) |
| Control | requires meeting risk-and-compliance/intake; raises set-priorities |
| Output | risk (plus handoff, decision-record) |
| Mechanism | generate:manage-business-resiliency; person:manage-business-resiliency; judge; generate |

Findings:

- step says it writes but declares no write: feed-decisions-write: "set and the dependencies with no answer to the decision"

## 11.4.2 Perform continuous business operations planning

Workflow: 11-4-2-perform-continuous-business-operations-planning.

| ICOM | Contents |
|---|---|
| Input | connection (boundary (via venture), produced by 36); ownership (boundary (via venture), produced by 1); validation-team (unowned, produced by 0); risk (sibling, produced by 13); obligation (sibling, produced by 10); customer (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9) |
| Control | requires meeting risk-and-compliance/intake; raises public-commitment; raises set-priorities |
| Output | obligation (plus handoff, decision-record) |
| Mechanism | generate:manage-business-resiliency; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: write-the-runbook: "Write the steps to keep going without each marked dependency, in the order"

## 11.4.3 Test continuous business operations

Workflow: 11-4-3-test-continuous-business-operations.

| ICOM | Contents |
|---|---|
| Input | connection (boundary (via venture), produced by 36); risk (sibling, produced by 13); obligation (sibling, produced by 10); evidence (unowned, produced by 0); customer (boundary (via venture), produced by 10) |
| Control | requires meeting risk-and-compliance/intake; raises irreversible-data-change; raises set-priorities |
| Output | risk (plus handoff, decision-record) |
| Mechanism | generate:manage-business-resiliency; person:manage-business-resiliency; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 11.4.4 Maintain continuous business operations

Workflow: 11-4-4-maintain-continuous-business-operations.

| ICOM | Contents |
|---|---|
| Input | connection (boundary (via venture), produced by 36); ownership (boundary (via venture), produced by 1); validation-team (unowned, produced by 0); obligation (sibling, produced by 10); risk (sibling, produced by 13); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises set-priorities |
| Output | obligation; risk (plus handoff, decision-record) |
| Mechanism | generate:manage-business-resiliency; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input evidence has no producer in any workflow
- input validation-team has no owner (T5)
- input evidence has no owner (T5)

## 11.4.5 Share knowledge of specific risks across other parts of the organization

Workflow: 11-4-5-share-knowledge-of-specific-risks-across-other.

| ICOM | Contents |
|---|---|
| Input | risk (sibling, produced by 13); obligation (sibling, produced by 10); department (unowned, produced by 0); connection (boundary (via venture), produced by 36); evidence (unowned, produced by 0) |
| Control | requires meeting risk-and-compliance/intake; raises set-priorities |
| Output | risk (plus handoff, decision-record) |
| Mechanism | generate:manage-business-resiliency; code:manage-business-resiliency; judge; generate |

Findings:

- input department has no producer in any workflow
- input evidence has no producer in any workflow
- input department has no owner (T5)
- input evidence has no owner (T5)

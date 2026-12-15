# it: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 8.1.1 Understand IT customer needs

Workflow: 8-1-1-understand-it-customer-needs.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); activity-assignments (unowned, produced by 0); delegation (unowned, produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting it/intake; raises set-priorities |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-customer-relationships; judge:develop-and-manage-it-customer-relationships |

Findings:

- input team-plan has no producer in any workflow
- input activity-assignments has no producer in any workflow
- input delegation has no producer in any workflow
- input activity-assignments has no owner (T5)
- input delegation has no owner (T5)

## 8.1.2 Identify IT customer transformation needs

Workflow: 8-1-2-identify-it-customer-transformation-needs.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); requirement (boundary (via venture), produced by 0); telos (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting it/intake; raises set-priorities; raises new-dependency-free; raises spend-money |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-customer-relationships; judge:develop-and-manage-it-customer-relationships |

Findings:

- input requirement has no producer in any workflow
- input telos has no producer in any workflow
- input product-capability has no producer in any workflow

## 8.1.3 Plan and communicate IT services

Workflow: 8-1-3-plan-and-communicate-it-services.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting it/intake; raises set-priorities; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-customer-relationships; person:develop-and-manage-it-customer-relationships; judge:develop-and-manage-it-customer-relationships |

Findings:

- input team-plan has no producer in any workflow
- step says it writes but declares no write: feed-decisions-write: "records do not support to the decision"

## 8.1.4 Provide IT transformation guidance

Workflow: 8-1-4-provide-it-transformation-guidance.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); requirement (boundary (via venture), produced by 0); connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); product-capability (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises set-priorities; raises spend-money; raises security-loosening; raises legal-or-terms; raises irreversible-data-change |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-customer-relationships; person:develop-and-manage-it-customer-relationships; judge:develop-and-manage-it-customer-relationships; generate:tool-selection |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input requirement has no producer in any workflow
- input product-capability has no producer in any workflow
- step says it writes but declares no write: facilitate-solution-design-activities: "write on the handoff what would change in the connection record"

## 8.1.5 Develop and manage IT service levels

Workflow: 8-1-5-develop-and-manage-it-service-levels.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); support-policy (boundary (via venture), produced by 8); service-offer (boundary (via venture), produced by 8); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises legal-or-terms; raises spend-money; raises set-priorities; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | person:develop-and-manage-it-customer-relationships; generate:develop-and-manage-it-customer-relationships; judge:develop-and-manage-it-customer-relationships |

Findings:

- input team-plan has no producer in any workflow
- step says it writes but declares no write: forecast-it-service-demand: "records, requests, storage) from this quarter's use in the spend"
- step says it writes but declares no write: define-service-level-agreement: "records are exported monthly, a question is answered in one"
- step says it writes but declares no write: develop-and-maintain-improvement-processes: "write on the handoff what was missed, what it cost in hours"

## 8.1.6 Manage IT customer relationships

Workflow: 8-1-6-manage-it-customer-relationships.

| ICOM | Contents |
|---|---|
| Input | lead-plan (unowned, produced by 0); goal (boundary (via venture), produced by 9); connection (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); meeting (unowned, produced by 0) |
| Control | requires meeting it/intake; raises set-priorities; raises security-loosening; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | person:develop-and-manage-it-customer-relationships; generate:develop-and-manage-it-customer-relationships; judge:develop-and-manage-it-customer-relationships |

Findings:

- input lead-plan has no producer in any workflow
- input team-plan has no producer in any workflow
- input meeting has no producer in any workflow
- input lead-plan has no owner (T5)
- input meeting has no owner (T5)
- step says it writes but declares no write: establish-relationship-management-mechanisms: "set it; a way of working between people is theirs to establish"
- step says it writes but declares no write: understand-it-customer-strategy: "write one line per function on what it is trying to do in the next"
- step says it writes but declares no write: feed-decisions-write: "records lack to the decision it bears on as evidence, and propose to the product"

## 8.1.7 Analyze service performance

Workflow: 8-1-7-analyze-service-performance.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); support-case (boundary (via venture), produced by 15); bug (boundary (via venture), produced by 3); provenance (unowned, produced by 0); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting it/intake; raises set-priorities; raises spend-money; raises cancel-or-downgrade; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-customer-relationships; judge:develop-and-manage-it-customer-relationships; person:develop-and-manage-it-customer-relationships |

Findings:

- input provenance has no producer in any workflow
- input provenance has no owner (T5)

## 8.2.1 Define business technology and governance strategy

Workflow: 8-2-1-define-business-technology-and-governance-strategy.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); constraints (boundary (via venture), produced by 2); connection (sibling, produced by 36); market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1); knowledge-sources (unowned, produced by 0) |
| Control | requires meeting it/intake; raises set-priorities; raises security-tightening; raises spend-money; raises legal-or-terms; raises security-loosening; raises new-dependency-free |
| Output | connection (plus decision-record) |
| Mechanism | code:develop-and-manage-it-business-strategy; generate:develop-and-manage-it-business-strategy; person:develop-and-manage-it-business-strategy; judge:develop-and-manage-it-business-strategy |

Findings:

- input telos has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input knowledge-sources has no owner (T5)
- step says it writes but declares no write: articulate-it-alignment-principles: "record of the work, prefer one system that is owned to two"

## 8.2.2 Manage IT portfolio strategy

Workflow: 8-2-2-manage-it-portfolio-strategy.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); telos (boundary (via venture), produced by 0); connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10) |
| Control | requires meeting it/intake; raises set-priorities; raises spend-money; raises cancel-or-downgrade; raises security-loosening; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-business-strategy; judge:develop-and-manage-it-business-strategy; person:develop-and-manage-it-business-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- step says it writes but declares no write: establish-and-validate-it-value-criteria: "record the venture comes to own"
- step says it writes but declares no write: align-it-portfolio-to-business-objectives: "Write each project next to the goal"

## 8.2.3 Define and maintain enterprise architecture

Workflow: 8-2-3-define-and-maintain-enterprise-architecture.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); knowledge-sources (unowned, produced by 0); where-used (unowned, produced by 0); constraints (boundary (via venture), produced by 2); decision-rights (unowned, produced by 0) |
| Control | requires meeting it/intake; raises new-dependency-free; raises spend-money; raises legal-or-terms; raises irreversible-data-change |
| Output | connection (plus decision-record) |
| Mechanism | person:develop-and-manage-it-business-strategy; generate:develop-and-manage-it-business-strategy; judge:develop-and-manage-it-business-strategy |

Findings:

- input knowledge-sources has no producer in any workflow
- input where-used has no producer in any workflow
- input decision-rights has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input where-used has no owner (T5)
- input decision-rights has no owner (T5)
- step says it writes but declares no write: establish-and-operate-enterprise-architecture-governance: "Write on the handoff how an exception to a principle"

## 8.2.4 Define IT service management strategy

Workflow: 8-2-4-define-it-service-management-strategy.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); process (boundary (via venture), produced by 36); activity-assignments (unowned, produced by 0); support-policy (boundary (via venture), produced by 8); goal (boundary (via venture), produced by 9) |
| Control | requires meeting it/intake; raises set-priorities; raises new-dependency-free; raises spend-money; raises legal-or-terms |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-business-strategy; generate:tool-selection; judge:develop-and-manage-it-business-strategy; person:develop-and-manage-it-business-strategy |

Findings:

- input activity-assignments has no producer in any workflow
- input activity-assignments has no owner (T5)
- step says it writes but declares no write: establish-it-service-management-strategy-and-goals: "Write in a few sentences what IT in this"
- step says it writes but declares no write: identify-it-service-operating-and-process-requirements: "record or route it would live in today"

## 8.2.5 Control IT management system

Workflow: 8-2-5-control-it-management-system.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); goal (boundary (via venture), produced by 9); telos (boundary (via venture), produced by 0); provenance (unowned, produced by 0); detector (unowned, produced by 0) |
| Control | requires meeting it/intake; raises security-tightening; raises new-dependency-free; raises spend-money; raises legal-or-terms; raises set-priorities; raises cancel-or-downgrade; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | code:develop-and-manage-it-business-strategy; generate:develop-and-manage-it-business-strategy; person:tool-selection; judge:develop-and-manage-it-business-strategy |

Findings:

- input telos has no producer in any workflow
- input provenance has no producer in any workflow
- input detector has no producer in any workflow
- input provenance has no owner (T5)
- input detector has no owner (T5)
- step says it writes but declares no write: monitor-and-analyze-overall-it-performance: "write it next to the period"
- step says it writes but declares no write: monitor-and-analyze-it-value-and-benefits: "write what it was supposed to save"

## 8.2.6 Manage IT value portfolio

Workflow: 8-2-6-manage-it-value-portfolio.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); goal (boundary (via venture), produced by 9) |
| Control | requires meeting it/intake; raises cancel-or-downgrade; raises irreversible-data-change; raises set-priorities; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-business-strategy; person:develop-and-manage-it-business-strategy; judge:develop-and-manage-it-business-strategy |

## 8.2.7 Define and manage technology innovation

Workflow: 8-2-7-define-and-manage-technology-innovation.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); bet (boundary (via venture), produced by 1); connection (sibling, produced by 36); evidence (unowned, produced by 0); knowledge-sources (unowned, produced by 0) |
| Control | requires meeting it/intake; raises new-dependency-free; raises spend-money; raises legal-or-terms; raises security-loosening |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-business-strategy; judge; judge:develop-and-manage-it-business-strategy; person:develop-and-manage-it-business-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input evidence has no owner (T5)
- input knowledge-sources has no owner (T5)

## 8.3.1 Develop IT compliance, risk, and security strategy

Workflow: 8-3-1-develop-it-compliance-risk-and-security-strategy.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); delegation (unowned, produced by 0); decision-rights (unowned, produced by 0); element-owners (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); constraints (boundary (via venture), produced by 2); market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1) |
| Control | requires meeting it/intake; raises set-priorities; raises security-tightening; raises security-loosening; raises spend-money; raises legal-or-terms |
| Output | connection (plus decision-record) |
| Mechanism | code:develop-and-manage-it-resilience-and-risk; person:develop-and-manage-it-resilience-and-risk; generate:develop-and-manage-it-resilience-and-risk; judge:develop-and-manage-it-resilience-and-risk |

Findings:

- input delegation has no producer in any workflow
- input decision-rights has no producer in any workflow
- input element-owners has no producer in any workflow
- input team-plan has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input delegation has no owner (T5)
- input decision-rights has no owner (T5)
- input element-owners has no owner (T5)
- step says it writes but declares no write: determine-and-evaluate-it-regulatory-and-audit-requirements: "record, the markets and industries it operates in and"
- step says it writes but declares no write: establish-and-maintain-risk-management-roles: "Write who does what in IT "
- step says it writes but declares no write: establish-compliance-objectives: "write the one objective that would satisfy it in this"

## 8.3.2 Develop IT resilience strategy

Workflow: 8-3-2-develop-it-resilience-strategy.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); risk (boundary (via venture), produced by 13); spend-register (boundary (via venture), produced by 13); goal (boundary (via venture), produced by 9) |
| Control | requires meeting it/intake; raises set-priorities; raises security-tightening; raises spend-money; raises security-loosening; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-resilience-and-risk; judge:develop-and-manage-it-resilience-and-risk; person:develop-and-manage-it-resilience-and-risk |

## 8.3.3 Control IT risk, compliance, and security

Workflow: 8-3-3-control-it-risk-compliance-and-security.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); delegation (unowned, produced by 0); detector (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); provenance (unowned, produced by 0) |
| Control | requires meeting it/intake; raises security-tightening; raises set-priorities; raises spend-money; raises legal-or-terms; raises security-loosening; raises irreversible-data-change |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-resilience-and-risk; judge; code:develop-and-manage-it-resilience-and-risk; person:develop-and-manage-it-resilience-and-risk; judge:develop-and-manage-it-resilience-and-risk |

Findings:

- input delegation has no producer in any workflow
- input detector has no producer in any workflow
- input team-plan has no producer in any workflow
- input provenance has no producer in any workflow
- input delegation has no owner (T5)
- input detector has no owner (T5)
- input provenance has no owner (T5)
- step says it writes but declares no write: create-and-maintain-it-compliance-requirements: "Write one requirement per obligation in plain"

## 8.3.4 Plan and manage IT continuity

Workflow: 8-3-4-plan-and-manage-it-continuity.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); knowledge-sources (unowned, produced by 0); risk (boundary (via venture), produced by 13); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting it/intake; raises set-priorities; raises spend-money; raises legal-or-terms; raises new-dependency-free |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-resilience-and-risk; judge:develop-and-manage-it-resilience-and-risk; person:develop-and-manage-it-resilience-and-risk |

Findings:

- input knowledge-sources has no producer in any workflow
- input knowledge-sources has no owner (T5)

## 8.3.5 Develop and manage IT security, privacy, and data protection

Workflow: 8-3-5-develop-and-manage-it-security-privacy-and-data.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); customer (boundary (via venture), produced by 10); knowledge-sources (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); delegation (unowned, produced by 0) |
| Control | requires meeting it/intake; raises security-tightening; raises set-priorities; raises security-loosening; raises legal-or-terms; raises irreversible-data-change; raises spend-money |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-resilience-and-risk; judge; judge:develop-and-manage-it-resilience-and-risk; person:develop-and-manage-it-resilience-and-risk |

Findings:

- input knowledge-sources has no producer in any workflow
- input team-plan has no producer in any workflow
- input delegation has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input delegation has no owner (T5)

## 8.3.6 Conduct and analyze IT compliance assessments

Workflow: 8-3-6-conduct-and-analyze-it-compliance-assessments.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); provenance (unowned, produced by 0); evidence (unowned, produced by 0) |
| Control | requires meeting it/intake; raises security-tightening; raises set-priorities; raises spend-money; raises security-loosening; raises legal-or-terms; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-resilience-and-risk; code:develop-and-manage-it-resilience-and-risk; person:develop-and-manage-it-resilience-and-risk; judge:develop-and-manage-it-resilience-and-risk |

Findings:

- input provenance has no producer in any workflow
- input evidence has no producer in any workflow
- input provenance has no owner (T5)
- input evidence has no owner (T5)
- step says it writes but declares no write: identify-and-escalate-it-compliance-issues-and-remediation-requirements: "write what it would take to fix"

## 8.3.7 Develop and execute IT resilience and continuity operations

Workflow: 8-3-7-develop-and-execute-it-resilience-and-continuity.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); risk (boundary (via venture), produced by 13); release (unowned, produced by 0); provenance (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises security-tightening; raises set-priorities; raises spend-money; raises legal-or-terms; raises new-dependency-free |
| Output | connection (plus decision-record) |
| Mechanism | generate:develop-and-manage-it-resilience-and-risk; code:develop-and-manage-it-resilience-and-risk; judge:develop-and-manage-it-resilience-and-risk; person:develop-and-manage-it-resilience-and-risk |

Findings:

- input release has no producer in any workflow
- input provenance has no producer in any workflow
- input team-plan has no producer in any workflow
- input release has no owner (T5)
- input provenance has no owner (T5)

## 8.3.8 Manage IT user identity and authorization

Workflow: 8-3-8-manage-it-user-identity-and-authorization.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); people (boundary (via venture), produced by 9); delegation (unowned, produced by 0); worker (unowned, produced by 0); provenance (unowned, produced by 0) |
| Control | requires meeting it/intake; raises security-tightening; raises security-loosening; raises spend-money; raises irreversible-data-change; raises legal-or-terms; raises set-priorities; raises domain-fact |
| Output | connection (plus decision-record) |
| Mechanism | generate:access-review; code:access-review; judge:access-review; person:access-review |

Findings:

- input team-plan has no producer in any workflow
- input delegation has no producer in any workflow
- input worker has no producer in any workflow
- input provenance has no producer in any workflow
- input delegation has no owner (T5)
- input worker has no owner (T5)
- input provenance has no owner (T5)

## 8.4.1 Define business information and analytics strategy

Workflow: 8-4-1-define-business-information-and-analytics-strategy.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); requirement (boundary (via venture), produced by 0); connection (sibling, produced by 36); knowledge-sources (unowned, produced by 0); delegation (unowned, produced by 0) |
| Control | requires meeting it/intake; raises security-loosening; raises security-tightening; raises set-priorities; raises new-dependency-free |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:manage-information; judge; generate |

Findings:

- input telos has no producer in any workflow
- input requirement has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input delegation has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input delegation has no owner (T5)
- step says it writes but declares no write: establish-objectives: "write one line per question the venture must be able to look"

## 8.4.2 Define and maintain business information architecture

Workflow: 8-4-2-define-and-maintain-business-information.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); knowledge-sources (unowned, produced by 0); where-used (unowned, produced by 0); element-owners (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises domain-fact; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:manage-information; person:manage-information; judge; generate |

Findings:

- input knowledge-sources has no producer in any workflow
- input where-used has no producer in any workflow
- input element-owners has no producer in any workflow
- input team-plan has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input where-used has no owner (T5)
- input element-owners has no owner (T5)
- step says it writes but declares no write: data-models: "record in a note"

## 8.4.3 Define and execute business information lifecycle planning and control

Workflow: 8-4-3-define-and-execute-business-information-lifecycle.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); knowledge-sources (unowned, produced by 0); obligation (boundary (via venture), produced by 10); delegation (unowned, produced by 0) |
| Control | requires meeting it/intake; raises legal-or-terms; raises security-tightening; raises irreversible-data-change; raises set-priorities |
| Output | connection (plus decision-record) |
| Mechanism | person:manage-information; generate:manage-information; judge; person |

Findings:

- input knowledge-sources has no producer in any workflow
- input delegation has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input delegation has no owner (T5)

## 8.4.4 Manage business information

Workflow: 8-4-4-manage-business-information.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); knowledge-sources (unowned, produced by 0); freshness-log (unowned, produced by 0); data-stream (unowned, produced by 0); delegation (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises domain-fact; raises security-tightening; raises security-loosening; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | code:manage-information; generate:manage-information; judge; generate |

Findings:

- input knowledge-sources has no producer in any workflow
- input freshness-log has no producer in any workflow
- input data-stream has no producer in any workflow
- input delegation has no producer in any workflow
- input team-plan has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input freshness-log has no owner (T5)
- input data-stream has no owner (T5)
- input delegation has no owner (T5)

## 8.5.1 Develop service/solution and integration strategy

Workflow: 8-5-1-develop-service-solution-and-integration-strategy.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); requirement (boundary (via venture), produced by 0); constraints (boundary (via venture), produced by 2); connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); naive-config (unowned, produced by 0) |
| Control | requires meeting it/intake; raises spend-money; raises new-dependency-free; raises legal-or-terms; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | judge:develop-and-manage-services-solutions; generate:develop-and-manage-services-solutions; person:develop-and-manage-services-solutions; judge; generate |

Findings:

- input product-capability has no producer in any workflow
- input requirement has no producer in any workflow
- input naive-config has no producer in any workflow
- input naive-config has no owner (T5)
- step says it writes but declares no write: component-criteria: "Write the test a component has to pass"
- step says it writes but declares no write: standards-exceptions: "Write how an exception to these"

## 8.5.2 Manage service/solution lifecycle planning

Workflow: 8-5-2-manage-service-solution-lifecycle-planning.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); competitor (boundary (via venture), produced by 3) |
| Control | requires meeting it/intake; raises irreversible-data-change; raises cancel-or-downgrade; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-services-solutions; person:develop-and-manage-services-solutions; judge; generate |

Findings:

- input product-capability has no producer in any workflow

## 8.5.3 Develop and manage service/solution architecture

Workflow: 8-5-3-develop-and-manage-service-solution-architecture.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); requirement (boundary (via venture), produced by 0); constraints (boundary (via venture), produced by 2); connection (sibling, produced by 36); budget (boundary (via venture), produced by 10) |
| Control | requires meeting it/intake; raises security-loosening; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-services-solutions; judge:develop-and-manage-services-solutions; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input product-capability has no producer in any workflow
- input requirement has no producer in any workflow
- step says it writes but declares no write: integration-requirements: "write what crosses, in which"
- step says it writes but declares no write: architectural-exceptions: "Record each departure the venture chooses to keep"

## 8.5.4 Execute IT service/solution creation and testing

Workflow: 8-5-4-execute-it-service-solution-creation-and-testing.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); bug (boundary (via venture), produced by 3); requirement (boundary (via venture), produced by 0); connection (sibling, produced by 36) |
| Control | requires meeting it/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-services-solutions; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input product-capability has no producer in any workflow
- input requirement has no producer in any workflow

## 8.5.5 Perform service/solution maintenance and testing

Workflow: 8-5-5-perform-service-solution-maintenance-and-testing.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); product-capability (boundary (via venture), produced by 0); support-case (boundary (via venture), produced by 15); requirement (boundary (via venture), produced by 0); connection (sibling, produced by 36) |
| Control | requires meeting it/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-services-solutions; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input product-capability has no producer in any workflow
- input requirement has no producer in any workflow

## 8.6.1 Develop and manage service/solution deployment strategy

Workflow: 8-6-1-develop-and-manage-service-solution-deployment.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); connection (sibling, produced by 36); delegation (unowned, produced by 0); decision-rights (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); process (boundary (via venture), produced by 36) |
| Control | requires meeting it/intake; raises security-loosening; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:deploy-services-solutions; person:deploy-services-solutions; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input delegation has no producer in any workflow
- input decision-rights has no producer in any workflow
- input team-plan has no producer in any workflow
- input delegation has no owner (T5)
- input decision-rights has no owner (T5)
- step says it writes but declares no write: deployment-impact: "records that could be lost and the hours in which"
- step says it writes but declares no write: release-standards: "Write what a change has to carry"

## 8.6.2 Plan service and solution implementation

Workflow: 8-6-2-plan-service-and-solution-implementation.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); connection (sibling, produced by 36); customer (boundary (via venture), produced by 10); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises spend-money; raises security-loosening; raises irreversible-data-change; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:deploy-services-solutions; person:deploy-services-solutions; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input product-capability has no producer in any workflow
- input team-plan has no producer in any workflow
- step says it writes but declares no write: schedule-and-sequence: "Write the order the parts go out in and"
- step says it writes but declares no write: plan-user-testing: "Write what a person has to try"
- step says it writes but declares no write: develop-training: "Write the short piece someone has to read to use"

## 8.6.3 Manage change deployment control

Workflow: 8-6-3-manage-change-deployment-control.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); connection (sibling, produced by 36); obligation (boundary (via venture), produced by 10); publication-policy (unowned, produced by 0); delegation (unowned, produced by 0) |
| Control | requires meeting it/intake; raises legal-or-terms; raises set-priorities; raises domain-fact |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:deploy-services-solutions; person:deploy-services-solutions; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input publication-policy has no producer in any workflow
- input delegation has no producer in any workflow
- input publication-policy has no owner (T5)
- input delegation has no owner (T5)

## 8.6.4 Implement technology solutions

Workflow: 8-6-4-implement-technology-solutions.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); connection (sibling, produced by 36); fixed-asset (boundary (via venture), produced by 15) |
| Control | requires meeting it/intake; raises irreversible-data-change; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:deploy-services-solutions; judge:deploy-services-solutions; person:deploy-services-solutions; judge; generate |

## 8.6.5 Perform service and solution rollout

Workflow: 8-6-5-perform-service-and-solution-rollout.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); customer (boundary (via venture), produced by 10); support-case (boundary (via venture), produced by 15); support-policy (boundary (via venture), produced by 8); validation-team (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises domain-fact; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:deploy-services-solutions; code:deploy-services-solutions; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input validation-team has no producer in any workflow
- input team-plan has no producer in any workflow
- input validation-team has no owner (T5)
- step says it writes but declares no write: feed-decisions-write: "record and its open issues as evidence to the decision"

## 8.7.1 Define and establish service delivery strategy

Workflow: 8-7-1-define-and-establish-service-delivery-strategy.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); product (boundary (via venture), produced by 9); connection (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); supplier (boundary (via venture), produced by 15) |
| Control | requires meeting it/intake; raises legal-or-terms; raises spend-money; raises security-loosening; raises cancel-or-downgrade; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:create-and-manage-support-services-solutions; person:create-and-manage-support-services-solutions; judge; generate |

Findings:

- input telos has no producer in any workflow
- step says it writes but declares no write: assess-objectives: "write, for each one, what has to keep running for it to be "

## 8.7.2 Define and develop service support strategy

Workflow: 8-7-2-define-and-develop-service-support-strategy.

| ICOM | Contents |
|---|---|
| Input | support-policy (boundary (via venture), produced by 8); support-case (boundary (via venture), produced by 15); product (boundary (via venture), produced by 9); connection (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting it/intake; raises spend-money; raises security-loosening; raises new-dependency-free; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:create-and-manage-support-services-solutions; judge; generate |

Findings:

- input team-plan has no producer in any workflow
- step says it writes but declares no write: assess-support-objectives: "write what support has to achieve"
- step says it writes but declares no write: support-model: "Write the path a request takes from arrival to closure"

## 8.7.3 Plan and manage service delivery control

Workflow: 8-7-3-plan-and-manage-service-delivery-control.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); activity-assignments (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); process (boundary (via venture), produced by 36); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting it/intake; raises set-priorities |
| Output | connection (plus decision-record) |
| Mechanism | generate:create-and-manage-support-services-solutions; judge; generate |

Findings:

- input activity-assignments has no producer in any workflow
- input team-plan has no producer in any workflow
- input activity-assignments has no owner (T5)

## 8.7.4 Develop and manage infrastructure resource planning

Workflow: 8-7-4-develop-and-manage-infrastructure-resource.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); product (boundary (via venture), produced by 9); connection (sibling, produced by 36); fixed-asset (boundary (via venture), produced by 15); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises spend-money; raises legal-or-terms; raises cancel-or-downgrade; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:create-and-manage-support-services-solutions; person:create-and-manage-support-services-solutions; code:create-and-manage-support-services-solutions; judge; generate |

Findings:

- input team-plan has no producer in any workflow
- step says it writes but declares no write: delivery-strategy: "Write in a paragraph how the venture intends to run"
- step says it writes but declares no write: infrastructure-objectives: "write what the infrastructure has to be able to do "

## 8.7.5 Define service support planning

Workflow: 8-7-5-define-service-support-planning.

| ICOM | Contents |
|---|---|
| Input | support-case (boundary (via venture), produced by 15); support-policy (boundary (via venture), produced by 8); bug (boundary (via venture), produced by 3); connection (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); validation-team (unowned, produced by 0); supplier (boundary (via venture), produced by 15); postmortem (boundary (via venture), produced by 5) |
| Control | requires meeting it/intake; raises security-tightening; raises legal-or-terms; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | code:create-and-manage-support-services-solutions; generate:create-and-manage-support-services-solutions; person:create-and-manage-support-services-solutions; judge; generate |

Findings:

- input team-plan has no producer in any workflow
- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 8.7.6 Develop and manage service delivery operations

Workflow: 8-7-6-develop-and-manage-service-delivery-operations.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); support-case (boundary (via venture), produced by 15); postmortem (boundary (via venture), produced by 5); fixed-asset (boundary (via venture), produced by 15) |
| Control | requires meeting it/intake; raises spend-money; raises domain-fact; raises security-tightening; raises security-loosening; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | judge:create-and-manage-support-services-solutions; generate:create-and-manage-support-services-solutions; code:create-and-manage-support-services-solutions; judge; generate |

## 8.7.7 Manage infrastructure resource administration

Workflow: 8-7-7-manage-infrastructure-resource-administration.

| ICOM | Contents |
|---|---|
| Input | connection (sibling, produced by 36); fixed-asset (boundary (via venture), produced by 15); spend-register (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises domain-fact; raises legal-or-terms; raises cancel-or-downgrade; raises spend-money; raises security-loosening; raises security-tightening; raises set-priorities |
| Output | connection (plus decision-record) |
| Mechanism | generate:create-and-manage-support-services-solutions; person:create-and-manage-support-services-solutions; judge; generate |

Findings:

- input team-plan has no producer in any workflow

## 8.7.8 Operate IT user support

Workflow: 8-7-8-operate-it-user-support.

| ICOM | Contents |
|---|---|
| Input | support-case (boundary (via venture), produced by 15); support-policy (boundary (via venture), produced by 8); bug (boundary (via venture), produced by 3); connection (sibling, produced by 36); customer (boundary (via venture), produced by 10); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting it/intake; raises security-loosening; raises spend-money; raises security-tightening; raises irreversible-data-change; raises set-priorities |
| Output | connection (plus handoff, decision-record) |
| Mechanism | generate:create-and-manage-support-services-solutions; person:create-and-manage-support-services-solutions; judge; generate |

Findings:

- input team-plan has no producer in any workflow

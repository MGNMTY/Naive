# Strategy (APQC 1.0): element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts` (beside this file). Code-derived, not judged: inputs are the workflow's `reads`, controls its `requires` and the decision classes its steps raise, outputs the record types its steps declare in `writes` (decisions and handoffs listed apart), mechanisms each step's engine and skill. Path says how an input reaches the element under section 1: a sibling inside Strategy, a boundary arrow through the venture, or unowned (no owner, so T5 fails). Produced by counts the workflow steps, in any function, that declare writing that record type; 0 means no workflow produces it.

## 1.1.1 Assess the external environment

Workflow: 1-1-1-assess-the-external-environment.

| ICOM | Contents |
|---|---|
| Input | validation-problem (sibling, produced by 2); icp (sibling, produced by 2); industry-anatomy (sibling, produced by 1); market-anatomy (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); competitor (sibling, produced by 3); competitor-signals (sibling, produced by 0); validation-interview (sibling, produced by 1) |
| Control | requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | competitor; industry-anatomy (plus handoff, decision-record) |
| Mechanism | generate:define-the-business-concept-and-long-term-vision; judge; code:define-the-business-concept-and-long-term-vision; generate |

Findings:

- input market-anatomy has no producer in any workflow
- input competitor-signals has no producer in any workflow
- step says it writes but declares no write: identify-environmental-factors: "Write what the venture's and its customers' operations do to energy"

## 1.1.2 Survey market and determine customer needs and wants

Workflow: 1-1-2-survey-market-and-determine-customer-needs-and.

| ICOM | Contents |
|---|---|
| Input | pre-registration (sibling, produced by 2); validation-problem (sibling, produced by 2); icp (sibling, produced by 2); validation-interview (sibling, produced by 1); validation-plan (sibling, produced by 0) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | validation-problem (plus decision-record) |
| Mechanism | person:define-the-business-concept-and-long-term-vision; generate:define-the-business-concept-and-long-term-vision; judge; generate |

Findings:

- input validation-plan has no producer in any workflow

## 1.1.3 Assess the internal environment

Workflow: 1-1-3-assess-the-internal-environment.

| ICOM | Contents |
|---|---|
| Input | constraints (sibling, produced by 2); goal (sibling, produced by 9); department (unowned, produced by 0); lead-plan (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); delegation (unowned, produced by 0); connection (boundary (via venture), produced by 36); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); money-summary (boundary (via venture), produced by 10); product (boundary (via venture), produced by 9) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities; raises contradicts-ledger |
| Output | constraints (plus handoff, decision-record) |
| Mechanism | generate:define-the-business-concept-and-long-term-vision; judge:define-the-business-concept-and-long-term-vision; person:define-the-business-concept-and-long-term-vision; judge; person |

Findings:

- input department has no producer in any workflow
- input lead-plan has no producer in any workflow
- input team-plan has no producer in any workflow
- input delegation has no producer in any workflow
- input department has no owner (T5)
- input lead-plan has no owner (T5)
- input delegation has no owner (T5)
- step says it writes but declares no write: analyze-systems-and-technology: "record it holds, and open a handoff to the IT "

## 1.1.4 Establish strategic vision

Workflow: 1-1-4-establish-strategic-vision.

| ICOM | Contents |
|---|---|
| Input | pre-registration (sibling, produced by 2); telos (sibling, produced by 0); validation-problem (sibling, produced by 2); icp (sibling, produced by 2); goal (sibling, produced by 9); constraints (sibling, produced by 2); founder (boundary (via venture), produced by 2) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises strategy-or-constitution; raises contradicts-ledger; raises set-priorities |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | person:define-the-business-concept-and-long-term-vision; generate:define-the-business-concept-and-long-term-vision; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- step says it writes but declares no write: define-the-strategic-vision: "write their answer into the telos"
- step says it writes but declares no write: align-stakeholders-around-strategic-vision: "records answer, and after the founder has spoken to them record"
- step says it writes but declares no write: communicate-strategic-vision-to-stakeholders: "record each clause comes from, and hand them to the marketing"

## 1.1.5 Conduct organization restructuring opportunities

Workflow: 1-1-5-conduct-organization-restructuring-opportunities.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); goal (sibling, produced by 9); constraints (sibling, produced by 2); ownership (boundary (via venture), produced by 1); exit (boundary (via venture), produced by 0); founder-agreement (unowned, produced by 0); money-summary (boundary (via venture), produced by 10); competitor (sibling, produced by 3); product (boundary (via venture), produced by 9) |
| Control | requires meeting strategy/intake; raises strategy-or-constitution; raises defer-or-route |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:define-the-business-concept-and-long-term-vision; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input exit has no producer in any workflow
- input founder-agreement has no producer in any workflow
- input founder-agreement has no owner (T5)
- step says it writes but declares no write: feed-decisions-write: "records cannot answer and who would have to be "

## 1.2.1 Develop overall mission statement

Workflow: 1-2-1-develop-overall-mission-statement.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); validation-problem (sibling, produced by 2); icp (sibling, produced by 2); constraints (sibling, produced by 2); product (boundary (via venture), produced by 9) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises strategy-or-constitution; raises contradicts-ledger; raises set-priorities |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:develop-business-strategy; judge; person:develop-business-strategy; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- step says it writes but declares no write: define-current-business: "Write in three"
- step says it writes but declares no write: formulate-mission: "write it into the telos statement as a draft for them to accept"

## 1.2.2 Define and evaluate strategic options to achieve the mission

Workflow: 1-2-2-define-and-evaluate-strategic-options-to-achieve.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); validation-problem (sibling, produced by 2); icp (sibling, produced by 2); constraints (sibling, produced by 2); goal (sibling, produced by 9); bet (sibling, produced by 1); industry-anatomy (sibling, produced by 1); market-anatomy (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); competitor (sibling, produced by 3); money-summary (boundary (via venture), produced by 10); validation-feedback (sibling, produced by 1); validation-go-to-market (sibling, produced by 0); validation-interview (sibling, produced by 1); validation-operations-readiness (sibling, produced by 0); validation-plan (sibling, produced by 0); validation-pricing (sibling, produced by 1); validation-product-market-fit (sibling, produced by 0); research-synthesis (sibling, produced by 0); validation-solution (sibling, produced by 1) |
| Control | requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:develop-business-strategy; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input validation-operations-readiness has no producer in any workflow
- input validation-plan has no producer in any workflow
- input validation-product-market-fit has no producer in any workflow
- input research-synthesis has no producer in any workflow
- step says it writes but declares no write: assess-and-analyze-impact-of-each-option: "write what would have to change in the venture to run"
- step says it writes but declares no write: evaluate-b2b-options: "Write what selling to an "
- step says it writes but declares no write: evaluate-b2c-options: "Write what selling to an "
- step says it writes but declares no write: evaluate-sustainability-options: "Write for each option what it would commit the venture to in energy"
- step says it writes but declares no write: evaluate-global-support-options: "Write for each option which places it would have to serve"
- step says it writes but declares no write: evaluate-shared-services-options: "records and tools each would reuse, and what it would cost to keep"

## 1.2.3 Set/Develop long-term enterprise strategy

Workflow: 1-2-3-set-develop-long-term-enterprise-strategy.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); goal (sibling, produced by 9); constraints (sibling, produced by 2); bet (sibling, produced by 1); ownership (boundary (via venture), produced by 1); exit (boundary (via venture), produced by 0); industry-anatomy (sibling, produced by 1); idea-graph (sibling, produced by 0); product (boundary (via venture), produced by 9); competitor (sibling, produced by 3); money-summary (boundary (via venture), produced by 10); validation-go-to-market (sibling, produced by 0) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-business-strategy; person:develop-business-strategy; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input exit has no producer in any workflow
- input idea-graph has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- step says it writes but declares no write: develop-merger-demerger-acquisition-exit-strategy: "Write into the telos owner_outcome what the owners mean to happen"
- step says it writes but declares no write: develop-global-support-strategy: "Write which places the venture will serve and in what"
- step says it writes but declares no write: feed-decisions-write: "set, say for each which records would have to change"

## 1.2.4 Coordinate and align cross-functional and process strategies

Workflow: 1-2-4-coordinate-and-align-cross-functional-and-process.

| ICOM | Contents |
|---|---|
| Input | goal (sibling, produced by 9); telos (sibling, produced by 0); requirement (sibling, produced by 0); lead-plan (unowned, produced by 0); department (unowned, produced by 0); time-box (unowned, produced by 0) |
| Control | requires meeting strategy/intake; raises set-priorities; raises contradicts-ledger |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-business-strategy; judge:develop-business-strategy; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input requirement has no producer in any workflow
- input lead-plan has no producer in any workflow
- input department has no producer in any workflow
- input time-box has no producer in any workflow
- input lead-plan has no owner (T5)
- input department has no owner (T5)
- input time-box has no owner (T5)

## 1.2.5 Create organizational design

Workflow: 1-2-5-create-organizational-design.

| ICOM | Contents |
|---|---|
| Input | department (unowned, produced by 0); element-owners (unowned, produced by 0); activity-assignments (unowned, produced by 0); lead-plan (unowned, produced by 0); validation-team (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); delegation (unowned, produced by 0); goal (sibling, produced by 9); constraints (sibling, produced by 2) |
| Control | requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-business-strategy; person:develop-business-strategy; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input department has no producer in any workflow
- input element-owners has no producer in any workflow
- input activity-assignments has no producer in any workflow
- input lead-plan has no producer in any workflow
- input validation-team has no producer in any workflow
- input team-plan has no producer in any workflow
- input delegation has no producer in any workflow
- input department has no owner (T5)
- input element-owners has no owner (T5)
- input activity-assignments has no owner (T5)
- input lead-plan has no owner (T5)
- input validation-team has no owner (T5)
- input delegation has no owner (T5)
- step says it writes but declares no write: assess-organizational-implication-of-feasible-alternatives: "write what it would add in people"
- step says it writes but declares no write: migrate-to-new-organization: "Write the move the founder chose as an ordered list of changes to assignments"

## 1.2.6 Develop and set organizational objectives

Workflow: 1-2-6-develop-and-set-organizational-objectives.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); goal (sibling, produced by 9); requirement (sibling, produced by 0); exit-criteria (sibling, produced by 1); money-summary (boundary (via venture), produced by 10); validation-feedback (sibling, produced by 1); validation-go-to-market (sibling, produced by 0); validation-interview (sibling, produced by 1); validation-operations-readiness (sibling, produced by 0); validation-plan (sibling, produced by 0); validation-pricing (sibling, produced by 1); validation-product-market-fit (sibling, produced by 0); research-synthesis (sibling, produced by 0); validation-solution (sibling, produced by 1) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises set-priorities; raises contradicts-ledger |
| Output | goal (plus decision-record) |
| Mechanism | generate:develop-business-strategy; judge; person |

Findings:

- input telos has no producer in any workflow
- input requirement has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input validation-operations-readiness has no producer in any workflow
- input validation-plan has no producer in any workflow
- input validation-product-market-fit has no producer in any workflow
- input research-synthesis has no producer in any workflow

## 1.2.7 Formulate business unit strategies

Workflow: 1-2-7-formulate-business-unit-strategies.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); telos (sibling, produced by 0); goal (sibling, produced by 9); icp (sibling, produced by 2); money-summary (boundary (via venture), produced by 10); validation-feedback (sibling, produced by 1); validation-go-to-market (sibling, produced by 0); validation-interview (sibling, produced by 1); validation-operations-readiness (sibling, produced by 0); validation-plan (sibling, produced by 0); validation-pricing (sibling, produced by 1); validation-product-market-fit (sibling, produced by 0); research-synthesis (sibling, produced by 0); validation-solution (sibling, produced by 1) |
| Control | requires meeting strategy/intake; raises strategy-or-constitution; raises continue-or-stop; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-business-strategy; person:develop-business-strategy; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input product-capability has no producer in any workflow
- input telos has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input validation-operations-readiness has no producer in any workflow
- input validation-plan has no producer in any workflow
- input validation-product-market-fit has no producer in any workflow
- input research-synthesis has no producer in any workflow
- step says it writes but declares no write: refine-business-unit-strategies-in-support-of-organizational-strategy: "set to the founder"
- step says it writes but declares no write: feed-decisions-write: "records cannot describe, and recommend to the strategy"

## 1.2.8 Develop customer experience strategy

Workflow: 1-2-8-develop-customer-experience-strategy.

| ICOM | Contents |
|---|---|
| Input | icp (sibling, produced by 2); validation-problem (sibling, produced by 2); validation-interview (sibling, produced by 1); validation-feedback (sibling, produced by 1); validation-product-market-fit (sibling, produced by 0); validation-go-to-market (sibling, produced by 0); product (boundary (via venture), produced by 9); bug (boundary (via venture), produced by 3); product-capability (boundary (via venture), produced by 0); marketing-brand (boundary (via venture), produced by 2); marketing-sitemap (boundary (via venture), produced by 0) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | icp (plus handoff, decision-record) |
| Mechanism | generate:develop-business-strategy; judge; generate |

Findings:

- input validation-product-market-fit has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input product-capability has no producer in any workflow
- input marketing-sitemap has no producer in any workflow

## 1.2.9 Communicate strategies internally and externally

Workflow: 1-2-9-communicate-strategies-internally-and-externally.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); goal (sibling, produced by 9); validation-problem (sibling, produced by 2); icp (sibling, produced by 2); constraints (sibling, produced by 2); bet (sibling, produced by 1); publication-policy (unowned, produced by 0); marketing-message (boundary (via venture), produced by 6); lead-plan (unowned, produced by 0) |
| Control | requires meeting strategy/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:develop-business-strategy; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input publication-policy has no producer in any workflow
- input lead-plan has no producer in any workflow
- input publication-policy has no owner (T5)
- input lead-plan has no owner (T5)
- step says it writes but declares no write: feed-decisions-write: "records each cites, and recommend to the strategy"

## 1.3.1 Develop strategic initiatives

Workflow: 1-3-1-develop-strategic-initiatives.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); goal (sibling, produced by 9); exit-criteria (sibling, produced by 1); requirement (sibling, produced by 0); validation-plan (sibling, produced by 0); money-summary (boundary (via venture), produced by 10); lead-plan (unowned, produced by 0) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises set-priorities; raises strategy-or-constitution |
| Output | goal (plus handoff, decision-record) |
| Mechanism | generate:develop-and-measure-strategic-initiatives; judge; generate |

Findings:

- input telos has no producer in any workflow
- input requirement has no producer in any workflow
- input validation-plan has no producer in any workflow
- input lead-plan has no producer in any workflow
- input lead-plan has no owner (T5)

## 1.3.2 Evaluate strategic initiatives

Workflow: 1-3-2-evaluate-strategic-initiatives.

| ICOM | Contents |
|---|---|
| Input | goal (sibling, produced by 9); validation-problem (sibling, produced by 2); icp (sibling, produced by 2); money-summary (boundary (via venture), produced by 10); validation-interview (sibling, produced by 1); validation-pricing (sibling, produced by 1); validation-product-market-fit (sibling, produced by 0); budget (boundary (via venture), produced by 10) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises set-priorities |
| Output | goal (plus decision-record) |
| Mechanism | generate:develop-and-measure-strategic-initiatives; judge; generate |

Findings:

- input validation-product-market-fit has no producer in any workflow

## 1.3.3 Select strategic initiatives

Workflow: 1-3-3-select-strategic-initiatives.

| ICOM | Contents |
|---|---|
| Input | goal (sibling, produced by 9); constraints (sibling, produced by 2); money-summary (boundary (via venture), produced by 10); team-plan (boundary (via venture), produced by 0); lead-plan (unowned, produced by 0); time-box (unowned, produced by 0) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises set-priorities; raises strategy-or-constitution |
| Output | goal (plus handoff, decision-record) |
| Mechanism | person:develop-and-measure-strategic-initiatives; generate:develop-and-measure-strategic-initiatives; judge; person |

Findings:

- input team-plan has no producer in any workflow
- input lead-plan has no producer in any workflow
- input time-box has no producer in any workflow
- input lead-plan has no owner (T5)
- input time-box has no owner (T5)

## 1.3.4 Establish high-level measures

Workflow: 1-3-4-establish-high-level-measures.

| ICOM | Contents |
|---|---|
| Input | telos (sibling, produced by 0); goal (sibling, produced by 9); exit-criteria (sibling, produced by 1); money-summary (boundary (via venture), produced by 10); validation-product-market-fit (sibling, produced by 0); validation-pricing (sibling, produced by 1); bug (boundary (via venture), produced by 3) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | goal (plus decision-record) |
| Mechanism | generate:develop-and-measure-strategic-initiatives; judge; generate |

Findings:

- input telos has no producer in any workflow
- input validation-product-market-fit has no producer in any workflow
- step says it writes but declares no write: identify-business-value-drivers: "record can be read for, draft them into the telos"

## 1.3.5 Execute strategic initiatives

Workflow: 1-3-5-execute-strategic-initiatives.

| ICOM | Contents |
|---|---|
| Input | goal (sibling, produced by 9); lead-plan (unowned, produced by 0); time-box (unowned, produced by 0); evidence (unowned, produced by 0) |
| Control | requires meeting strategy/intake; raises set-priorities; raises continue-or-stop |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-measure-strategic-initiatives; judge; person:develop-and-measure-strategic-initiatives; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input lead-plan has no producer in any workflow
- input time-box has no producer in any workflow
- input evidence has no producer in any workflow
- input lead-plan has no owner (T5)
- input time-box has no owner (T5)
- input evidence has no owner (T5)
- step says it writes but declares no write: track-the-work: "write on the ones addressed to you"

## 1.3.6 Review execution of strategic initiatives

Workflow: 1-3-6-review-execution-of-strategic-initiatives.

| ICOM | Contents |
|---|---|
| Input | goal (sibling, produced by 9); bet (sibling, produced by 1); exit-criteria (sibling, produced by 1); evidence (unowned, produced by 0); money-summary (boundary (via venture), produced by 10); validation-feedback (sibling, produced by 1); validation-go-to-market (sibling, produced by 0); validation-interview (sibling, produced by 1); validation-operations-readiness (sibling, produced by 0); validation-plan (sibling, produced by 0); validation-pricing (sibling, produced by 1); validation-product-market-fit (sibling, produced by 0); research-synthesis (sibling, produced by 0); validation-solution (sibling, produced by 1) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises continue-or-stop; raises change-direction; raises set-priorities |
| Output | goal (plus decision-record) |
| Mechanism | generate:develop-and-measure-strategic-initiatives; person:develop-and-measure-strategic-initiatives; judge; person |

Findings:

- input evidence has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input validation-operations-readiness has no producer in any workflow
- input validation-plan has no producer in any workflow
- input validation-product-market-fit has no producer in any workflow
- input research-synthesis has no producer in any workflow
- input evidence has no owner (T5)

## 1.3.7 Refine strategic initiatives and project plans as needed

Workflow: 1-3-7-refine-strategic-initiatives-and-project-plans-as.

| ICOM | Contents |
|---|---|
| Input | goal (sibling, produced by 9); requirement (sibling, produced by 0); bet (sibling, produced by 1); validation-plan (sibling, produced by 0); time-box (unowned, produced by 0) |
| Control | requires record foundation/pre-registration; requires meeting strategy/intake; raises set-priorities; raises continue-or-stop; raises strategy-or-constitution |
| Output | goal (plus decision-record) |
| Mechanism | generate:develop-and-measure-strategic-initiatives; judge; person:develop-and-measure-strategic-initiatives; generate |

Findings:

- input requirement has no producer in any workflow
- input validation-plan has no producer in any workflow
- input time-box has no producer in any workflow
- input time-box has no owner (T5)

## 1.4.1 Develop business models

Workflow: 1-4-1-develop-business-models.

| ICOM | Contents |
|---|---|
| Input | validation-problem (sibling, produced by 2); icp (sibling, produced by 2); constraints (sibling, produced by 2); product (boundary (via venture), produced by 9); validation-plan (sibling, produced by 0); validation-solution (sibling, produced by 1); validation-pricing (sibling, produced by 1); validation-go-to-market (sibling, produced by 0); budget (boundary (via venture), produced by 10); money-summary (boundary (via venture), produced by 10); competitor (sibling, produced by 3) |
| Control | requires record foundation/problem; requires record foundation/icp; requires meeting strategy/intake; raises strategy-or-constitution; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-maintain-business-models; person:develop-and-maintain-business-models; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input validation-plan has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- step says it writes but declares no write: feed-decisions-write: "record can fill yet, and recommend to the strategy"

## 1.4.2 Maintain business models

Workflow: 1-4-2-maintain-business-models.

| ICOM | Contents |
|---|---|
| Input | validation-plan (sibling, produced by 0); validation-solution (sibling, produced by 1); validation-pricing (sibling, produced by 1); validation-go-to-market (sibling, produced by 0); validation-product-market-fit (sibling, produced by 0); validation-feedback (sibling, produced by 1); validation-interview (sibling, produced by 1); bug (boundary (via venture), produced by 3); competitor-signals (sibling, produced by 0); money-summary (boundary (via venture), produced by 10) |
| Control | requires record foundation/problem; requires meeting strategy/intake; raises set-priorities; raises strategy-or-constitution |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-and-maintain-business-models; person:develop-and-maintain-business-models; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input validation-plan has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input validation-product-market-fit has no producer in any workflow
- input competitor-signals has no producer in any workflow
- step says it writes but declares no write: establish-maintenance-parameters: "Write into the validation"
- step says it writes but declares no write: accept-feedback-parameters: "write what in each"
- step says it writes but declares no write: update-existing-models: "Write the boxes the founder decided to change"

## 1.4.3 Establish business model governance

Workflow: 1-4-3-establish-business-model-governance.

| ICOM | Contents |
|---|---|
| Input | decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); pillar (unowned, produced by 0); element-owners (unowned, produced by 0); lead-plan (unowned, produced by 0); validation-plan (sibling, produced by 0) |
| Control | requires meeting strategy/intake; raises set-priorities; raises strategy-or-constitution; raises defer-or-route |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:develop-and-maintain-business-models; person:develop-and-maintain-business-models; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input pillar has no producer in any workflow
- input element-owners has no producer in any workflow
- input lead-plan has no producer in any workflow
- input validation-plan has no producer in any workflow
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- input pillar has no owner (T5)
- input element-owners has no owner (T5)
- input lead-plan has no owner (T5)
- step says it writes but declares no write: name-the-class-for-each-change: "write which decision class a change to it "

## Strategy workflows that name no APQC process

- `bet-review`: reads 15 record types, writes bet, decision-record
- `competitor-review`: reads 16 record types, writes competitor, decision-record
- `intake`: reads 8 record types, writes constraints, decision-record, exit-criteria, goal, icp, pre-registration, validation-problem
- `run-experiment`: reads 15 record types, writes competitor, decision-record, handoff, pre-registration, validation-feedback, validation-interview, validation-pricing, validation-solution
- `second-door`: reads 6 record types, writes decision-record
- `strategy-review`: reads 15 record types, writes decision-record, goal

# capabilities: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 13.1.1 Establish and maintain process management governance

Workflow: 13-1-1-establish-and-maintain-process-management.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-business-processes; person:manage-business-processes; judge; generate |

Findings:

- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input team-plan has no producer in any workflow
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- step says it writes but declares no write: perform-process-governance: "record for its owner to correct"

## 13.1.2 Define and manage process frameworks

Workflow: 13-1-2-define-and-manage-process-frameworks.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); department (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | process (plus decision-record) |
| Mechanism | generate:manage-business-processes; judge:manage-business-processes; judge; generate |

Findings:

- input department has no producer in any workflow
- input department has no owner (T5)

## 13.1.3 Define processes

Workflow: 13-1-3-define-processes.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); evidence (unowned, produced by 0); knowledge-sources (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises implementation-detail |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-business-processes; person:manage-business-processes; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input evidence has no owner (T5)
- input knowledge-sources has no owner (T5)

## 13.1.4 Manage process performance

Workflow: 13-1-4-manage-process-performance.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); evidence (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-business-processes; code:manage-business-processes; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input team-plan has no producer in any workflow
- input evidence has no owner (T5)

## 13.1.5 Improve processes

Workflow: 13-1-5-improve-processes.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); postmortem (sibling, produced by 5); evidence (unowned, produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-business-processes; person:manage-business-processes; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.2.1 Manage portfolio

Workflow: 13-2-1-manage-portfolio.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); telos (boundary (via venture), produced by 0); lead-plan (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-portfolio-program-and-project; judge; generate |

Findings:

- input telos has no producer in any workflow
- input lead-plan has no producer in any workflow
- input lead-plan has no owner (T5)

## 13.2.2 Manage programs

Workflow: 13-2-2-manage-programs.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); process (sibling, produced by 36); evidence (unowned, produced by 0); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-portfolio-program-and-project; person:manage-portfolio-program-and-project; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input team-plan has no producer in any workflow
- input evidence has no owner (T5)

## 13.2.3 Manage projects

Workflow: 13-2-3-manage-projects.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); requirement (boundary (via venture), produced by 0); evidence (unowned, produced by 0); process (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); budget (boundary (via venture), produced by 10) |
| Control | requires meeting capabilities/intake; raises set-priorities; raises domain-fact |
| Output | process (plus handoff, decision-record) |
| Mechanism | person:manage-portfolio-program-and-project; judge:manage-portfolio-program-and-project; generate:manage-portfolio-program-and-project; judge; generate |

Findings:

- input requirement has no producer in any workflow
- input evidence has no producer in any workflow
- input team-plan has no producer in any workflow
- input evidence has no owner (T5)

## 13.3.1 Establish quality requirements

Workflow: 13-3-1-establish-quality-requirements.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); requirement (boundary (via venture), produced by 0); support-case (boundary (via venture), produced by 15); bug (boundary (via venture), produced by 3); validation-interview (boundary (via venture), produced by 1); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting capabilities/intake; raises legal-or-terms |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-enterprise-quality; person:manage-enterprise-quality; judge; person |

Findings:

- input requirement has no producer in any workflow

## 13.3.2 Evaluate performance to requirements

Workflow: 13-3-2-evaluate-performance-to-requirements.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); evidence (unowned, produced by 0); bug (boundary (via venture), produced by 3); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-enterprise-quality; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: test-against-quality-plan: "record names on the runs or items the plan says to sample"

## 13.3.3 Manage non-conformance

Workflow: 13-3-3-manage-non-conformance.

| ICOM | Contents |
|---|---|
| Input | postmortem (sibling, produced by 5); process (sibling, produced by 36); support-case (boundary (via venture), produced by 15); bug (boundary (via venture), produced by 3); evidence (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises contradicts-ledger; raises set-priorities |
| Output | postmortem; process (plus handoff, decision-record) |
| Mechanism | generate:manage-enterprise-quality; person:manage-enterprise-quality; generate:postmortem; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.3.4 Implement and maintain the enterprise quality management system (EQMS)

Workflow: 13-3-4-implement-and-maintain-the-enterprise-quality.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); postmortem (sibling, produced by 5); telos (boundary (via venture), produced by 0); obligation (boundary (via venture), produced by 10); evidence (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | person:manage-enterprise-quality; generate:manage-enterprise-quality; judge:manage-enterprise-quality; judge; generate |

Findings:

- input telos has no producer in any workflow
- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.4.1 Plan for change

Workflow: 13-4-1-plan-for-change.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); postmortem (sibling, produced by 5); team-plan (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); risk (boundary (via venture), produced by 13); customer (boundary (via venture), produced by 10) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | person:manage-change; generate:manage-change; judge:manage-change; judge; generate |

Findings:

- input team-plan has no producer in any workflow

## 13.4.2 Design the change

Workflow: 13-4-2-design-the-change.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); team-plan (boundary (via venture), produced by 0); budget (boundary (via venture), produced by 10); goal (boundary (via venture), produced by 9) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-change; person:manage-change; judge; generate |

Findings:

- input team-plan has no producer in any workflow
- step says it writes but declares no write: develop-training-plan: "Write what each affected person must be able to do "

## 13.4.3 Implement change

Workflow: 13-4-3-implement-change.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); evidence (unowned, produced by 0); connection (boundary (via venture), produced by 36); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting capabilities/intake; raises set-priorities; raises domain-fact |
| Output | process (plus decision-record, handoff) |
| Mechanism | person:manage-change; generate:manage-change; code:manage-change; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input team-plan has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: create-commitment-for-change: "record the commitment only in the founder"

## 13.4.4 Sustain improvement

Workflow: 13-4-4-sustain-improvement.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); postmortem (sibling, produced by 5); evidence (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | process; postmortem (plus handoff, decision-record) |
| Mechanism | generate:manage-change; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.5.1 Develop KM strategy

Workflow: 13-5-1-develop-km-strategy.

| ICOM | Contents |
|---|---|
| Input | knowledge-sources (unowned, produced by 0); venture-profile (unowned, produced by 0); glossary (unowned, produced by 0); process (sibling, produced by 36); goal (boundary (via venture), produced by 9); research-program (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | process (plus decision-record, handoff) |
| Mechanism | generate:develop-and-manage-enterprise-wide-knowledge; person:develop-and-manage-enterprise-wide-knowledge; judge; generate |

Findings:

- input knowledge-sources has no producer in any workflow
- input venture-profile has no producer in any workflow
- input glossary has no producer in any workflow
- input research-program has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input venture-profile has no owner (T5)
- input glossary has no owner (T5)
- input research-program has no owner (T5)
- step says it writes but declares no write: assess-km-it-needs: "record names, search across records, and a way to see"

## 13.5.2 Assess KM capabilities

Workflow: 13-5-2-assess-km-capabilities.

| ICOM | Contents |
|---|---|
| Input | knowledge-sources (unowned, produced by 0); where-used (unowned, produced by 0); glossary (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-enterprise-wide-knowledge; judge:develop-and-manage-enterprise-wide-knowledge; generate:findability; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input knowledge-sources has no producer in any workflow
- input where-used has no producer in any workflow
- input glossary has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input where-used has no owner (T5)
- input glossary has no owner (T5)
- step says it writes but declares no write: evaluate-existing-km-approaches: "records written in the last"
- step says it writes but declares no write: identify-km-gaps-and-needs: "Write the gaps as questions the venture has had to answer"

## 13.5.3 Design and implement KM capabilities

Workflow: 13-5-3-design-and-implement-km-capabilities.

| ICOM | Contents |
|---|---|
| Input | knowledge-sources (unowned, produced by 0); process (sibling, produced by 36); glossary (unowned, produced by 0); connection (boundary (via venture), produced by 36) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-enterprise-wide-knowledge; judge; generate |

Findings:

- input knowledge-sources has no producer in any workflow
- input glossary has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input glossary has no owner (T5)
- step says it writes but declares no write: feed-decisions-write: "Record the first runs as evidence on the handoff, and raise to the strategy"

## 13.5.4 Evolve and sustain KM capabilities

Workflow: 13-5-4-evolve-and-sustain-km-capabilities.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises implementation-detail; raises irreversible-data-change; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-enterprise-wide-knowledge; judge; person |

Findings:

- step says it writes but declares no write: sustain-awareness-and-engagement: "record the venture already had, say so in the answer"

## 13.6.1 Define content management strategy

Workflow: 13-6-1-define-content-management-strategy.

| ICOM | Contents |
|---|---|
| Input | marketing-content (boundary (via venture), produced by 0); marketing-sitemap (boundary (via venture), produced by 0); publication-policy (unowned, produced by 0); publications (unowned, produced by 0); process (sibling, produced by 36); glossary (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | process (plus decision-record, handoff) |
| Mechanism | generate:manage-content; person:manage-content; judge; generate |

Findings:

- input marketing-content has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publications has no producer in any workflow
- input glossary has no producer in any workflow
- input publication-policy has no owner (T5)
- input publications has no owner (T5)
- input glossary has no owner (T5)
- step says it writes but declares no write: assess-content-it-needs: "record of what is live where, and hand the gaps to the IT "

## 13.6.2 Develop and manage taxonomies

Workflow: 13-6-2-develop-and-manage-taxonomies.

| ICOM | Contents |
|---|---|
| Input | marketing-content (boundary (via venture), produced by 0); marketing-sitemap (boundary (via venture), produced by 0); glossary (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises implementation-detail; raises irreversible-data-change |
| Output | process (plus decision-record) |
| Mechanism | generate:manage-content; judge:manage-content; generate:findability; judge; person |

Findings:

- input marketing-content has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input glossary has no producer in any workflow
- input glossary has no owner (T5)

## 13.6.3 Define content systems of record and storage requirements

Workflow: 13-6-3-define-content-systems-of-record-and-storage.

| ICOM | Contents |
|---|---|
| Input | knowledge-sources (unowned, produced by 0); marketing-content (boundary (via venture), produced by 0); obligation (boundary (via venture), produced by 10); connection (boundary (via venture), produced by 36); process (sibling, produced by 36); publication-policy (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises set-priorities |
| Output | process (plus decision-record) |
| Mechanism | person:manage-content; judge; generate |

Findings:

- input knowledge-sources has no producer in any workflow
- input marketing-content has no producer in any workflow
- input publication-policy has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input publication-policy has no owner (T5)

## 13.6.4 Manage content infrastructure

Workflow: 13-6-4-manage-content-infrastructure.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); marketing-content (boundary (via venture), produced by 0); knowledge-sources (unowned, produced by 0); connection (boundary (via venture), produced by 36); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | judge:manage-content; generate:manage-content; person:manage-content; judge; person |

Findings:

- input marketing-content has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input knowledge-sources has no owner (T5)

## 13.6.5 Develop and manage content

Workflow: 13-6-5-develop-and-manage-content.

| ICOM | Contents |
|---|---|
| Input | marketing-content (boundary (via venture), produced by 0); marketing-message (boundary (via venture), produced by 6); marketing-sitemap (boundary (via venture), produced by 0); glossary (unowned, produced by 0); raw-source (unowned, produced by 0); process (sibling, produced by 36); product (boundary (via venture), produced by 9) |
| Control | requires meeting capabilities/intake; raises legal-or-terms |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-content; judge; person:manage-content; judge:manage-content; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input marketing-content has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input glossary has no producer in any workflow
- input raw-source has no producer in any workflow
- input glossary has no owner (T5)
- input raw-source has no owner (T5)

## 13.6.6 Deliver approved content

Workflow: 13-6-6-deliver-approved-content.

| ICOM | Contents |
|---|---|
| Input | marketing-content (boundary (via venture), produced by 0); marketing-sitemap (boundary (via venture), produced by 0); publication-policy (unowned, produced by 0); publications (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises contradicts-ledger |
| Output | process (plus handoff, decision-record) |
| Mechanism | person:manage-content; generate:manage-content; judge; person |

Findings:

- input marketing-content has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publications has no producer in any workflow
- input publication-policy has no owner (T5)
- input publications has no owner (T5)

## 13.6.7 Control delivered content

Workflow: 13-6-7-control-delivered-content.

| ICOM | Contents |
|---|---|
| Input | marketing-content (boundary (via venture), produced by 0); marketing-sitemap (boundary (via venture), produced by 0); publications (unowned, produced by 0); obligation (boundary (via venture), produced by 10); process (sibling, produced by 36); product (boundary (via venture), produced by 9) |
| Control | requires meeting capabilities/intake; raises irreversible-data-change; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-content; judge; person:manage-content; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input marketing-content has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input publications has no producer in any workflow
- input publications has no owner (T5)

## 13.7.1 Define and manage organizational performance strategy

Workflow: 13-7-1-define-and-manage-organizational-performance.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); process (sibling, produced by 36); evidence (unowned, produced by 0); lead-plan (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises implementation-detail; raises set-priorities |
| Output | process (plus decision-record) |
| Mechanism | generate:measure-and-benchmark; code:measure-and-benchmark; judge; generate |

Findings:

- input telos has no producer in any workflow
- input evidence has no producer in any workflow
- input lead-plan has no producer in any workflow
- input evidence has no owner (T5)
- input lead-plan has no owner (T5)

## 13.7.2 Benchmark performance

Workflow: 13-7-2-benchmark-performance.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); evidence (unowned, produced by 0); knowledge-sources (unowned, produced by 0); raw-source (unowned, produced by 0); industry-anatomy (boundary (via venture), produced by 1); market-anatomy (boundary (via venture), produced by 0) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:measure-and-benchmark; code:industry-awareness; judge; generate |

Findings:

- input evidence has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input raw-source has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input evidence has no owner (T5)
- input knowledge-sources has no owner (T5)
- input raw-source has no owner (T5)

## 13.7.3 Evaluate performance

Workflow: 13-7-3-evaluate-performance.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); process (sibling, produced by 36); evidence (unowned, produced by 0); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:measure-and-benchmark; code:measure-and-benchmark; judge; generate |

Findings:

- input telos has no producer in any workflow
- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.8.1 Identify needs from stakeholders

Workflow: 13-8-1-identify-needs-from-stakeholders.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); lead-plan (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | person:develop-manage-and-deliver-analytics; generate:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input lead-plan has no producer in any workflow
- input lead-plan has no owner (T5)
- step says it writes but declares no write: write-the-question-and-the-date: "Write the question in one"

## 13.8.2 Scope analytics project

Workflow: 13-8-2-scope-analytics-project.

| ICOM | Contents |
|---|---|
| Input | knowledge-sources (unowned, produced by 0); evidence (unowned, produced by 0); process (sibling, produced by 36); connection (boundary (via venture), produced by 36) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input knowledge-sources has no producer in any workflow
- input evidence has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input evidence has no owner (T5)
- step says it writes but declares no write: write-the-scope: "Write what is in and"

## 13.8.3 Develop and manage hypotheses

Workflow: 13-8-3-develop-and-manage-hypotheses.

| ICOM | Contents |
|---|---|
| Input | bet (boundary (via venture), produced by 1); pre-registration (boundary (via venture), produced by 2); evidence (unowned, produced by 0); validation-interview (boundary (via venture), produced by 1) |
| Control | requires meeting capabilities/intake; raises contradicts-ledger |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.8.4 Collect data

Workflow: 13-8-4-collect-data.

| ICOM | Contents |
|---|---|
| Input | knowledge-sources (unowned, produced by 0); raw-source (unowned, produced by 0); evidence (unowned, produced by 0); connection (boundary (via venture), produced by 36); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; person:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input knowledge-sources has no producer in any workflow
- input raw-source has no producer in any workflow
- input evidence has no producer in any workflow
- input knowledge-sources has no owner (T5)
- input raw-source has no owner (T5)
- input evidence has no owner (T5)
- step says it writes but declares no write: keep-it-to-what-is-needed: "record marked private into a working"
- step says it writes but declares no write: feed-decisions-write: "sets and their gaps as evidence on the handoff, and raise to the strategy"

## 13.8.5 Prepare data

Workflow: 13-8-5-prepare-data.

| ICOM | Contents |
|---|---|
| Input | evidence (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises implementation-detail |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; code:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: put-it-in-one-shape: "sets into one"
- step says it writes but declares no write: write-down-every-change: "Record each cleaning step in order"
- step says it writes but declares no write: feed-decisions-write: "set, its steps and its dropped counts to the handoff"

## 13.8.6 Analyze data

Workflow: 13-8-6-analyze-data.

| ICOM | Contents |
|---|---|
| Input | evidence (unowned, produced by 0); bet (boundary (via venture), produced by 1); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises contradicts-ledger |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; code:develop-manage-and-deliver-analytics; judge; person |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.8.7 Create data models

Workflow: 13-8-7-create-data-models.

| ICOM | Contents |
|---|---|
| Input | evidence (unowned, produced by 0); eval-plan (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input eval-plan has no producer in any workflow
- input evidence has no owner (T5)
- input eval-plan has no owner (T5)

## 13.8.8 Review data models with stakeholders

Workflow: 13-8-8-review-data-models-with-stakeholders.

| ICOM | Contents |
|---|---|
| Input | evidence (unowned, produced by 0); meeting (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; person:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input meeting has no producer in any workflow
- input evidence has no owner (T5)
- input meeting has no owner (T5)

## 13.8.9 Refine data models

Workflow: 13-8-9-refine-data-models.

| ICOM | Contents |
|---|---|
| Input | evidence (unowned, produced by 0); process (sibling, produced by 36) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.8.10 Report on analysis

Workflow: 13-8-10-report-on-analysis.

| ICOM | Contents |
|---|---|
| Input | evidence (unowned, produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: write-the-answer-first: "Write the answer in the first sentence, in the words"

## 13.8.11 Identify remedial actions

Workflow: 13-8-11-identify-remedial-actions.

| ICOM | Contents |
|---|---|
| Input | evidence (unowned, produced by 0); process (sibling, produced by 36); postmortem (sibling, produced by 5) |
| Control | requires meeting capabilities/intake; raises set-priorities; raises contradicts-ledger |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:develop-manage-and-deliver-analytics; judge; person |

Findings:

- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 13.9.1 Determine environmental health and safety impacts

Workflow: 13-9-1-determine-environmental-health-and-safety-impacts.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); fixed-asset (boundary (via venture), produced by 15); lease (boundary (via venture), produced by 4); supplier (boundary (via venture), produced by 15); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13) |
| Control | requires meeting capabilities/intake; raises legal-or-terms |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-environmental-health-and-safety-ehs; judge; person |

Findings:

- step says it writes but declares no write: feed-decisions-write: "Record the finding as evidence on the handoff, and raise to the founder"

## 13.9.2 Develop EHS program

Workflow: 13-9-2-develop-ehs-program.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); process (sibling, produced by 36); validation-team (unowned, produced by 0); lease (boundary (via venture), produced by 4); supplier (boundary (via venture), produced by 15) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises set-priorities |
| Output | process; postmortem (plus handoff, decision-record) |
| Mechanism | person:manage-environmental-health-and-safety-ehs; generate:manage-environmental-health-and-safety-ehs; judge; person |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 13.9.3 Monitor and manage EHS program

Workflow: 13-9-3-monitor-and-manage-ehs-program.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); postmortem (sibling, produced by 5); spend-register (boundary (via venture), produced by 13); validation-team (unowned, produced by 0); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting capabilities/intake; raises domain-fact; raises legal-or-terms; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | code:manage-environmental-health-and-safety-ehs; generate:manage-environmental-health-and-safety-ehs; judge; person |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 13.10.1 Develop sustainability capability

Workflow: 13-10-1-develop-sustainability-capability.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); customer (boundary (via venture), produced by 10); investor (boundary (via venture), produced by 3); process (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); supplier (boundary (via venture), produced by 15); publication-policy (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | person:manage-sustainability; generate:manage-sustainability; judge; person |

Findings:

- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)
- step says it writes but declares no write: create-sustainability-plans: "Write the plan as the next two or three things to be "

## 13.10.2 Manage sustainability capability

Workflow: 13-10-2-manage-sustainability-capability.

| ICOM | Contents |
|---|---|
| Input | process (sibling, produced by 36); spend-register (boundary (via venture), produced by 13); supplier (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10); stakeholder-update (boundary (via venture), produced by 5); publication-policy (unowned, produced by 0) |
| Control | requires meeting capabilities/intake; raises legal-or-terms; raises domain-fact; raises set-priorities |
| Output | process (plus handoff, decision-record) |
| Mechanism | generate:manage-sustainability; person:manage-sustainability; judge; person |

Findings:

- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)
- step says it writes but declares no write: provide-sustainability-support: "records cannot answer, and hand every reply to the founder to send"

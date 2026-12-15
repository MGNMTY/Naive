# external-relationships: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 12.1.1 Plan, build, and manage lender relations

Workflow: 12-1-1-plan-build-and-manage-lender-relations.

| ICOM | Contents |
|---|---|
| Input | investor (sibling, produced by 3); raise (sibling, produced by 3); money-summary (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); ownership (boundary (via venture), produced by 1); goal (boundary (via venture), produced by 9) |
| Control | requires meeting external-relationships/intake; raises strategy-or-constitution; raises public-commitment; raises set-priorities |
| Output | investor; raise (plus handoff, decision-record) |
| Mechanism | generate:build-investor-relationships; judge:build-investor-relationships |

Findings:

- step says it writes but declares no write: prepare-the-lender-packet: "records alone, the last twelve months of cash in and"

## 12.1.2 Plan, build, and manage analyst relations

Workflow: 12-1-2-plan-build-and-manage-analyst-relations.

| ICOM | Contents |
|---|---|
| Input | market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1); competitor (boundary (via venture), produced by 3); icp (boundary (via venture), produced by 2); product (boundary (via venture), produced by 9) |
| Control | requires meeting external-relationships/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:build-investor-relationships; person:build-investor-relationships; judge:build-investor-relationships |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- step says it writes but declares no write: prepare-the-briefing: "record, for the founder to approve"

## 12.1.3 Communicate with shareholders

Workflow: 12-1-3-communicate-with-shareholders.

| ICOM | Contents |
|---|---|
| Input | ownership (boundary (via venture), produced by 1); founder-agreement (unowned, produced by 0); investor (sibling, produced by 3); stakeholder-update (sibling, produced by 5); raise (sibling, produced by 3); money-summary (boundary (via venture), produced by 10); goal (boundary (via venture), produced by 9) |
| Control | requires meeting external-relationships/intake; raises public-commitment; raises set-priorities |
| Output | investor; stakeholder-update (plus handoff, decision-record) |
| Mechanism | generate:build-investor-relationships; person:build-investor-relationships; judge:build-investor-relationships |

Findings:

- input founder-agreement has no producer in any workflow
- input founder-agreement has no owner (T5)

## 12.2.1 Manage government relations

Workflow: 12-2-1-manage-government-relations.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); industry-anatomy (boundary (via venture), produced by 1); market-anatomy (boundary (via venture), produced by 0); delegation (unowned, produced by 0); founder (boundary (via venture), produced by 2); validation-team (unowned, produced by 0); knowledge-sources (unowned, produced by 0); raw-source (unowned, produced by 0) |
| Control | requires meeting external-relationships/intake; raises strategy-or-constitution; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-government-and-industry-relationships; person:manage-government-and-industry-relationships; judge:manage-government-and-industry-relationships |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input delegation has no producer in any workflow
- input validation-team has no producer in any workflow
- input knowledge-sources has no producer in any workflow
- input raw-source has no producer in any workflow
- input delegation has no owner (T5)
- input validation-team has no owner (T5)
- input knowledge-sources has no owner (T5)
- input raw-source has no owner (T5)

## 12.2.2 Manage relations with quasi-government bodies

Workflow: 12-2-2-manage-relations-with-quasi-government-bodies.

| ICOM | Contents |
|---|---|
| Input | industry-anatomy (boundary (via venture), produced by 1); market-anatomy (boundary (via venture), produced by 0); obligation (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); evidence (unowned, produced by 0); meeting (unowned, produced by 0) |
| Control | requires meeting external-relationships/intake; raises spend-money; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | person:manage-government-and-industry-relationships; generate:manage-government-and-industry-relationships; code:manage-government-and-industry-relationships; judge:manage-government-and-industry-relationships |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input evidence has no producer in any workflow
- input meeting has no producer in any workflow
- input evidence has no owner (T5)
- input meeting has no owner (T5)
- step says it writes but declares no write: respond-to-audit-inquiries: "records cannot answer, and hand the draft to the founder to send"

## 12.2.3 Manage relations with trade or industry groups

Workflow: 12-2-3-manage-relations-with-trade-or-industry-groups.

| ICOM | Contents |
|---|---|
| Input | industry-anatomy (boundary (via venture), produced by 1); market-anatomy (boundary (via venture), produced by 0); spend-register (boundary (via venture), produced by 13); deal (boundary (via venture), produced by 0); opportunity (boundary (via venture), produced by 12); customer (boundary (via venture), produced by 10); goal (boundary (via venture), produced by 9) |
| Control | requires meeting external-relationships/intake; raises spend-money; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-government-and-industry-relationships; judge:manage-government-and-industry-relationships |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input deal has no producer in any workflow

## 12.2.4 Manage lobby activities

Workflow: 12-2-4-manage-lobby-activities.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); industry-anatomy (boundary (via venture), produced by 1); publication-policy (unowned, produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting external-relationships/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | person:manage-government-and-industry-relationships; generate:manage-government-and-industry-relationships; judge; judge:manage-government-and-industry-relationships |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)

## 12.3.1 Report financial results

Workflow: 12-3-1-report-financial-results.

| ICOM | Contents |
|---|---|
| Input | board (unowned, produced by 0); ownership (boundary (via venture), produced by 1); stakeholder-update (sibling, produced by 5); money-summary (boundary (via venture), produced by 10); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); goal (boundary (via venture), produced by 9); telos (boundary (via venture), produced by 0) |
| Control | requires meeting external-relationships/intake; raises ownership-or-control; raises public-commitment; raises set-priorities |
| Output | stakeholder-update (plus handoff, decision-record) |
| Mechanism | generate:manage-relations-with-board-of-directors; person:manage-relations-with-board-of-directors; judge:manage-relations-with-board-of-directors |

Findings:

- input board has no producer in any workflow
- input telos has no producer in any workflow
- input board has no owner (T5)

## 12.3.2 Report audit findings

Workflow: 12-3-2-report-audit-findings.

| ICOM | Contents |
|---|---|
| Input | board (unowned, produced by 0); evidence (unowned, produced by 0); risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); stakeholder-update (sibling, produced by 5) |
| Control | requires meeting external-relationships/intake; raises public-commitment; raises set-priorities |
| Output | stakeholder-update (plus handoff, decision-record) |
| Mechanism | person:manage-relations-with-board-of-directors; generate:manage-relations-with-board-of-directors; judge:manage-relations-with-board-of-directors |

Findings:

- input board has no producer in any workflow
- input evidence has no producer in any workflow
- input board has no owner (T5)
- input evidence has no owner (T5)

## 12.4.1 Create ethics policies

Workflow: 12-4-1-create-ethics-policies.

| ICOM | Contents |
|---|---|
| Input | alignment (boundary (via venture), produced by 0); constraints (boundary (via venture), produced by 2); pillar (unowned, produced by 0); decision-rights (unowned, produced by 0); publication-policy (unowned, produced by 0) |
| Control | requires meeting external-relationships/intake; raises strategy-or-constitution; raises set-priorities |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:manage-legal-and-ethical-issues; person:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input alignment has no producer in any workflow
- input pillar has no producer in any workflow
- input decision-rights has no producer in any workflow
- input publication-policy has no producer in any workflow
- input pillar has no owner (T5)
- input decision-rights has no owner (T5)
- input publication-policy has no owner (T5)
- step says it writes but declares no write: name-how-a-concern-is-raised: "write the answer plainly, including that in a one"

## 12.4.2 Manage corporate governance policies

Workflow: 12-4-2-manage-corporate-governance-policies.

| ICOM | Contents |
|---|---|
| Input | decision-rights (unowned, produced by 0); delegation (unowned, produced by 0); board (unowned, produced by 0); founder-agreement (unowned, produced by 0); ownership (boundary (via venture), produced by 1); internal-terms (unowned, produced by 0); exit (boundary (via venture), produced by 0); founder (boundary (via venture), produced by 2) |
| Control | requires meeting external-relationships/intake; raises strategy-or-constitution; raises ownership-or-control; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-legal-and-ethical-issues; person:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input decision-rights has no producer in any workflow
- input delegation has no producer in any workflow
- input board has no producer in any workflow
- input founder-agreement has no producer in any workflow
- input internal-terms has no producer in any workflow
- input exit has no producer in any workflow
- input decision-rights has no owner (T5)
- input delegation has no owner (T5)
- input board has no owner (T5)
- input founder-agreement has no owner (T5)
- input internal-terms has no owner (T5)

## 12.4.3 Develop and perform preventive law programs

Workflow: 12-4-3-develop-and-perform-preventive-law-programs.

| ICOM | Contents |
|---|---|
| Input | risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); service-offer (boundary (via venture), produced by 8); engagement (boundary (via venture), produced by 9); support-case (boundary (via venture), produced by 15); marketing-message (boundary (via venture), produced by 6); marketing-content (boundary (via venture), produced by 0); customer (boundary (via venture), produced by 10) |
| Control | requires meeting external-relationships/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input marketing-content has no producer in any workflow

## 12.4.4 Ensure compliance

Workflow: 12-4-4-ensure-compliance.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); industry-anatomy (boundary (via venture), produced by 1); market-anatomy (boundary (via venture), produced by 0); evidence (unowned, produced by 0); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting external-relationships/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input evidence has no producer in any workflow
- input evidence has no owner (T5)

## 12.4.5 Manage outside counsel

Workflow: 12-4-5-manage-outside-counsel.

| ICOM | Contents |
|---|---|
| Input | risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); decision-rights (unowned, produced by 0); evidence (unowned, produced by 0) |
| Control | requires meeting external-relationships/intake; raises spend-money; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-legal-and-ethical-issues; person:manage-legal-and-ethical-issues; code:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input decision-rights has no producer in any workflow
- input evidence has no producer in any workflow
- input decision-rights has no owner (T5)
- input evidence has no owner (T5)

## 12.4.6 Protect intellectual property

Workflow: 12-4-6-protect-intellectual-property.

| ICOM | Contents |
|---|---|
| Input | marketing-brand (boundary (via venture), produced by 2); product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); ownership (boundary (via venture), produced by 1); founder-agreement (unowned, produced by 0); founder (boundary (via venture), produced by 2); validation-team (unowned, produced by 0); obligation (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0) |
| Control | requires meeting external-relationships/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | code:manage-legal-and-ethical-issues; generate:manage-legal-and-ethical-issues; person:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input product-capability has no producer in any workflow
- input founder-agreement has no producer in any workflow
- input validation-team has no producer in any workflow
- input deal has no producer in any workflow
- input founder-agreement has no owner (T5)
- input validation-team has no owner (T5)
- step says it writes but declares no write: administer-options: "record who holds it, what it covers, the window in which"

## 12.4.7 Resolve disputes and litigations

Workflow: 12-4-7-resolve-disputes-and-litigations.

| ICOM | Contents |
|---|---|
| Input | risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); deal (boundary (via venture), produced by 0); engagement (boundary (via venture), produced by 9); support-case (boundary (via venture), produced by 15); customer (boundary (via venture), produced by 10); evidence (unowned, produced by 0) |
| Control | requires meeting external-relationships/intake; raises legal-or-terms; raises spend-money; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-legal-and-ethical-issues; code:manage-legal-and-ethical-issues; person:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input evidence has no producer in any workflow
- input evidence has no owner (T5)
- step says it writes but declares no write: cost-the-options: "Set out settle, defend and do nothing with what each costs in money"

## 12.4.8 Provide legal advice/counseling

Workflow: 12-4-8-provide-legal-advice-counseling.

| ICOM | Contents |
|---|---|
| Input | obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); deal (boundary (via venture), produced by 0); decision-rights (unowned, produced by 0); internal-terms (unowned, produced by 0); publication-policy (unowned, produced by 0); service-offer (boundary (via venture), produced by 8) |
| Control | requires meeting external-relationships/intake; raises spend-money; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-legal-and-ethical-issues; judge; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input decision-rights has no producer in any workflow
- input internal-terms has no producer in any workflow
- input publication-policy has no producer in any workflow
- input decision-rights has no owner (T5)
- input internal-terms has no owner (T5)
- input publication-policy has no owner (T5)
- step says it writes but declares no write: name-the-question: "Write the question in one"

## 12.4.9 Negotiate and document agreements/contracts

Workflow: 12-4-9-negotiate-and-document-agreements-contracts.

| ICOM | Contents |
|---|---|
| Input | deal (boundary (via venture), produced by 0); service-offer (boundary (via venture), produced by 8); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); constraints (boundary (via venture), produced by 2); icp (boundary (via venture), produced by 2); publication-policy (unowned, produced by 0); decision-rights (unowned, produced by 0); customer (boundary (via venture), produced by 10) |
| Control | requires meeting external-relationships/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-legal-and-ethical-issues; person:manage-legal-and-ethical-issues; judge:manage-legal-and-ethical-issues |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input deal has no producer in any workflow
- input publication-policy has no producer in any workflow
- input decision-rights has no producer in any workflow
- input publication-policy has no owner (T5)
- input decision-rights has no owner (T5)
- step says it writes but declares no write: read-the-draft-against-the-records: "record the venture already holds, a price in the offers"

## 12.5.1 Manage community relations

Workflow: 12-5-1-manage-community-relations.

| ICOM | Contents |
|---|---|
| Input | publication-policy (unowned, produced by 0); publications (unowned, produced by 0); marketing-message (boundary (via venture), produced by 6); customer (boundary (via venture), produced by 10); support-case (boundary (via venture), produced by 15); icp (boundary (via venture), produced by 2); goal (boundary (via venture), produced by 9) |
| Control | requires meeting external-relationships/intake; raises set-priorities; raises public-commitment |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-public-relations-program; judge:manage-public-relations-program |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input publication-policy has no producer in any workflow
- input publications has no producer in any workflow
- input publication-policy has no owner (T5)
- input publications has no owner (T5)

## 12.5.2 Manage media relations

Workflow: 12-5-2-manage-media-relations.

| ICOM | Contents |
|---|---|
| Input | market-anatomy (boundary (via venture), produced by 0); industry-anatomy (boundary (via venture), produced by 1); competitor (boundary (via venture), produced by 3); publication-policy (unowned, produced by 0); publications (unowned, produced by 0); marketing-message (boundary (via venture), produced by 6); raise (sibling, produced by 3); product (boundary (via venture), produced by 9) |
| Control | requires meeting external-relationships/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-public-relations-program; person:manage-public-relations-program; judge:manage-public-relations-program |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publications has no producer in any workflow
- input publication-policy has no owner (T5)
- input publications has no owner (T5)
- step says it writes but declares no write: write-the-answers-before-the-call: "Write the answer to each"

## 12.5.3 Promote political stability

Workflow: 12-5-3-promote-political-stability.

| ICOM | Contents |
|---|---|
| Input | market-anatomy (boundary (via venture), produced by 0); customer (boundary (via venture), produced by 10); validation-team (unowned, produced by 0); supplier (boundary (via venture), produced by 15); risk (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); publication-policy (unowned, produced by 0) |
| Control | requires meeting external-relationships/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-public-relations-program; judge:manage-public-relations-program |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input validation-team has no producer in any workflow
- input publication-policy has no producer in any workflow
- input validation-team has no owner (T5)
- input publication-policy has no owner (T5)

## 12.5.4 Create press releases

Workflow: 12-5-4-create-press-releases.

| ICOM | Contents |
|---|---|
| Input | publication-policy (unowned, produced by 0); marketing-brand (boundary (via venture), produced by 2); marketing-message (boundary (via venture), produced by 6); product (boundary (via venture), produced by 9); money-summary (boundary (via venture), produced by 10); raise (sibling, produced by 3); customer (boundary (via venture), produced by 10) |
| Control | requires meeting external-relationships/intake; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:manage-public-relations-program; person:manage-public-relations-program; judge:manage-public-relations-program |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)

## 12.5.5 Issue press releases

Workflow: 12-5-5-issue-press-releases.

| ICOM | Contents |
|---|---|
| Input | publication-policy (unowned, produced by 0); publications (unowned, produced by 0); marketing-content (boundary (via venture), produced by 0); site-presence (unowned, produced by 0) |
| Control | requires meeting external-relationships/intake; raises spend-money; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | judge:manage-public-relations-program; person:manage-public-relations-program; generate:manage-public-relations-program |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input publication-policy has no producer in any workflow
- input publications has no producer in any workflow
- input marketing-content has no producer in any workflow
- input site-presence has no producer in any workflow
- input publication-policy has no owner (T5)
- input publications has no owner (T5)
- input site-presence has no owner (T5)

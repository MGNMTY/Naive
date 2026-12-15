# assets: element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 10.1.1 Develop property strategy and long term vision

Workflow: 10-1-1-develop-property-strategy-and-long-term-vision.

| ICOM | Contents |
|---|---|
| Input | people (boundary (via venture), produced by 9); team-plan (boundary (via venture), produced by 0); lease (sibling, produced by 4); fixed-asset (sibling, produced by 15); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting assets/intake; raises spend-money; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:plan-and-acquire-assets; code:plan-and-acquire-assets; person:plan-and-acquire-assets; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input team-plan has no producer in any workflow
- input telos has no producer in any workflow
- step says it writes but declares no write: confirm-alignment: "write what they require of a place of work (how many people, in which"

## 10.1.2 Plan facility

Workflow: 10-1-2-plan-facility.

| ICOM | Contents |
|---|---|
| Input | people (boundary (via venture), produced by 9); team-plan (boundary (via venture), produced by 0); lease (sibling, produced by 4); fixed-asset (sibling, produced by 15); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); risk (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises spend-money; raises legal-or-terms; raises set-priorities |
| Output | lease (plus decision-record) |
| Mechanism | generate:plan-and-acquire-assets; person:plan-and-acquire-assets; code:plan-and-acquire-assets; judge; generate |

Findings:

- input team-plan has no producer in any workflow

## 10.1.3 Provide workspace and facilities

Workflow: 10-1-3-provide-workspace-and-facilities.

| ICOM | Contents |
|---|---|
| Input | people (boundary (via venture), produced by 9); lease (sibling, produced by 4); fixed-asset (sibling, produced by 15); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10) |
| Control | requires meeting assets/intake; raises spend-money; raises cancel-or-downgrade; raises legal-or-terms |
| Output | lease; fixed-asset (plus decision-record) |
| Mechanism | generate:plan-and-acquire-assets; judge; person |

## 10.1.4 Manage facilities operations

Workflow: 10-1-4-manage-facilities-operations.

| ICOM | Contents |
|---|---|
| Input | people (boundary (via venture), produced by 9); validation-team (unowned, produced by 0); fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises set-priorities |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:plan-and-acquire-assets; judge:plan-and-acquire-assets; judge; generate |

Findings:

- input validation-team has no producer in any workflow
- input validation-team has no owner (T5)

## 10.2.1 Manage capital program for assets

Workflow: 10-2-1-manage-capital-program-for-assets.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); goal (boundary (via venture), produced by 9); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting assets/intake; raises set-priorities; raises spend-money; raises legal-or-terms |
| Output | **none of its own** (plus decision-record) |
| Mechanism | person:design-and-construct-assets; generate:design-and-construct-assets; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input team-plan has no producer in any workflow

## 10.2.2 Design and plan asset construction

Workflow: 10-2-2-design-and-plan-asset-construction.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); risk (boundary (via venture), produced by 13); supplier (boundary (via venture), produced by 15); product (boundary (via venture), produced by 9) |
| Control | requires meeting assets/intake; raises legal-or-terms; raises spend-money |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:design-and-construct-assets; person:design-and-construct-assets; code:design-and-construct-assets; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 10.2.3 Schedule and perform construction work

Workflow: 10-2-3-schedule-and-perform-construction-work.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); supplier (boundary (via venture), produced by 15); purchase-order (boundary (via venture), produced by 7); people (boundary (via venture), produced by 9) |
| Control | requires meeting assets/intake; raises spend-money; raises irreversible-data-change |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:design-and-construct-assets; code:design-and-construct-assets; person:design-and-construct-assets; judge; generate |

## 10.2.4 Manage asset construction

Workflow: 10-2-4-manage-asset-construction.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13); risk (boundary (via venture), produced by 13); people (boundary (via venture), produced by 9) |
| Control | requires meeting assets/intake; raises spend-money; raises legal-or-terms |
| Output | fixed-asset (plus decision-record) |
| Mechanism | judge:design-and-construct-assets; generate:design-and-construct-assets; person:design-and-construct-assets; judge; generate |

## 10.3.1 Plan asset maintenance

Workflow: 10-3-1-plan-asset-maintenance.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); people (boundary (via venture), produced by 9); supplier (boundary (via venture), produced by 15) |
| Control | requires meeting assets/intake; raises set-priorities; raises spend-money |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:maintain-assets; judge; generate |

Findings:

- step says it writes but declares no write: create-work-plans: "Write the work plan for each task (the steps in order"

## 10.3.2 Manage asset maintenance

Workflow: 10-3-2-manage-asset-maintenance.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); people (boundary (via venture), produced by 9); supplier (boundary (via venture), produced by 15) |
| Control | requires meeting assets/intake; raises spend-money; raises set-priorities; raises cancel-or-downgrade |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:maintain-assets; judge:maintain-assets; person:maintain-assets; judge; generate |

Findings:

- step says it writes but declares no write: define-maintenance-performance-targets: "records, and ask the founder which ones to set"

## 10.3.3 Perform asset maintenance

Workflow: 10-3-3-perform-asset-maintenance.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13); people (boundary (via venture), produced by 9); supplier (boundary (via venture), produced by 15) |
| Control | requires meeting assets/intake; raises spend-money; raises set-priorities |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:maintain-assets; judge; generate |

## 10.4.1 Develop exit strategy

Workflow: 10-4-1-develop-exit-strategy.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); people (boundary (via venture), produced by 9) |
| Control | requires meeting assets/intake; raises spend-money; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | judge:manage-asset-end-of-life; generate:manage-asset-end-of-life; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 10.4.2 Decommission productive assets

Workflow: 10-4-2-decommission-productive-assets.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13); people (boundary (via venture), produced by 9); connection (boundary (via venture), produced by 36) |
| Control | requires meeting assets/intake; raises irreversible-data-change; raises cancel-or-downgrade |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:manage-asset-end-of-life; person:manage-asset-end-of-life; judge; generate |

## 10.4.3 Perform sale or trade

Workflow: 10-4-3-perform-sale-or-trade.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises ownership-or-control; raises irreversible-data-change |
| Output | fixed-asset (plus decision-record) |
| Mechanism | code:manage-asset-end-of-life; person:manage-asset-end-of-life; generate:manage-asset-end-of-life; judge; person |

Findings:

- step says it writes but declares no write: feed-decisions-write: "record to the decision that approved the sale, and raise to the founder"

## 10.4.4 Manage take-back centers

Workflow: 10-4-4-manage-take-back-centers.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); product (boundary (via venture), produced by 9); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises legal-or-terms; raises set-priorities |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:manage-asset-end-of-life; person:manage-asset-end-of-life; judge; generate |

## 10.4.5 Dismantle assets

Workflow: 10-4-5-dismantle-assets.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); spend-register (boundary (via venture), produced by 13); risk (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises irreversible-data-change; raises legal-or-terms |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:manage-asset-end-of-life; person:manage-asset-end-of-life; judge; person |

## 10.4.6 Track parts

Workflow: 10-4-6-track-parts.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); spend-register (boundary (via venture), produced by 13); supplier (boundary (via venture), produced by 15); purchase-order (boundary (via venture), produced by 7) |
| Control | requires meeting assets/intake; raises set-priorities; raises spend-money |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:manage-asset-end-of-life; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 10.4.7 Recycle parts

Workflow: 10-4-7-recycle-parts.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13); risk (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises irreversible-data-change; raises spend-money |
| Output | fixed-asset (plus decision-record) |
| Mechanism | generate:manage-asset-end-of-life; person:manage-asset-end-of-life; judge; generate |

## 10.4.8 Ship hazardous material

Workflow: 10-4-8-ship-hazardous-material.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); risk (boundary (via venture), produced by 13); supplier (boundary (via venture), produced by 15); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises legal-or-terms; raises spend-money |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:manage-asset-end-of-life; person:manage-asset-end-of-life; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)

## 10.4.9 Provide government reporting

Workflow: 10-4-9-provide-government-reporting.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); spend-register (boundary (via venture), produced by 13); risk (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:manage-asset-end-of-life; generate:manage-asset-end-of-life; judge; person:manage-asset-end-of-life; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- step says it writes but declares no write: draft-the-return: "record holds so the founder is not asked to guess"

## 10.4.10 Perform abandonment

Workflow: 10-4-10-perform-abandonment.

| ICOM | Contents |
|---|---|
| Input | lease (sibling, produced by 4); fixed-asset (sibling, produced by 15); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); people (boundary (via venture), produced by 9) |
| Control | requires meeting assets/intake; raises spend-money; raises legal-or-terms |
| Output | fixed-asset; lease (plus decision-record) |
| Mechanism | generate:manage-asset-end-of-life; person:manage-asset-end-of-life; judge; person |

## 10.4.11 Perform waste and hazardous goods management

Workflow: 10-4-11-perform-waste-and-hazardous-goods-management.

| ICOM | Contents |
|---|---|
| Input | fixed-asset (sibling, produced by 15); lease (sibling, produced by 4); risk (boundary (via venture), produced by 13); people (boundary (via venture), produced by 9); supplier (boundary (via venture), produced by 15); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting assets/intake; raises spend-money; raises legal-or-terms; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:manage-asset-end-of-life; generate:manage-asset-end-of-life; person:manage-asset-end-of-life; judge; generate |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- step says it writes but declares no write: maintain-awareness-of-requirements: "write in plain"
- step says it writes but declares no write: manage-disposition-and-disposal: "record what left, when, how much, to whom"

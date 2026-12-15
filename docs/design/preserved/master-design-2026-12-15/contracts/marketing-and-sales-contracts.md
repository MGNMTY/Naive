# Marketing and sales (APQC 3.0): element contracts as the code declares them today

Generated 2026-12-14 from naive main `c45ceaf` by `contracts.ts`; same reading rules as [strategy-contracts.md](strategy-contracts.md).

## 3.1.1 Perform customer and market intelligence analysis

Workflow: 3-1-1-perform-customer-and-market-intelligence-analysis.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); validation-problem (boundary (via venture), produced by 2); goal (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0); industry-anatomy (boundary (via venture), produced by 1); competitor (boundary (via venture), produced by 3); validation-interview (boundary (via venture), produced by 1); product (boundary (via venture), produced by 9); customer (sibling, produced by 10); opportunity (sibling, produced by 12); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting marketing-and-sales/intake; raises defer-or-route; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:understand-markets-customers-and-capabilities; code:understand-markets-customers-and-capabilities; judge:understand-markets-customers-and-capabilities |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow

## 3.1.2 Evaluate and prioritize market opportunities

Workflow: 3-1-2-evaluate-and-prioritize-market-opportunities.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0); industry-anatomy (boundary (via venture), produced by 1); product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); team-plan (boundary (via venture), produced by 0); validation-interview (boundary (via venture), produced by 1); validation-go-to-market (boundary (via venture), produced by 0); opportunity (sibling, produced by 12) |
| Control | requires meeting marketing-and-sales/intake; raises strategy-or-constitution; raises public-commitment; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:understand-markets-customers-and-capabilities; code:understand-markets-customers-and-capabilities; person:understand-markets-customers-and-capabilities; judge:understand-markets-customers-and-capabilities |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input product-capability has no producer in any workflow
- input team-plan has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- step says it writes but declares no write: determine-target-segments: "write the ranking and the ICP profile each segment belongs to on "

## 3.2.1 Define offering and customer value proposition

Workflow: 3-2-1-define-offering-and-customer-value-proposition.

| ICOM | Contents |
|---|---|
| Input | venture-core (boundary (via venture), produced by 0); icp (boundary (via venture), produced by 2); validation-problem (boundary (via venture), produced by 2); product (boundary (via venture), produced by 9); competitor (boundary (via venture), produced by 3); market-anatomy (sibling, produced by 0); marketing-message (sibling, produced by 6); marketing-brand (sibling, produced by 2); validation-interview (boundary (via venture), produced by 1); publication-policy (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises set-priorities |
| Output | marketing-message (plus decision-record, handoff) |
| Mechanism | generate:develop-marketing-strategy; judge; judge:develop-marketing-strategy |

Findings:

- input venture-core has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)
- step says it writes but declares no write: feed-decisions-write: "records cited, and write the one they choose; raise to the growth"

## 3.2.2 Develop and manage brands

Workflow: 3-2-2-develop-and-manage-brands.

| ICOM | Contents |
|---|---|
| Input | venture-core (boundary (via venture), produced by 0); icp (boundary (via venture), produced by 2); market-anatomy (sibling, produced by 0); marketing-brand (sibling, produced by 2); marketing-design-system (sibling, produced by 0); marketing-message (sibling, produced by 6); marketing-sitemap (sibling, produced by 0); site-presence (unowned, produced by 0); publication-policy (unowned, produced by 0); competitor (boundary (via venture), produced by 3) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises set-priorities |
| Output | marketing-brand (plus handoff, decision-record) |
| Mechanism | generate:develop-marketing-strategy; judge; judge:develop-marketing-strategy |

Findings:

- input venture-core has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input marketing-design-system has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input site-presence has no producer in any workflow
- input publication-policy has no producer in any workflow
- input site-presence has no owner (T5)
- input publication-policy has no owner (T5)
- step says it writes but declares no write: conduct-brand-level-social-sentiment-analysis: "record each with its link and the date you read it; never reply to any"
- step says it writes but declares no write: develop-marketing-strategy-for-new-and-existing-brands: "Write in the design system which audiences the brand must speak to now"

## 3.2.3 Define pricing strategy

Workflow: 3-2-3-define-pricing-strategy.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); product (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0); validation-pricing (boundary (via venture), produced by 1); competitor (boundary (via venture), produced by 3); customer (sibling, produced by 10); opportunity (sibling, produced by 12); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); money-account (boundary (via venture), produced by 13) |
| Control | requires meeting marketing-and-sales/intake; raises strategy-or-constitution; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | code:develop-marketing-strategy; generate:develop-marketing-strategy; judge; person:develop-marketing-strategy; judge:develop-marketing-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow

## 3.2.4 Define and manage channel strategy

Workflow: 3-2-4-define-and-manage-channel-strategy.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); constraints (boundary (via venture), produced by 2); market-anatomy (sibling, produced by 0); customer (sibling, produced by 10); opportunity (sibling, produced by 12); validation-go-to-market (boundary (via venture), produced by 0); marketing-sitemap (sibling, produced by 0); marketing-message (sibling, produced by 6); publication-policy (unowned, produced by 0); budget (boundary (via venture), produced by 10); team-plan (boundary (via venture), produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities; raises defer-or-route |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-marketing-strategy; judge; person:develop-marketing-strategy; judge:develop-marketing-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input publication-policy has no producer in any workflow
- input team-plan has no producer in any workflow
- input publication-policy has no owner (T5)
- step says it writes but declares no write: define-and-manage-channel-store-format-strategy: "record the listing or page in the sitemap"

## 3.2.5 Analyze and manage channel performance

Workflow: 3-2-5-analyze-and-manage-channel-performance.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); opportunity (sibling, produced by 12); customer (sibling, produced by 10); market-anatomy (sibling, produced by 0); marketing-sitemap (sibling, produced by 0); site-presence (unowned, produced by 0); time-box (unowned, produced by 0); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-marketing-strategy; code:develop-marketing-strategy; judge:develop-marketing-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input site-presence has no producer in any workflow
- input time-box has no producer in any workflow
- input site-presence has no owner (T5)
- input time-box has no owner (T5)
- step says it writes but declares no write: establish-channel-specific-measures-and-targets: "Write for each channel in use"

## 3.2.6 Develop marketing communication strategy

Workflow: 3-2-6-develop-marketing-communication-strategy.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); marketing-brand (sibling, produced by 2); marketing-message (sibling, produced by 6); publish-terms (sibling, produced by 0); marketing-sitemap (sibling, produced by 0); publication-policy (unowned, produced by 0); internal-terms (unowned, produced by 0); customer (sibling, produced by 10); opportunity (sibling, produced by 12); time-box (unowned, produced by 0); team-plan (boundary (via venture), produced by 0); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities; raises public-commitment |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-marketing-strategy; judge; judge:develop-marketing-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input publish-terms has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input publication-policy has no producer in any workflow
- input internal-terms has no producer in any workflow
- input time-box has no producer in any workflow
- input team-plan has no producer in any workflow
- input publication-policy has no owner (T5)
- input internal-terms has no owner (T5)
- input time-box has no owner (T5)
- step says it writes but declares no write: develop-customer-communication-calendar: "records whose words it would use, and propose to the founder"

## 3.2.7 Design and manage customer loyalty program

Workflow: 3-2-7-design-and-manage-customer-loyalty-program.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); customer (sibling, produced by 10); opportunity (sibling, produced by 12); product (boundary (via venture), produced by 9); validation-product-market-fit (boundary (via venture), produced by 0); support-case (boundary (via venture), produced by 15); spend-register (boundary (via venture), produced by 13); marketing-message (sibling, produced by 6); publication-policy (unowned, produced by 0); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises set-priorities; raises strategy-or-constitution |
| Output | customer (plus handoff, decision-record) |
| Mechanism | generate:develop-marketing-strategy; person:develop-marketing-strategy; code:develop-marketing-strategy; judge:develop-marketing-strategy |

Findings:

- input validation-product-market-fit has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)
- step says it writes but declares no write: monitor-customer-loyalty-program-benefits-to-the-enterprise-and-the-customer: "records and what it returned in retained"
- step says it writes but declares no write: feed-decisions-write: "records, put that to the founder"

## 3.3.1 Establish goals, objectives, and measures for products/services by channel/segment

Workflow: 3-3-1-establish-goals-objectives-and-measures-for.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); product (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0); icp (boundary (via venture), produced by 2); customer (sibling, produced by 10); opportunity (sibling, produced by 12); marketing-sitemap (sibling, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises defer-or-route |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:develop-and-manage-marketing-plans; person:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- step says it writes but declares no write: feed-decisions-write: "record, and add to the decision"

## 3.3.2 Establish marketing budgets

Workflow: 3-3-2-establish-marketing-budgets.

| ICOM | Contents |
|---|---|
| Input | goal (boundary (via venture), produced by 9); telos (boundary (via venture), produced by 0); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13); money-account (boundary (via venture), produced by 13); opportunity (sibling, produced by 12); customer (sibling, produced by 10); market-anatomy (sibling, produced by 0); marketing-sitemap (sibling, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises spend-money |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- step says it writes but declares no write: create-marketing-budget: "records say is available, and open a handoff to finance to put it in the books"
- step says it writes but declares no write: determine-projected-roi-for-marketing-investment: "write the return it is expected to produce"

## 3.3.3 Develop and manage pricing

Workflow: 3-3-3-develop-and-manage-pricing.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); validation-pricing (boundary (via venture), produced by 1); market-anatomy (sibling, produced by 0); competitor (boundary (via venture), produced by 3); customer (sibling, produced by 10); opportunity (sibling, produced by 12); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); money-account (boundary (via venture), produced by 13); service-offer (boundary (via venture), produced by 8); marketing-message (sibling, produced by 6); obligation (boundary (via venture), produced by 10); publication-policy (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises strategy-or-constitution; raises defer-or-route; raises set-priorities |
| Output | marketing-message (plus decision-record, handoff) |
| Mechanism | generate:develop-and-manage-marketing-plans; judge; code:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

Findings:

- input market-anatomy has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)

## 3.3.4 Develop and manage promotional activities

Workflow: 3-3-4-develop-and-manage-promotional-activities.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); goal (boundary (via venture), produced by 9); customer (sibling, produced by 10); opportunity (sibling, produced by 12); market-anatomy (sibling, produced by 0); marketing-brand (sibling, produced by 2); marketing-message (sibling, produced by 6); publish-terms (sibling, produced by 0); marketing-sitemap (sibling, produced by 0); publication-policy (unowned, produced by 0); time-box (unowned, produced by 0); budget (boundary (via venture), produced by 10); spend-register (boundary (via venture), produced by 13) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises spend-money; raises set-priorities |
| Output | marketing-message; opportunity (plus decision-record) |
| Mechanism | generate:develop-and-manage-marketing-plans; judge; code:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

Findings:

- input market-anatomy has no producer in any workflow
- input publish-terms has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input publication-policy has no producer in any workflow
- input time-box has no producer in any workflow
- input publication-policy has no owner (T5)
- input time-box has no owner (T5)
- step says it writes but declares no write: define-promotional-concepts-and-objectives: "Write what the promotion is for in one"
- step says it writes but declares no write: execute-promotional-activities: "write afterwards what actually went out, to whom"

## 3.3.5 Track customer management measures

Workflow: 3-3-5-track-customer-management-measures.

| ICOM | Contents |
|---|---|
| Input | customer (sibling, produced by 10); opportunity (sibling, produced by 12); money-account (boundary (via venture), produced by 13); spend-register (boundary (via venture), produced by 13); product (boundary (via venture), produced by 9); support-case (boundary (via venture), produced by 15); validation-product-market-fit (boundary (via venture), produced by 0); icp (boundary (via venture), produced by 2); market-anatomy (sibling, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities; raises strategy-or-constitution |
| Output | customer (plus decision-record) |
| Mechanism | generate:develop-and-manage-marketing-plans; code:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

Findings:

- input validation-product-market-fit has no producer in any workflow
- input market-anatomy has no producer in any workflow

## 3.3.6 Analyze and respond to customer insight

Workflow: 3-3-6-analyze-and-respond-to-customer-insight.

| ICOM | Contents |
|---|---|
| Input | customer (sibling, produced by 10); opportunity (sibling, produced by 12); support-case (boundary (via venture), produced by 15); product (boundary (via venture), produced by 9); site-presence (unowned, produced by 0); marketing-sitemap (sibling, produced by 0); marketing-message (sibling, produced by 6); publication-policy (unowned, produced by 0); validation-feedback (boundary (via venture), produced by 1); icp (boundary (via venture), produced by 2) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises defer-or-route; raises set-priorities |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-marketing-plans; code:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input site-presence has no producer in any workflow
- input marketing-sitemap has no producer in any workflow
- input publication-policy has no producer in any workflow
- input site-presence has no owner (T5)
- input publication-policy has no owner (T5)
- step says it writes but declares no write: analyze-customer-website-activity: "records, count for each page the visits, the people who went on to the next"

## 3.3.7 Develop and manage packaging strategy

Workflow: 3-3-7-develop-and-manage-packaging-strategy.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); service-offer (boundary (via venture), produced by 8); validation-pricing (boundary (via venture), produced by 1); icp (boundary (via venture), produced by 2); customer (sibling, produced by 10); opportunity (sibling, produced by 12); marketing-message (sibling, produced by 6); marketing-brand (sibling, produced by 2); competitor (boundary (via venture), produced by 3); support-case (boundary (via venture), produced by 15) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises set-priorities; raises strategy-or-constitution |
| Output | marketing-message (plus decision-record) |
| Mechanism | generate:develop-and-manage-marketing-plans; code:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

## 3.3.8 Develop go-to-market strategy

Workflow: 3-3-8-develop-go-to-market-strategy.

| ICOM | Contents |
|---|---|
| Input | venture-core (boundary (via venture), produced by 0); icp (boundary (via venture), produced by 2); validation-problem (boundary (via venture), produced by 2); telos (boundary (via venture), produced by 0); product (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0); validation-go-to-market (boundary (via venture), produced by 0); validation-pricing (boundary (via venture), produced by 1); validation-product-market-fit (boundary (via venture), produced by 0); competitor (boundary (via venture), produced by 3); opportunity (sibling, produced by 12); customer (sibling, produced by 10) |
| Control | requires meeting marketing-and-sales/intake; raises strategy-or-constitution; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | generate:develop-and-manage-marketing-plans; judge; person:develop-and-manage-marketing-plans; judge:develop-and-manage-marketing-plans |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input venture-core has no producer in any workflow
- input telos has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input validation-product-market-fit has no producer in any workflow
- step says it writes but declares no write: ask-the-founder-what-only-they-decide: "records cannot settle, what to sell"

## 3.3.9 Manage product marketing material

Workflow: 3-3-9-manage-product-marketing-material.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); marketing-sitemap (sibling, produced by 0); marketing-message (sibling, produced by 6); marketing-content (sibling, produced by 0); marketing-brand (sibling, produced by 2); publish-terms (sibling, produced by 0); public-assets (unowned, produced by 0); publication-policy (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises set-priorities |
| Output | marketing-message (plus decision-record) |
| Mechanism | judge:develop-and-manage-marketing-plans; generate:develop-and-manage-marketing-plans; judge |

Findings:

- input marketing-sitemap has no producer in any workflow
- input marketing-content has no producer in any workflow
- input publish-terms has no producer in any workflow
- input public-assets has no producer in any workflow
- input publication-policy has no producer in any workflow
- input public-assets has no owner (T5)
- input publication-policy has no owner (T5)

## 3.4.1 Develop sales forecast

Workflow: 3-4-1-develop-sales-forecast.

| ICOM | Contents |
|---|---|
| Input | opportunity (sibling, produced by 12); customer (sibling, produced by 10); money-account (boundary (via venture), produced by 13); product (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0); goal (boundary (via venture), produced by 9); time-box (unowned, produced by 0); budget (boundary (via venture), produced by 10) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:develop-sales-strategy; generate:develop-sales-strategy; judge:develop-sales-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input time-box has no producer in any workflow
- input time-box has no owner (T5)

## 3.4.2 Develop sales partner/alliance relationships

Workflow: 3-4-2-develop-sales-partner-alliance-relationships.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); market-anatomy (sibling, produced by 0); customer (sibling, produced by 10); opportunity (sibling, produced by 12); product (boundary (via venture), produced by 9); competitor (boundary (via venture), produced by 3); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); publication-policy (unowned, produced by 0); people (boundary (via venture), produced by 9) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities; raises spend-money; raises legal-or-terms; raises public-commitment |
| Output | opportunity (plus decision-record) |
| Mechanism | generate:develop-sales-strategy; person:develop-sales-strategy; judge:develop-sales-strategy |

Findings:

- input market-anatomy has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)
- step says it writes but declares no write: design-alliance-programs-and-methods-for-selecting-and-managing-relationships: "Write what the venture would offer a partner, what it would ask in return"
- step says it writes but declares no write: develop-partner-and-alliance-management-strategies: "Write how each live partner is kept, who speaks to it "
- step says it writes but declares no write: establish-partner-and-alliance-agreements: "record, what each side may say in public"

## 3.4.3 Establish overall sales budgets

Workflow: 3-4-3-establish-overall-sales-budgets.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); opportunity (sibling, produced by 12); customer (sibling, produced by 10); money-account (boundary (via venture), produced by 13); spend-register (boundary (via venture), produced by 13); budget (boundary (via venture), produced by 10); market-anatomy (sibling, produced by 0); service-offer (boundary (via venture), produced by 8); team-plan (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9) |
| Control | requires meeting marketing-and-sales/intake; raises spend-money |
| Output | **none of its own** (plus handoff, decision-record) |
| Mechanism | generate:develop-sales-strategy; code:develop-sales-strategy; judge:develop-sales-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input market-anatomy has no producer in any workflow
- input team-plan has no producer in any workflow

## 3.4.4 Establish sales goals and measures

Workflow: 3-4-4-establish-sales-goals-and-measures.

| ICOM | Contents |
|---|---|
| Input | telos (boundary (via venture), produced by 0); goal (boundary (via venture), produced by 9); opportunity (sibling, produced by 12); customer (sibling, produced by 10); product (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises defer-or-route; raises set-priorities |
| Output | **none of its own** (plus decision-record, handoff) |
| Mechanism | generate:develop-sales-strategy; person:develop-sales-strategy; judge:develop-sales-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input telos has no producer in any workflow
- input market-anatomy has no producer in any workflow

## 3.4.5 Establish customer management measures

Workflow: 3-4-5-establish-customer-management-measures.

| ICOM | Contents |
|---|---|
| Input | customer (sibling, produced by 10); opportunity (sibling, produced by 12); support-case (boundary (via venture), produced by 15); product (boundary (via venture), produced by 9); money-account (boundary (via venture), produced by 13); validation-product-market-fit (boundary (via venture), produced by 0); icp (boundary (via venture), produced by 2) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities |
| Output | **none of its own** (plus decision-record) |
| Mechanism | code:develop-sales-strategy; generate:develop-sales-strategy; person:develop-sales-strategy; judge:develop-sales-strategy |

Findings:

- produces no record of its own (only decisions/handoffs or nothing)
- input validation-product-market-fit has no producer in any workflow

## 3.5.1 Manage leads/opportunities

Workflow: 3-5-1-manage-leads-opportunities.

| ICOM | Contents |
|---|---|
| Input | icp (boundary (via venture), produced by 2); telos (boundary (via venture), produced by 0); opportunity (sibling, produced by 12); customer (sibling, produced by 10); account (unowned, produced by 0); market-anatomy (sibling, produced by 0); product (boundary (via venture), produced by 9); competitor (boundary (via venture), produced by 3); validation-go-to-market (boundary (via venture), produced by 0); publication-policy (unowned, produced by 0); time-box (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises domain-fact; raises set-priorities; raises public-commitment; raises defer-or-route |
| Output | opportunity (plus decision-record, handoff) |
| Mechanism | generate:develop-and-manage-sales-plans; code:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans; person:develop-and-manage-sales-plans |

Findings:

- input telos has no producer in any workflow
- input account has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input validation-go-to-market has no producer in any workflow
- input publication-policy has no producer in any workflow
- input time-box has no producer in any workflow
- input account has no owner (T5)
- input publication-policy has no owner (T5)
- input time-box has no owner (T5)
- step says it writes but declares no write: identify-potential-customers: "write no contact details into any record"
- step says it writes but declares no write: determine-sales-resource-allocation: "records show are available, and recommend to the growth"

## 3.5.2 Manage customers and accounts

Workflow: 3-5-2-manage-customers-and-accounts.

| ICOM | Contents |
|---|---|
| Input | customer (sibling, produced by 10); opportunity (sibling, produced by 12); account (unowned, produced by 0); support-case (boundary (via venture), produced by 15); money-account (boundary (via venture), produced by 13); product (boundary (via venture), produced by 9); engagement (boundary (via venture), produced by 9); icp (boundary (via venture), produced by 2); where-used (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities; raises defer-or-route; raises public-commitment; raises irreversible-data-change |
| Output | customer; opportunity (plus handoff, decision-record) |
| Mechanism | person:develop-and-manage-sales-plans; generate:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans |

Findings:

- input account has no producer in any workflow
- input where-used has no producer in any workflow
- input account has no owner (T5)
- input where-used has no owner (T5)

## 3.5.3 Develop and manage sales proposals, bids, and quotes

Workflow: 3-5-3-develop-and-manage-sales-proposals-bids-and-quotes.

| ICOM | Contents |
|---|---|
| Input | opportunity (sibling, produced by 12); customer (sibling, produced by 10); product (boundary (via venture), produced by 9); product-capability (boundary (via venture), produced by 0); service-offer (boundary (via venture), produced by 8); validation-pricing (boundary (via venture), produced by 1); competitor (boundary (via venture), produced by 3); market-anatomy (sibling, produced by 0); spend-register (boundary (via venture), produced by 13); money-account (boundary (via venture), produced by 13); team-plan (boundary (via venture), produced by 0); obligation (boundary (via venture), produced by 10); risk (boundary (via venture), produced by 13); goal (boundary (via venture), produced by 9); publication-policy (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities; raises defer-or-route; raises legal-or-terms; raises public-commitment; raises domain-fact |
| Output | opportunity; customer (plus decision-record, handoff) |
| Mechanism | generate:develop-and-manage-sales-plans; person:develop-and-manage-sales-plans; code:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans; judge |

Findings:

- input product-capability has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input team-plan has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)
- step says it writes but declares no write: refine-customer-requirements: "Write each requirement the buyer stated in their"
- step says it writes but declares no write: understand-customer-business-and-requirements: "Write what the buyer is actually trying to achieve"
- step says it writes but declares no write: revise-bid-proposal-quote: "Write what the buyer asked to change"

## 3.5.4 Manage sales orders

Workflow: 3-5-4-manage-sales-orders.

| ICOM | Contents |
|---|---|
| Input | opportunity (sibling, produced by 12); customer (sibling, produced by 10); product (boundary (via venture), produced by 9); service-offer (boundary (via venture), produced by 8); engagement (boundary (via venture), produced by 9); purchase-order (boundary (via venture), produced by 7); support-case (boundary (via venture), produced by 15); money-account (boundary (via venture), produced by 13); obligation (boundary (via venture), produced by 10); publication-policy (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises domain-fact; raises defer-or-route; raises public-commitment; raises set-priorities |
| Output | opportunity; customer (plus decision-record, handoff) |
| Mechanism | generate:develop-and-manage-sales-plans; judge; code:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans |

Findings:

- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)

## 3.5.5 Manage sales partners and alliances

Workflow: 3-5-5-manage-sales-partners-and-alliances.

| ICOM | Contents |
|---|---|
| Input | customer (sibling, produced by 10); opportunity (sibling, produced by 12); product (boundary (via venture), produced by 9); marketing-message (sibling, produced by 6); marketing-brand (sibling, produced by 2); publish-terms (sibling, produced by 0); publication-policy (unowned, produced by 0); obligation (boundary (via venture), produced by 10); money-account (boundary (via venture), produced by 13) |
| Control | requires meeting marketing-and-sales/intake; raises public-commitment; raises set-priorities |
| Output | customer (plus decision-record) |
| Mechanism | generate:develop-and-manage-sales-plans; code:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans |

Findings:

- input publish-terms has no producer in any workflow
- input publication-policy has no producer in any workflow
- input publication-policy has no owner (T5)

## 3.5.6 Perform sales at physical outlets

Workflow: 3-5-6-perform-sales-at-physical-outlets.

| ICOM | Contents |
|---|---|
| Input | product (boundary (via venture), produced by 9); opportunity (sibling, produced by 12); customer (sibling, produced by 10); money-account (boundary (via venture), produced by 13); marketing-message (sibling, produced by 6); marketing-brand (sibling, produced by 2); validation-pricing (boundary (via venture), produced by 1); obligation (boundary (via venture), produced by 10) |
| Control | requires meeting marketing-and-sales/intake; raises domain-fact; raises public-commitment; raises set-priorities |
| Output | opportunity; customer (plus decision-record) |
| Mechanism | generate:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans |

## 3.5.7 Perform field sales

Workflow: 3-5-7-perform-field-sales.

| ICOM | Contents |
|---|---|
| Input | opportunity (sibling, produced by 12); customer (sibling, produced by 10); account (unowned, produced by 0); icp (boundary (via venture), produced by 2); product (boundary (via venture), produced by 9); market-anatomy (sibling, produced by 0); competitor (boundary (via venture), produced by 3); publication-policy (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises set-priorities; raises domain-fact; raises defer-or-route |
| Output | opportunity (plus handoff, decision-record) |
| Mechanism | generate:develop-and-manage-sales-plans; person:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans |

Findings:

- input account has no producer in any workflow
- input market-anatomy has no producer in any workflow
- input publication-policy has no producer in any workflow
- input account has no owner (T5)
- input publication-policy has no owner (T5)

## 3.5.8 Perform digital sales

Workflow: 3-5-8-perform-digital-sales.

| ICOM | Contents |
|---|---|
| Input | marketing-sitemap (sibling, produced by 0); marketing-message (sibling, produced by 6); marketing-content (sibling, produced by 0); product (boundary (via venture), produced by 9); validation-pricing (boundary (via venture), produced by 1); opportunity (sibling, produced by 12); customer (sibling, produced by 10); money-account (boundary (via venture), produced by 13); site-presence (unowned, produced by 0); support-case (boundary (via venture), produced by 15); publication-policy (unowned, produced by 0) |
| Control | requires meeting marketing-and-sales/intake; raises experience-design; raises domain-fact; raises set-priorities |
| Output | opportunity; customer (plus decision-record) |
| Mechanism | generate:develop-and-manage-sales-plans; judge:develop-and-manage-sales-plans |

Findings:

- input marketing-sitemap has no producer in any workflow
- input marketing-content has no producer in any workflow
- input site-presence has no producer in any workflow
- input publication-policy has no producer in any workflow
- input site-presence has no owner (T5)
- input publication-policy has no owner (T5)
- step says it writes but declares no write: map-the-path: "Write the steps a buyer takes from arriving to paying"

## Workflows that name no APQC process

- `campaign-daily-review`: writes opportunity
- `intake`: writes customer, decision-record, marketing-brand, opportunity
- `site-copy`: writes decision-record, handoff, marketing-message
- `site-documents`: writes decision-record, handoff
- `weekly-pipeline-review`: writes customer, handoff, opportunity

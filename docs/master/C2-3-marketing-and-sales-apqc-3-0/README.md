# C2.3 Marketing and sales (APQC 3.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | analysis: TLA+ models in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla). TLC finds no error on the four design configs (Commitment 24, Program 21, Document 24 and Register 18 distinct states). Each anyone config breaks AgentNeverMoves (section 5) |
| Evidence | [`kinds/`](kinds/), one build contract per kind; [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla) |
| Encoded as schema | no |
| Implemented | no |
| Sources | 9 2. The contract each process group should have; 9 3. Runtime view: a quote becomes an order (3.5.3 then 3.5.4) |
| Fold pass | light fold 2026-12-15, verified by Torian 04:52Z; re-derivation pending |

<!-- from section 9: 2. The contract each process group should have (MASTER_DESIGN_9_MARKETING_AND_SALES_CONTRACTS_2026-12-14.md) -->
## 2. The contract each process group should have

| Process | Output today | Output it should declare |
|---|---|---|
| 3.1.1, 3.1.2 Market intelligence, opportunities | none | market-anatomy, market-study, segment (the customer stakeholder profile stays Strategy's, decided) |
| 3.2.1 Offering and value proposition | marketing-message | marketing-message (the public words); the value proposition itself is Strategy's (E8) |
| 3.2.2 Brands | marketing-brand | marketing-brand, marketing-design-system |
| 3.2.3, 3.3.3 Pricing strategy and pricing | none, marketing-message | price-list |
| 3.2.4, 3.2.5 Channels | none | channel |
| 3.2.6 Communication strategy, 3.3.1, 3.3.2 | none | marketing-plan (goals, budget and measures inside it) |
| 3.2.7 Loyalty program | customer | loyalty-program |
| 3.3.4 Promotional activities | marketing-message, opportunity | campaign, marketing-content |
| 3.3.5, 3.3.6 Customer measures and insight | customer, none | customer-journey; measures on the relationship (role customer) |
| 3.3.7 Packaging | marketing-message | packaging is product data: boundary output to Products |
| 3.3.8 Go-to-market | none | marketing-plan; the go-to-market validation is Strategy's evidence (boundary) |
| 3.3.9 Product marketing material | marketing-message | marketing-content, marketing-sitemap, publish-terms |
| 3.4.1 Sales forecast | none | forecast is Finance's record: boundary output |
| 3.4.3 to 3.4.5 Sales budgets, goals, measures | none | goals and budget lines through Strategy and Finance: boundary outputs |
| 3.4.2, 3.5.5 Sales partners | opportunity, customer | relationship (role partner, [C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) |
| 3.5.1 Leads and opportunities | opportunity | opportunity (the deal), interaction |
| 3.5.2 Customers and accounts | customer, opportunity | relationship (role customer) |
| 3.5.3 Proposals, bids, quotes | opportunity, customer | quote |
| 3.5.4 Sales orders | opportunity, customer | sales-order |
| 3.5.6 to 3.5.8 Physical, field, digital sales | opportunity, customer | sales-order, interaction |

Site copy and site documents become activities of 3.3.9 (product marketing material), subject to the membership test; the two reviews sit under 3.5.1 and 3.3.4.

<!-- from section 9: 3. Runtime view: a quote becomes an order (3.5.3 then 3.5.4) (MASTER_DESIGN_9_MARKETING_AND_SALES_CONTRACTS_2026-12-14.md) -->
## 3. Runtime view: a quote becomes an order (3.5.3 then 3.5.4)

Trigger: a prospect asks for a price. Where: the hosted working copy. The prospect and the billing rail are outside.

```mermaid
sequenceDiagram
    actor F as Founder
    participant W as 3.5.3 workflow run
    participant M as Model step
    participant C as Code
    participant Q as quote (sales/quotes)
    participant O as sales-order (sales/orders)
    W->>M: quote generator's questions
    M-->>C: answers
    C->>C: schema check, line amounts, total
    C->>Q: create (code): absent to draft
    F->>Q: issue (person): draft to issued
    Note over F: sends the quote from own tools, customer accepts outside
    C->>O: create (code): absent to draft
    F->>O: issue (person): draft to issued
    C->>Q: settle (code): issued to settled (not built)
    Note over M,Q: Failure (Commitment-anyone.cfg): the agent fires create itself, absent to draft with by = agent. Under the design it is held and the node stays absent.
```

1. The relationship (role customer) is engaged ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md); not built). The opportunity is open, and the opportunity record is written today.
2. 3.5.3 runs as a workflow run. Its model step answers the quote generator's questions from the approved price list and the opportunity. Code validates the answer against the quote schema and computes each line amount and the total. Node `quote` (route sales/quotes): absent to draft (`create`, code).
3. The founder reads the draft and issues it. Node `quote`: draft to issued (`issue`, person). Issuing is a public commitment, so only a person does it ([B6](../B6-decisions/README.md)).
4. The founder sends the quote from their own tools, because contact channels stay outside the box.
5. The customer accepts outside the box, and the founder records it. 3.5.4 drafts the sales order from the quote, and the founder issues it. Node `sales-order` (route sales/orders): absent to draft (`create`, code), then draft to issued (`issue`, person). Node `quote`: issued to settled (`settle`, code) once the order cites it (not built: no evidence rule reads sales orders). Finance 9.2.2 writes the invoice from the order ([C2.9](../C2-9-finance-apqc-9-0/README.md)).
6. Failure, the bug path of Commitment-anyone.cfg: the agent of 3.5.3 fires `create` itself, with no schema check and no total computed. TLC's path is one step: absent, then draft with `by = agent`. Under the design the agent's attempt is held and the node stays absent until code or a person writes it. The same path breaks Program-anyone.cfg (an agent proposes a campaign), Document-anyone.cfg (an agent drafts a price list) and Register-anyone.cfg (an agent proposes a segment).
7. Failure: the quote expires unanswered. An issued quote past `valid_until` is due to expire, and the engagement program's next round waits on the founder's spacing ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md); not built: no timer reads `valid_until`, and the commitment lifecycle has no expired state).
8. End: the quote is settled, the order is issued, and the invoice comes back from the billing rail. The relationship moves to committed by a person's act (not built).

## 4. Build contracts for the ten marketing and sales kinds

Each kind below is generated from its record schema's transitions block, so its machine is the schema's table. Its contract, in [`kinds/`](kinds/), declares the rest a builder needs (D11, EE-348). The writer is the lowest common ancestor of the processes in section 2 that write the record, and the owner is that element, never below level 2 (T8).

| Kind | Lifecycle model | Writer and owner | Contract |
|---|---|---|---|
| `market-study` | Document | 3.1 (3.1.1 and 3.1.2) | [market-study.json](kinds/market-study.json) |
| `segment` | Register | 3.1 (3.1.1 and 3.1.2) | [segment.json](kinds/segment.json) |
| `price-list` | Document | 3.0 (3.2.3 and 3.3.3) | [price-list.json](kinds/price-list.json) |
| `channel` | Register | 3.2 (3.2.4 and 3.2.5) | [channel.json](kinds/channel.json) |
| `marketing-plan` | Document | 3.0 (3.2.6, 3.3.1, 3.3.2 and 3.3.8) | [marketing-plan.json](kinds/marketing-plan.json) |
| `loyalty-program` | Program | writer 3.2.7, owner 3.2 | [loyalty-program.json](kinds/loyalty-program.json) |
| `campaign` | Program | writer 3.3.4, owner 3.3 | [campaign.json](kinds/campaign.json) |
| `customer-journey` | Document | 3.3 (3.3.5 and 3.3.6) | [customer-journey.json](kinds/customer-journey.json) |
| `quote` | Commitment | writer 3.5.3, owner 3.5 | [quote.json](kinds/quote.json) |
| `sales-order` | Commitment | 3.5 (3.5.4 and 3.5.6 to 3.5.8) | [sales-order.json](kinds/sales-order.json) |

Every contract gives each event one sender by the same rule:

- A program writes a draft (`create`, `submit`, `revise`, `retire-proposed`, `void-draft`) after a model step whose output passed the schema check. The sender is code.
- Every other act (`issue`, `approve`, `activate`, `pause`, `resume`, `complete`, `dispute`, `void`, `cancel`, `retire`) is a person's.
- `settle` of a quote or a sales order is code's (the evidence system), as the schemas already say.

The schemas still open the draft events and `pause`, `complete` and `dispute` to `anyone`, so an agent can fire them itself (not built: narrowing `by: anyone` is one build for every kind, EE-348).

A quote and a sales order each compute two values in code: a line amount is the quantity times the unit price, and the total is the sum of the line amounts in one currency. Item 7 of each contract gives the worked examples.

## 5. The four lifecycles, checked

The models are in [`models/record-types/`](../D2-element-and-record-type-modules-in-effect/models/record-types/). Each one holds one lifecycle's table, copied row by row from the transitions blocks of its kinds' schemas, and instances [`Acts.tla`](../D2-element-and-record-type-modules-in-effect/models/record-types/Acts.tla), which holds the rules. The design config narrows `anyone` as section 4 says. The `anyone` config is the code today.

| Model | Design config | Bug config |
|---|---|---|
| Commitment | Commitment-design.cfg holds | Commitment-anyone.cfg breaks AgentNeverMoves |
| Program | Program-design.cfg holds | Program-anyone.cfg breaks AgentNeverMoves |
| Document | Document-design.cfg holds | Document-anyone.cfg breaks AgentNeverMoves |
| Register | Register-design.cfg holds | Register-anyone.cfg breaks AgentNeverMoves |

Each design config also holds PersonOnly (a state only a person's event reaches was reached by a person), SystemOnly and AbsorbingStays.

## 6. Gap table

The 12 questions of the [gap table](../README.md#gap-table), for this view and its ten kinds.

| # | State | Answer |
|---|---|---|
| 1 | answered | a kind's table changes only by a Naive pull request, and a changed record schema gets a new version and a migration (item 11 of each contract in [`kinds/`](kinds/), [D11](../D11-build-readiness/README.md)) |
| 2 | open | not built (owner F-master): an issued quote is not checked again when the price list it was drawn from is superseded |
| 3 | answered | a workflow run of the writing process starts each draft ([section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354)); no kind starts itself |
| 4 | answered | a missing input is a request to its owner ([B8](../B8-inputs-import-fail-request/README.md)) |
| 5 | answered | a quote nobody answers is the expiry failure of [section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354), step 7, which is not built |
| 6 | answered | the door writes an act id once (the `write` operation of each contract in [`kinds/`](kinds/)) |
| 7 | answered | code checks a model's draft against the record schema and computes amounts and totals, and a person issues every commitment ([section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354)) |
| 8 | answered | one model step per draft, inside its workflow run's budget ([B15](../B15-programs/README.md) 8.4 rule 7) |
| 9 | answered | an issued quote and an issued sales order commit the business outside the box, so only a person issues them, and the founder sends them from their own tools ([section 3](#3-runtime-view-a-quote-becomes-an-order-353-then-354), steps 3 to 5) |
| 10 | answered | two acts on one record are ordered by timeline seq and the second is refused; two edits of one draft are a version conflict (item 10 of each contract in [`kinds/`](kinds/)) |
| 11 | answered | only a person cancels, voids or retires, and settled, void, completed, cancelled, superseded and retired are absorbing ([section 5](#5-the-four-lifecycles-checked), AbsorbingStays) |
| 12 | answered | [section 4](#4-build-contracts-for-the-ten-marketing-and-sales-kinds): code writes drafts, a person makes every other act |

## Folded out of this view
- Old section references (2, 8, 10) replaced by links to C3 and C2.9.

## To re-derive
1. In the quote-to-order runtime view, Finance 9.2.2 writes the invoice from the sales order. Under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 that is the sales order as a boundary output that Finance reads, or a [B8](../B8-inputs-import-fail-request/README.md) request from 9.2.2.

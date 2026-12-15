# C2.3 Marketing and sales (APQC 3.0)

Up: [the master design](../README.md)


| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Stage (ISO/IEC/IEEE 15288) | design definition, written before the metamodel; re-derive |
| Verification method | none |
| Evidence | contracts/ |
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

Trigger: a prospect asks for a price. Where: the hosted working copy or the founder's laptop; the prospect and the billing rail outside.

1. The relationship (role customer) is engaged ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md); not built). The opportunity is open (built: opportunity is written today).
2. 3.5.3: an agent drafts a quote from the price list (not built: price-list and quote are never produced); the quote is a public commitment, so the founder approves it (built: the public-commitment decision class).
3. The founder sends it from their own tools (decided: contact channels stay outside). Node quote: approved to sent (not built: no lifecycle).
4. The customer accepts outside the box; the founder records it. 3.5.4 writes the sales-order (not built), the relationship moves to committed (a person's act; not built), and Finance 9.2.2 writes the invoice ([C2.9](../C2-9-finance-apqc-9-0/README.md), decided bind) (re-derive: the "handoff" to Finance).
5. Failure: the quote expires unanswered. A timer on the quote moves it to expired (not built), and the engagement program's next round waits on the founder's spacing ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md), the engagement program; TLC checked).
6. End: order recorded, invoice synced from the billing rail, relationship committed.

The quote and sales order lifecycles fit the shared `transaction` lifecycle in `records/lifecycles.json`, so no new model is needed until one departs from it.


## Folded out of this view
- Old section references (2, 8, 10) replaced by links to C3 and C2.9.

## To re-derive
1. The quote-to-order runtime view sends "a handoff" to Finance 9.2.2; under [C1](../C1-the-venture-and-the-13-functions/README.md) R4 this is the sales order as a boundary output that Finance reads, or a [B8](../B8-inputs-import-fail-request/README.md) request from 9.2.2.

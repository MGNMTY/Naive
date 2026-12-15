# Master design 9: element contracts, Marketing and sales (APQC 3.0)

> MOVED 2026-12-15: this section's pieces now live in [C2.3](views/C2-3-marketing-and-sales-apqc-3-0.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build. Next function by dependency after Finance and Products (rule of 2026-12-02). Same method and same decided rules as sections 7 and 8. Generated contracts: [contracts/marketing-and-sales-contracts.md](contracts/marketing-and-sales-contracts.md), at naive main `c45ceaf`.

## 1. Findings

| Check | Result |
|---|---|
| Activities performed by a step | 149 of 149 |
| Processes with a record of their own | 17 of 31. Record-less: 3.1.1 and 3.1.2 (market intelligence and opportunities), 3.2.3 pricing strategy, 3.2.4 to 3.2.6 (channels, communication), 3.3.1, 3.3.2, 3.3.6, 3.3.8 (go-to-market) and 3.4.1, 3.4.3 to 3.4.5 (forecast, budgets, goals and measures) |
| What the 17 write | Four catch-alls: `customer`, `opportunity`, `marketing-message`, `marketing-brand`. Pricing (3.3.3) and packaging (3.3.7) write a marketing message; sales orders (3.5.4) and quotes (3.5.3) write an opportunity and a customer |
| Marketing's own record types never produced | **17 of 21.** Eleven are neither produced nor read: interaction, campaign, marketing-plan, channel, price-list, loyalty-program, quote, sales-order, segment, market-study, customer-journey. Six are read but never produced: market-anatomy (read 45), deal (41), sitemap (19), content (14), publish terms (4) and design system (2) |
| `deal` | read 41 times across functions (16 by Finance), produced by no step; overlaps `opportunity` (written 20 times). Two records for one thing |
| Inputs with a producer | 216 of 308; no producer: market-anatomy (20), publication-policy (16), sitemap (10), telos (6), time-box (5) |
| Inputs that cross a boundary | 164 of 308 |
| Prose writes with no declared write | 25 steps |
| Workflows outside the PCF | 5: intake, site-copy, site-documents, campaign-daily-review, weekly-pipeline-review |

Section 2 (relationships) already decided that `customer` and `account` fold into the one relationship kind with role customer. That removes one catch-all; the deal and opportunity question is the sales side of the same move.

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
| 3.4.2, 3.5.5 Sales partners | opportunity, customer | relationship (role partner, section 2) |
| 3.5.1 Leads and opportunities | opportunity | opportunity (the deal), interaction |
| 3.5.2 Customers and accounts | customer, opportunity | relationship (role customer) |
| 3.5.3 Proposals, bids, quotes | opportunity, customer | quote |
| 3.5.4 Sales orders | opportunity, customer | sales-order |
| 3.5.6 to 3.5.8 Physical, field, digital sales | opportunity, customer | sales-order, interaction |

Site copy and site documents become activities of 3.3.9 (product marketing material), subject to the membership test; the two reviews sit under 3.5.1 and 3.3.4.

## 3. Runtime view: a quote becomes an order (3.5.3 then 3.5.4)

Trigger: a prospect asks for a price. Where: the hosted working copy or the founder's laptop; the prospect and the billing rail outside.

1. The relationship (role customer) is engaged (section 2; not built). The opportunity is open (built: opportunity is written today).
2. 3.5.3: an agent drafts a quote from the price list (not built: price-list and quote are never produced); the quote is a public commitment, so the founder approves it (built: the public-commitment decision class).
3. The founder sends it from their own tools (decided: contact channels stay outside). Node quote: approved to sent (not built: no lifecycle).
4. The customer accepts outside the box; the founder records it. 3.5.4 writes the sales-order (not built), the relationship moves to committed (a person's act; not built), and a handoff goes to Finance 9.2.2, which writes the invoice (section 8, decided bind).
5. Failure: the quote expires unanswered. A timer on the quote moves it to expired (not built), and the engagement program's next round waits on the founder's spacing (section 2, section 10; TLC checked).
6. End: order recorded, invoice synced from the billing rail, relationship committed.

The quote and sales order lifecycles fit the shared `transaction` lifecycle in `records/lifecycles.json`, so no new model is needed until one departs from it.

## 4. Questions for Torian (one at a time)

1. Decided 2026-12-14 (Torian): keep `opportunity`, retire `deal`; its 41 reads point at opportunity, and its schema and route go with a migration.
2. Decided 2026-12-14 (Torian): bind all of them: the 11 unused types and the 6 read-only ones each get the producing process in section 2.

# Marketing and sales: owners, boundary, requests and needs

Up: [the Marketing and sales view](README.md)

Re-derived on 2026-12-15 under the metamodel. Three points the draft left as choices are settled by rules already decided, and one is deferred to the Strategy view; the view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository. Transactional types are one file per instance in a folder named after the type, under the owner's name.

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| campaign | 3.3.4.1, 3.3.4.3, 3.3.4.4, 3.3.4.5, 3.3.4.7, 3.3.4.8, 3.4.2.5 | 3.0 | 3.0 | marketing-and-sales.json, one file per entry |
| customer-account | 3.2.7.2, 3.3.5.5, 3.4.2.4, 3.4.2.6, 3.4.2.11, 3.4.2.12, 3.5.2.1, 3.5.2.2, 3.5.2.3, 3.5.2.4, 3.5.2.5, 3.5.3.6, 3.5.4.2, and 6.3.1 for contact_points | the business | the business | the venture's master record, one file per entry |
| customer-merge | 3.5.2.5 | 3.5.2.5 | 3.5 (lifted) | sales-plans.json, one file per entry |
| loyalty-entry | 3.2.7.3, 3.5.4.1, 3.5.6, 3.5.8 | 3.0 | 3.0 | marketing-and-sales.json, one file per entry |
| partner-course | 3.5.5.1 | 3.5.5.1 | 3.5 (lifted) | sales-plans.json, one file per entry |
| interaction | 3.2.2.1, 3.2.7.3, 3.3.6.1, 3.5.1.8, 3.5.4.6, 3.5.5.1, 3.5.6, 3.5.7, and 6.3.2.7 | the business | the business | the venture's master record, one file per entry |
| marketing-message | 3.2.1.1, 3.2.1.2, 3.3.4.2, 3.3.9.2 | 3.0 | 3.0 | marketing-and-sales.json, section |
| market-anatomy | 3.1.1.3, 3.1.1.6 | 3.1.1 | 3.1 (lifted) | market-understanding.json, section |
| market-study | 3.1.1.1, 3.1.1.4, 3.1.1.5, 3.1.2.4 | 3.1 | 3.1 | market-understanding.json, one file per entry |
| segment | 3.1.1.2, 3.1.2.1, 3.1.2.2, 3.1.2.3 | 3.1 | 3.1 | market-understanding.json, section |
| channel | 3.2.4.1, 3.2.4.2, 3.2.4.3, 3.2.4.4, 3.2.4.6, 3.2.5.1, 3.2.5.5, 3.2.6.2, 3.2.6.3, 3.2.6.5, 3.2.6.6, 3.2.6.7 | 3.2 | 3.2 | marketing-strategy.json, section |
| customer-journey | 3.2.4.7 | 3.2.4.7 | 3.2 (lifted) | marketing-strategy.json, section |
| loyalty-program | 3.2.7.1, 3.2.7.5 | 3.2.7 | 3.2 (lifted) | marketing-strategy.json, section |
| marketing-brand | 3.2.2.3 | 3.2.2.3 | 3.2 (lifted) | marketing-strategy.json, section |
| marketing-design-system | 3.2.2.2 | 3.2.2.2 | 3.2 (lifted) | marketing-strategy.json, section |
| marketing-sitemap | 3.2.4.9 | 3.2.4.9 | 3.2 (lifted) | marketing-strategy.json, section |
| publish-terms | 3.2.6.8 | 3.2.6.8 | 3.2 (lifted) | marketing-strategy.json, section |
| marketing-content (schema not built) | 3.3.9.2 | 3.3.9.2 | 3.3 (lifted) | marketing-plans.json, section |
| marketing-plan | 3.3.1, 3.3.2.3, 3.3.5.5, 3.3.8 | 3.3 | 3.3 | marketing-plans.json, section |
| price-list | 3.3.3.2, 3.3.3.3, 3.3.3.4, 3.3.3.6, 3.3.3.7, 3.3.3.8, 3.3.3.12, 3.3.6.4 | 3.3 | 3.3 | marketing-plans.json, section |
| public-assets | 3.3.9.1 | 3.3.9.1 | 3.3 (lifted) | marketing-plans.json, section |
| opportunity | 3.5.1.2, 3.5.1.3, 3.5.1.4, 3.5.1.5, 3.5.1.6, 3.5.1.8, 3.5.3.1, 3.5.3.2, 3.5.3.6, 3.5.3.15, 3.5.7 | 3.5 | 3.5 | sales-plans.json, one file per entry |
| quote | 3.5.3.9, 3.5.3.13, 3.5.3.14 | 3.5.3 | 3.5 (lifted) | sales-plans.json, one file per entry |
| sales-order | 3.5.4.1, 3.5.4.5, 3.5.4.6, 3.5.6, 3.5.8 | 3.5 | 3.5 | sales-plans.json, one file per entry |

Written here but owned elsewhere: `contract` holds every signed agreement with a customer or a sales partner and External relationships owns it (EE-598). 3.4.2.7, 3.4.2.8, 3.4.2.9 and 3.5.5.4 write it for a partner, and 3.5.2.4, 3.5.3.12 and 3.5.3.15 for a customer. customer-requirement (3.5.3.2) and service-solution (3.5.3.7) belong to the business, because Service delivery writes them too. relationship (roles customer and partner) is written by 3.4.2.1, 3.4.2.3, 3.5.1.1, 3.5.2.4, 3.5.4.1, 3.5.5.4; by T8 over its writers in six functions its owner is the venture (C6, verified), so it is a record of its own under the venture ([EE-675](../../decisions/EE-675.json)). The rule gives the venture: one relationship kind with a role field is decided, and the placement rule puts it where its writers meet.

Three types sit at 3.0 because their writers span process groups: campaign (3.3.4 and trade programs in 3.4.2.5), marketing-message (3.2.1, 3.3.4.2, 3.3.9.2) and loyalty-entry (3.2.7.3 and 3.5). An interaction (mentions, member engagement, replies, sales calls, outlet and field sales) belongs to the business, because Customer service writes one too. The checker test confirms the lift: if 3.5.1.6 also wrote the price list, its owner would rise from 3.3 to 3.0.

Retired and method-level types:

| Type | Status |
|---|---|
| deal | Retired (decided: keep opportunity, retire deal; R7). The rule gives: a deal folds into opportunity with a side field (sell, or buy for an investment the business makes); no deal type |
| marketing-matrix | Method: Naive method-level reference (EE-062), shipped with Naive and changed by its own pull requests; a control on 3.2.4.9, not a business record, so R5 binding does not apply |
| container-catalog | Method: Naive method-level reference owned by the web and digital interface designer role (EE-280); a mechanism of page building, not a business record |

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers | Read by |
|---|---|---|---|---|
| Input | product-market-fit | Strategy (1.1.2.3), computed | 1 | 3.1.2, 3.3.5, 3.3.8, 3.4.5 |
| Input | money-summary | Finance (9.0), computed | 10 | 3.2.3, 3.2.5, 3.2.7, 3.3.2, 3.3.3, 3.3.5, 3.4.3, 3.5.3 |
| Input | strategy brief | Strategy (1.2.9), compiled | 1 | 3.2.6 |
| Input | stakeholder-profile | Strategy 1.1 (1.1.4.2 writes it) | 1 | 3.1.1, 3.2.1, 3.2.2, 3.2.4, 3.4.5, 3.5.1, 3.5.7 |
| Input | market-analysis | Strategy 1.1 | 3 | 3.1.1 |
| Input | industry-anatomy | Strategy 1.1 | 4 | 3.1.1 |
| Input | competitor | Strategy 1.1 | 3 | 3.1.1, 3.2.1, 3.2.2, 3.2.3, 3.3.3, 3.3.8, 3.4.2, 3.5.1, 3.5.3, 3.5.7 |
| Input | validation-problem | Strategy 1.1 | 1 | 3.2.1, 3.3.8 |
| Input | validation-interview | Strategy 1.1 | 1 | 3.1.1, 3.2.1 |
| Input | validation-feedback | Strategy 1.1 | 1 | 3.2.1, 3.3.6 |
| Input | validation-pricing | Strategy 1.1 | 1 | 3.2.3, 3.3.3, 3.3.7 |
| Input | constraints | Strategy 1.1 | 3 | 3.1.2, 3.2.4 |
| Input | vision | Strategy 1.1 | 1 | 3.2.1, 3.2.2, 3.2.6 |
| Input | mission | Strategy 1.2 | 1 | 3.2.1, 3.2.2, 3.2.6 |
| Input | values | Strategy 1.2 | 1 | 3.2.2 |
| Input | value-proposition | Strategy 1.2 | 1 | 3.2.1 |
| Input | goal | Strategy 1.2 | 2 | 3.1.2, 3.2.5, 3.3.1, 3.3.2, 3.3.4, 3.4.1, 3.4.4, 3.5.1 |
| Input | long-term-strategy | Strategy 1.2 | 6 | 3.1.2 |
| Input | customer-experience-strategy | Strategy 1.2 | 3 | 3.2.4 |
| Input | business-model | Strategy 1.4 | 3 | 3.2.3 |
| Input | product | Products (2.0) | 11 | 3.1.1, 3.2.1, 3.2.3, 3.3.1, 3.3.3, 3.3.7, 3.3.8, 3.3.9, 3.4.2, 3.4.3, 3.4.4, 3.5.1, 3.5.3, 3.5.4, 3.5.6, 3.5.7, 3.5.8 |
| Input | product-capability | Products (2.0) | 17 | 3.1.2, 3.5.3 |
| Input | service-offer | Service delivery (5.0) | 4 | 3.2.3, 3.3.3, 3.3.7, 3.5.3, 3.5.4 |
| Input | service-engagement | Service delivery (5.0); renamed from engagement | 22 | 3.5.2, 3.5.4 |
| Input | support-case | Customer service (6.0) | 20 | 3.3.5, 3.3.6, 3.3.7, 3.4.5, 3.5.2, 3.5.8 |
| Input | team-plan | Human capital (7.0) | 8 | 3.5.3 |
| Input | connection | IT (8.0) | 4 | 3.2.4 |
| Input | budget | Finance (9.0) | 3 | 3.2.4, 3.3.2, 3.3.4, 3.4.2, 3.4.3 |
| Input | obligation | Risk and compliance (11.0) | 2 | 3.2.7, 3.4.2, 3.5.3, 3.5.4 |
| Input | risk | Risk and compliance (11.0) | 8 | 3.4.2, 3.5.3 |
| Input | relationship | 0 | 24 | 3.2.7, 3.3.5, 3.4.2, 3.5.1, 3.5.2, 3.5.5, 3.5.6, 3.5.7 |
| Control | publication policy, decision rights, consent, the publish gate, venture phase | venture (0) | 0 for the first two (RQ4, RQ5) | see the process contracts |
| Output | sales-order (Finance 9.2.2 imports it to invoice), sales-forecast (Computed; Finance's forecast reads it), customer-account, opportunity, segment, price-list, marketing-message, marketing-brand, marketing-content, marketing-sitemap | Marketing and sales | | other functions declare them as level 1 inputs |
| Output (key documents, Compiled) | marketing plan, go-to-market plan (3.3.8), proposal (3.5.3.13), site reading copy (3.3.9.2), communication calendar (3.2.6.1) | Marketing and sales | | B9 |
| Mechanism | marketing and sales agent, code, the founder (person-only acts: approve public words, activate campaigns, contact, issue quotes, accept orders, commit relationships) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | product-capability | 3.1.2 | Products (2.0) | 0 producers today; joins Strategy's RQ1 (B8: one request per missing record) |
| RQ2 | product-capability | 3.5.3 | Products (2.0) | joins RQ1 |
| RQ3 | team-plan | 3.5.3 | Human capital (7.0) | 0 producers today; joins Strategy's RQ3 |
| RQ4 | publication policy | 3.2.1 | venture (0) | control; person-only, a decision card; joins Strategy's RQ13. Every process that names it joins this request |
| RQ5 | decision rights | 3.1.2 | venture (0) | control; person-only; joins Strategy's RQ10 |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 3.1.1 | add competitor | Strategy (1.1), owner of competitor |
| RO2 | 3.2.1 | run validation interviews | Strategy (1.1), owner of validation-interview |
| RO3 | 3.2.4 | connect the tool that runs a channel | IT (8.0), owner of connection |
| RO4 | 3.2.6 | internal marketing communication | Human capital (7.0) |
| RO5 | 3.2.7 | record the obligation the published loyalty terms create | Risk and compliance (11.0), owner of obligation |
| RO6 | 3.3.2 | marketing budget line | Finance (9.0), owner of budget |
| RO7 | 3.3.3 | regulatory approval for pricing | Risk and compliance (11.0) |
| RO8 | 3.3.6 | fix or feature (tickets) | Customer service (6.0), owner of bug; Products (2.0), owner of requirement |
| RO9 | 3.3.7 | carry the packaging on the product | Products (2.0), owner of product |
| RO10 | 3.4.3 | sales budget line | Finance (9.0), owner of budget |
| RO11 | 3.4.4 | sales goals | Strategy (1.2), owner of goal |
| RO12 | 3.5.3 | new offer, product requirement or staffing | Service delivery (5.0), owner of service-offer; Products (2.0), owner of requirement; Human capital (7.0), owner of team-plan |
| RO13 | 3.5.4 | fulfil order | Service delivery (5.0) for a service engagement; Supply chain (4.0) for a shipment |

Requests from other functions answered here:

| Id | From | Request | Answer |
|---|---|---|---|
| C2.1 RO1 | Strategy 1.1.4 | communicate vision | answered by 3.2.1 (messages citing the vision) and 3.2.6 (communication strategy and calendar); investor audiences stay with External relationships (12.0) (drafted, person confirms) |
| C2.1 RO3 | Strategy 1.2.1 | communicate mission | answered by 3.2.1 and 3.3.4 (a campaign when the founder wants one); internal audiences go on as RO4 to Human capital (drafted, person confirms) |
| C2.1 RO7 | Strategy 1.2.9 | communicate the strategy brief | answered by 3.2.6, which reads the compiled brief and plans each audience's channel and date; customers and suppliers by 3.3.4 (drafted, person confirms) |
| C2.1 P5 | Strategy 1.1.2.1 | validation-pricing and validation-solution | Marketing writes neither: 3.2.3 and 3.3.3 read validation-pricing and write the pricing decision and price-list. So T8 keeps validation-pricing at 1.1 from this side (drafted, person confirms) |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | customer-account | 3.2.7, 3.3.5, 3.4.2, 3.5.2, 3.5.4; read by Customer service, Finance and others that read customer today | the business (T8 over 3.0 and 6.3.1) | narrow customer to customer-account: identity and state move to relationship (role customer); billing fields go to Finance (C6 gap 4) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); fields agreed 2026-12-26 (Torian) and in the data model; not built: `customer` is still in use beside it, and the types that name it still do |
| N2 | customer-contract | 3.5.3.12, 3.5.3.15; read by 3.5.4 | 3.5 | replaced by `contract`, the one type for every party outside (EE-598). Where this view still says customer-contract, read contract | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N3 | partner-agreement | 3.4.2.8, 3.4.2.9; read by 3.5.5 | 3.4 | replaced by `contract`, the one type for every party outside (EE-598). Where this view still says partner-agreement, read contract | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

## 8. Reads deleted (delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| venture-goal (the business's purpose record at the venture) | 3.1.2, 3.3.1, 3.3.2, 3.3.8, 3.4.4, 3.5.1 | Strategy's goal and mission carry it; 0 producers |
| venture-core | 3.2.1, 3.2.2, 3.3.8 | mission, values and value-proposition cover it; 0 producers |
| icp | most processes | replaced by stakeholder-profile (role customer): icp merged into it (C3, 02:49Z) |
| customer | every process | narrowed: relationship (role customer) and customer-account (N1) |
| account | 3.5.1, 3.5.2, 3.5.7 | a login account on the Naive platform, not a sales account; the sales account is customer-account |
| where-used | 3.5.2 | a derived knowledge index; the account's references are on the records themselves |
| time-box | 3.2.5, 3.2.6, 3.3.4, 3.4.1, 3.5.1 | the campaign carries its own dates; time-box is operations, not Marketing's |
| internal-terms | 3.2.6 | Naive's own engine file; the business's list is publish-terms |
| spend-register, money-account | 3.2.3, 3.2.5, 3.3.2, 3.3.3, 3.3.4, 3.3.5, 3.4.1, 3.4.3, 3.5.x | money-summary is derived from them (derive, don't read); customer revenue comes from sales orders |
| validation-go-to-market | 3.1.2, 3.2.4, 3.3.8, 3.5.1 | channel and the go-to-market marketing plan hold it; 0 producers (a Strategy type) |
| validation-product-market-fit | 3.2.7, 3.3.5, 3.3.8, 3.4.5 | replaced by Strategy's computed product-market-fit; 0 producers |
| market-anatomy (as a read with no producer) | 3.2.x to 3.5.x | kept only where a process needs the market (3.1); 3.1.1 now writes it |
| marketing-sitemap | 3.2.2, 3.2.6, 3.3.1 to 3.3.4 | kept for 3.2.5, 3.3.6, 3.3.9, 3.5.8, which use the site |
| opportunity | 3.1.1, 3.1.2, 3.2.3, 3.2.4, 3.2.7, 3.3.1 to 3.3.3, 3.3.5 to 3.3.7, 3.4.2, 3.4.3 | segment and sales-forecast carry what these need |
| people | 3.4.2 | the relationship names who holds it |
| purchase-order | 3.5.4 | the customer's order is the sales-order; purchase-order is the business's own buying |
| obligation | 3.1.1, 3.2.6, 3.3.3, 3.5.5, 3.5.6 | kept only where terms are made (3.2.7, 3.4.2, 3.5.3, 3.5.4) |
| publish-terms, site-presence, public-assets | reads with no producer | now produced: 3.2.6.8, 3.2.5.2 (computed) and 3.3.9.1 |

## 9. Today's workflows that are not APQC elements, and the membership test

| Workflow | Maps to | Status |
|---|---|---|
| intake (marketing and sales) | level 1 trigger that opens first runs of 3.5.2 (customers named become relationships and customer accounts), 3.5.1 (opportunities) and 3.2.2 (brand) | mapped (drafted, person confirms) |
| campaign-daily-review | a scheduled run of 3.3.4.6 and 3.5.1.2 while a campaign is open | mapped (drafted, person confirms) |
| weekly-pipeline-review | a scheduled run of 3.5.1.6; its competitive pricing step is a run of 3.3.3.11; its route-asks step becomes RO8 | mapped (drafted, person confirms) |
| site-copy | a run of 3.3.4.2 Develop marketing messages; copy that describes a product stays a run of 3.3.9.2 | mapped by the rule result for site copy (drafted, person confirms) |
| site-documents | the compiled site reading copy at 3.3.9.2; publishing is the venture's publish gate | mapped (drafted, person confirms) |

Membership test (B5 part 4), run by analysis on the one candidate amendment:

| Candidate | Parent | Output | Noun | Verb | Output fit | Definition | Best fit | Result |
|---|---|---|---|---|---|---|---|---|
| 3.3.9.3 Manage site copy | 3.3.9 Manage product marketing material | marketing-message | fails for pages that are not about a product (about, team, investors, careers): site copy is not narrower than product marketing material | passes: manage is the parent's verb | passes: marketing-message is among 3.3.9's outputs | fails (veto): APQC 3.3.9 is 'creating descriptions of products' | fails: 3.3.4.2 Develop marketing messages already writes public messages and fits as narrowly | failed; the rule gives no new element, and the work sits in 3.3.4.2, the best fit named here |

## 10. The To re-derive item, and the brief's notes

| Item | Resolution |
|---|---|
| 1. The quote-to-order handoff to Finance | The sales-order is a Stored output of 3.5.4 that crosses the level 1 boundary. Finance's 9.2.2 declares sales-order as a level 1 input and imports it; if no order exists, the import fails and raises a B8 request to 3.5. No handoff, and no request from Marketing to Finance. The relationship moves to committed by 3.5.4.1, a person's act. Finance's 9.2.2 today reads deal and customer; both reads become sales-order and customer-account. (drafted, person confirms) |
| Brief a. customer | Narrowed: who the customer is and where the relationship stands is relationship (role customer), venture-owned (C6); the account plan, key flag, loyalty standing and account details are customer-account (N1), owned by the whole business; billing fields go to Finance. 3.5.1.1 proposes, 3.5.2.4 and 3.5.4.1 move the relationship. (drafted, person confirms) |
| Brief b. opportunity | Narrowed to one potential sale, written only inside 3.5 (owner 3.5). The writes by 3.3.4 and 3.4.2 go: promotion results are Computed, account plans are customer-account. Market opportunities in 3.1.2 are segments, not opportunities. deal is retired into opportunity: the rule gives a side field on opportunity and no deal type. (drafted, person confirms) |
| Brief c. message | Narrowed to one element of public words. Price words go to price-list (3.3.3), packaging to Products (RO9), promotions to campaign; the writers left are 3.2.1.1, 3.2.1.2, 3.3.4.2 and 3.3.9.2, so T8 puts the owner at 3.0. (drafted, person confirms) |
| Brief d. brand | Narrowed: marketing-brand holds the identity tokens and voice (3.2.2.3); marketing-design-system holds why each choice was made and the audiences (3.2.2.2, as today's step text already says); mentions are interactions (3.2.2.1); performance is Computed (3.2.2.4). (drafted, person confirms) |
| Brief e. Unused Marketing types | All bound: interaction, campaign, marketing-plan, channel, price-list, loyalty-program, quote, sales-order, segment, market-study, customer-journey, marketing-design-system, marketing-sitemap, publish-terms, marketing-content and market-anatomy each have a writing activity (section 4). marketing-matrix and container-catalog are Naive method-level reference, not business records. deal is retired. (drafted, person confirms) |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 3.1.1 | the customer stakeholder profile is approved, or a study's review date falls due | market-anatomy | market-anatomy, market-study, segment, market-share, request: add competitor | stakeholder-profile, market-analysis, industry-anatomy, competitor, product, validation-interview, sales-order | 3.1 |
| 3.1.2 | a segment is added or its size changes, or Strategy's goals change | segment | segment, market-study, opportunity-value | segment, market-study, market-anatomy, goal, long-term-strategy, constraints, product-capability, product-market-fit | 3.1 |
| 3.2.1 | a segment becomes primary, the value proposition changes, or Strategy asks to communicate the vision or mission (C2.1 RO1, RO3) | marketing-message | marketing-message, request: validation interviews | value-proposition, mission, vision, segment, stakeholder-profile, validation-problem, validation-interview, validation-feedback, competitor, product | 3.0 |
| 3.2.2 | the mission, values or a primary segment change, or a mention arrives | marketing-brand | marketing-brand, marketing-design-system, interaction, brand-performance, decision-record | mission, values, vision, stakeholder-profile, segment, competitor, marketing-message, interaction, marketing-design-system | 3.2 |
| 3.2.3 | validation pricing is accepted, a product or offer is added, or costs move past a line | decision-record | pricing-analysis, decision-record | validation-pricing, product, service-offer, competitor, segment, business-model, money-summary, price-list, value-proposition, goal | B6 or B8 node |
| 3.2.4 | a segment becomes primary, or a channel's performance crosses a line | channel | channel, customer-journey, marketing-sitemap, execution roadmap, request: channel capability | segment, stakeholder-profile, customer-experience-strategy, constraints, budget, connection, marketing-message, channel-performance | 3.2 |
| 3.2.5 | a period ends, or a channel's count crosses its target | channel | channel, channel-performance, site-presence, decision-record | channel, interaction, opportunity, campaign, marketing-sitemap, goal, money-summary, metric, metric-reading | 3.2 |
| 3.2.6 | the period's plan is approved, or Strategy asks to communicate (C2.1 RO1, RO3, RO7) | communication strategy | communication strategy, communication calendar, channel, publish-terms, request: internal communication, campaign | channel, marketing-plan, campaign, marketing-brand, marketing-message, mission, vision, strategy brief | compiled |
| 3.2.7 | repeat customers cross a line the founder set, or the program's review falls due | loyalty-program | loyalty-program, customer-account, loyalty-entry, interaction, loyalty-performance, request: record obligation, campaign, decision-record | customer-account, relationship, sales-order, segment, obligation, customer-measures, money-summary, channel, survey-response | 3.2 |
| 3.3.1 | Strategy's goals change, or a period begins | marketing-plan | marketing-plan | goal, segment, channel, product, channel-performance, customer-measures | 3.3 |
| 3.3.2 | the plan's objectives are approved, or Finance opens a budget period | marketing-plan | marketing-plan, marketing-costs, marketing-roi, request: marketing budget line, decision-record | marketing-plan, goal, budget, channel, campaign, money-summary | 3.3 |
| 3.3.3 | the pricing strategy decision is taken, or pricing performance crosses a line | price-list | price-list, pricing-performance, competitive pricing review, price change notice, request: regulatory approval | product, service-offer, validation-pricing, competitor, segment, campaign, sales-forecast, money-summary | 3.3 |
| 3.3.4 | the plan names a campaign, Strategy asks to communicate, or the daily review during an open campaign | campaign | campaign, marketing-message, promotion-performance | marketing-plan, price-list, segment, channel, marketing-brand, publish-terms, interaction, opportunity, goal, budget | 3.0 |
| 3.3.5 | a period ends, or an order or a customer relationship changes state | customer-measures | customer-measures, marketing-plan, customer-account | sales-order, relationship, customer-account, support-case, product-market-fit, money-summary | computed |
| 3.3.6 | feedback, a post or a period's site data arrives | customer-insight | customer-insight, interaction, price-list, request: fix or feature | interaction, sales-order, customer-journey, marketing-sitemap, price-list, support-case, validation-feedback, site-presence | computed |
| 3.3.7 | a product is added, or a test or feedback says the packaging fails | decision: packaging strategy | decision: packaging strategy, request: packaging on product, decision-record | product, service-offer, validation-pricing, support-case, segment, marketing-brand, price-list, pre-registration | B6 or B8 node |
| 3.3.8 | a product or offer is ready to launch, or a segment becomes primary | marketing-plan | marketing-plan, go-to-market plan | segment, channel, price-list, marketing-message, product, validation-problem, competitor, product-market-fit, sales-forecast | 3.3 |
| 3.3.9 | a product changes, or a sitemap page has an element with no approved words (copy gaps) | marketing-content | marketing-content, marketing-message, public-assets, site reading copy | product, marketing-sitemap, marketing-brand, publish-terms, marketing-message | 3.3 |
| 3.4.1 | a period begins, or the pipeline changes past a line | sales-forecast | sales-forecast | opportunity, sales-order, campaign, segment, goal | computed |
| 3.4.2 | a partner channel is selected, or a major customer is named | contract | contract, relationship, customer-account, campaign, decision: alliance program, trade calendar, decision-record, meeting, interaction | channel, segment, relationship, product, competitor, obligation, risk, budget, partner, customer, sales-order, contract | 3.4 |
| 3.4.3 | the forecast is computed, or Finance opens a budget period | sales-budget-proposal | sales-budget-proposal, request: sales budget line | sales-order, product, budget, sales-forecast, market-share, money-summary | computed |
| 3.4.4 | Strategy's goals change, or the forecast is computed | request: sales goals | request: sales goals, decision: sales measures | goal, product, opportunity, sales-forecast | B6 or B8 node |
| 3.4.5 | a segment becomes primary, or the customer measures stop explaining results | decision: customer management measures | decision: customer management measures, decision-record | segment, stakeholder-profile, support-case, product-market-fit | B6 or B8 node |
| 3.5.1 | a lead arrives (inbound, campaign or referral), or the daily or weekly pipeline review | opportunity | opportunity, relationship, interaction, pipeline, decision: sales resource allocation, decision-record | stakeholder-profile, segment, campaign, channel, relationship, product, competitor, goal, people | 3.5 |
| 3.5.2 | an opportunity is won, an order is accepted, or a key account plan's review falls due | customer-account | customer-account, relationship, customer-merge, contract, decision-record, interaction | opportunity, sales-order, relationship, support-case, service-engagement, customer-measures | venture |
| 3.5.3 | a request for a proposal or quote arrives, or a qualified opportunity asks for a price | quote | quote, opportunity, contract, customer-account, customer-requirement, service-solution, proposal, request: offer, requirement or staffing, decision-record, meeting | opportunity, price-list, product, product-capability, service-offer, competitor, team-plan, risk, obligation, money-summary, profitability, goal, decision-rights | 3.5 |
| 3.5.4 | a customer accepts a quote, or places an order directly | sales-order | sales-order, customer-account, loyalty-entry, relationship, interaction, availability, request: fulfil order | quote, opportunity, contract, customer-account, product, service-offer, service-engagement, obligation | 3.5 |
| 3.5.5 | a partner agreement is signed, or a partner's review falls due | relationship | relationship, interaction, partner-course, contract, partner-results, decision-record | contract, relationship, marketing-content, publish-terms, opportunity, sales-order, partner, public-assets | venture |
| 3.5.6 | a buyer buys at an outlet | sales-order | sales-order, interaction, loyalty-entry | price-list, product, customer-account, relationship | 3.5 |
| 3.5.7 | a field visit is held | interaction | interaction, opportunity | opportunity, relationship, stakeholder-profile, product, competitor | venture |
| 3.5.8 | a buyer completes an online purchase, or the site's path changes | sales-order | sales-order, loyalty-entry | customer-journey, marketing-sitemap, marketing-message, marketing-content, price-list, product, support-case, site-presence | 3.5 |

## Findings for other views (not changed here)

- C3 names 3.5.1.1 as the port element for customers; this view also moves the customer relationship in 3.5.2.4 (engaged, ended) and 3.5.4.1 (committed on first sale). C3's role table should name all three.
- C6 (verified) puts relationship at the venture by T8; the brief's placement says function 12 owns relationships. The rule gives the venture: one relationship kind with a role field, placed where its writers meet.
- B7 counts customer among master types; after N1 it is customer-account, a record of its own that belongs to the whole business ([EE-675](../../decisions/EE-675.json)).
- The light fold's table had 3.1.1 and 3.1.2 write market-anatomy, market-study and segment, and 3.2.6 write marketing-plan. Here 3.2.6 writes channels and publish terms and compiles the calendar, so marketing-plan stays at 3.3 (T8).
- campaign.result and site-presence are stored today but derived (R6): both become Computed, a code change (not built).


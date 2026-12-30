# Supply chain: owners, boundary, requests and needs

Up: [the Supply chain view](README.md)

Re-derived on 2026-12-15 under the metamodel. Four points the draft left as choices are settled: two by rules already decided and two by Torian on 2026-12-21. The view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository; the policy and control rows follow from the decision that every function writes its own.

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| procurement-plan | 4.1.3.1, 4.1.3.3, 4.1.3.5, 4.1.5.2, 4.1.5.5, 4.1.5.6, 4.1.5.7, 4.1.5.9, 4.1.5.10, 4.1.6.1, 4.1.6.2, 4.1.6.3, 4.1.6.4, 4.2.1.1, 4.2.1.2, 4.2.1.6, 4.2.1.7, 4.2.2.1, 4.2.2.2, 4.2.2.3, 4.4.1.1, 4.4.1.2, 4.4.1.7 | 4.0 | 4.0 | supply-chain/, one file per entry |
| production-order | 4.1.4.2, 4.1.4.3, 4.3.1.2, 4.3.1.3, 4.3.1.4, 4.3.1.7, 4.3.2.2, 4.3.2.4 | 4.0 | 4.0 | supply-chain/, one file per entry |
| inventory-item | 4.1.3.4, 4.1.5.1 | 4.1 | 4.1 | supply-chain-plan.json, section |
| policy | in Supply chain: 4.1.1.2, 4.1.1.3, 4.1.1.4, 4.1.7.3, 4.2.1.2, 4.4.1.4; also writers in every other function | 0 | venture (0) | the venture's policies, one file per policy |
| control | in Supply chain: 4.2.1.2; also writers in every other function | 0 | venture (0) | the venture's controls, one file per control |
| production-strategy | 4.1.1.1, 4.1.1.3, 4.1.1.5, 4.1.1.6, 4.1.1.7, 4.1.1.9, 4.1.3.6 | 4.1 | 4.1 | supply-chain/strategies, one file per strategy |
| quality-standard | 4.1.8.1, 4.1.8.2 | 4.1.8 | 4.1 (lifted) | supply-chain/quality-standards, one file per standard |
| purchase-order | 4.2.4.4, 4.2.4.5, 4.2.4.6, 4.2.4.7 | 4.2.4 | 4.2 (lifted) | procurement.json, one file per entry |
| requisition | 4.2.4.1, 4.2.4.2, 4.2.4.3, 4.2.5.3 | 4.2 | 4.2 | procurement.json, one file per entry |
| supplier | 4.2.3.1, 4.2.3.2, 4.2.5.1, 4.2.5.2 | 4.2 | 4.2 | procurement.json, section |
| supplier-contract (read `contract`, EE-598) | 4.2.3.3, 4.2.3.4 | 4.2.3 | 12.4 | relationships/contracts, one file per contract |
| inspection | 4.3.3.1, 4.3.3.2, 4.3.3.3, 4.3.3.4 | 4.3.3 | 4.3 (lifted) | production.json, one file per entry |
| lot | 4.3.1.4, 4.3.1.7, 4.3.2.1, 4.3.2.2, 4.3.3.4, 4.3.4.2 | 4.3 | 4.3 | production.json, one file per entry |
| shipment | 4.4.2.1, 4.4.2.2, 4.4.2.4, 4.4.2.5, 4.4.3.2, 4.4.3.4, 4.4.3.8, 4.4.4.1, 4.4.5.1, 4.4.5.2, 4.4.5.3 | 4.4 | 4.4 | logistics-and-warehousing.json, one file per entry |
| stock-count | 4.4.3.5, 4.4.3.6, 4.4.3.7 | 4.4.3 | 4.4 (lifted) | logistics-and-warehousing.json, one file per entry |
| forecast | 4.1.2.1, 4.1.2.5; Finance's 9.1.2; Customer Service's 6.2.1.1 for customer contacts; Service Delivery may write its own (EE-658) | the business | venture (0) | finance/forecasts, one file per forecast |
| supplier-capacity | 4.1.3.3 | 4.1.3.3 | 4.1 (lifted) | supply-chain/supplier-capacities, one file per entry |
| distribution-limit | 4.1.6.1, 4.1.6.2, 4.1.6.3, 4.1.6.4 | 4.1.6 | 4.1 (lifted) | supply-chain/distribution-limits, one file per limit |
| request-for-quotation | 4.2.4.3 | 4.2.4.3 | 4.2 (lifted) | supply-chain/requests-for-quotation, one file per request |
| plant-event | 4.3.2.3 | 4.3.2.3 | 4.3 (lifted) | supply-chain/plant-events, one file per event |
| plant-alarm | 4.3.2.5 | 4.3.2.5 | 4.3 (lifted) | supply-chain/plant-alarms, one file per alarm |

The last five rows were added on 2026-12-29 by the same two rules, from the activities that write each type. The owner of the forecast is EE-658's.

The checker test confirms the point that shaped 4.3.3: if receiving (4.4.3.2) also wrote the inspection, T8 would put its owner at 4.0. In this draft receiving starts a run of 4.3.3 instead.

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | bill-of-materials | Products (2.0), 2.1 (decision PD-3: Products writes it, Supply chain only reads it) | 2 | 4.1.3, 4.1.4, 4.1.8, 4.3.1, 4.3.2 |
| Input | goal | Strategy (1.0), 1.2 | 2 | 4.1.1, 4.2.1 |
| Input | constraints | Strategy (1.0), 1.1 | 3 | 4.1.1 |
| Input | product | Products (2.0) | 11 | 4.1.1, 4.1.2, 4.1.3, 4.1.8 |
| Input | budget | Finance (9.0) | 3 | 4.1.1, 4.1.6, 4.2.1, 4.2.2, 4.2.3, 4.2.4 |
| Input | spend-register | Finance (9.0) | 3 | 4.2.1 |
| Input | forecast | the business: our own demand forecast from 4.1.2, and Finance's of money (EE-658) | 3 | 4.1.2, 4.1.3, 4.1.4, 4.1.5, 4.2.2 |
| Input | invoice | Finance (9.0) | 6 | 4.2.4, 4.4.4 |
| Input | fixed-asset | Assets (10.0) | 11 | 4.1.1, 4.1.6, 4.3.1, 4.3.2, 4.3.3, 4.4.4 |
| Input | lease | Assets (10.0) | 4 | 4.1.5, 4.1.6 |
| Input | opportunity | Marketing and Sales (3.0) | 11 | 4.1.2 |
| Input | sales-order | Marketing and Sales (3.0) | 5 | 4.1.2, 4.1.5, 4.4.3, 4.4.4, 4.4.5 |
| Input | support-case | Customer Service (6.0) | 20 | 4.1.8, 4.2.5, 4.3.3, 4.4.5 |
| Input | support-policy | Customer Service (6.0) | 6 | 4.4.1 |
| Input | return-authorisation | Customer Service (6.0) | 2 | 4.4.2 |
| Input | recall | Customer Service (6.0) | 5 | 4.3.4 |
| Input | contract (a supplier's, EE-598) | External relationships (12.0) | 12.4.9 | 4.1.3, 4.2.4, 4.4.2 |
| Input | risk | Risk and compliance (11.0) | 8 | 4.2.3 |
| Input | obligation | Risk and compliance (11.0) | 2 | 4.1.8, 4.3.4 |
| Input | relationship | 0 | 30 | 4.1.2, 4.1.5, 4.4.1, 4.4.4, 4.4.5 |
| Input | product form (field) | Products (2.0) | none yet (RQ18) | 4.0 (the switch's proposal) |
| Control | the switch-on decision (a person's, on code's proposal) | venture (0), a B6 decision | 0 | every process of 4.0 |
| Control | decision rights, the spend-money decision class; regulatory obligations | venture (0); Risk and compliance (11.0) | 0 for decision rights | see the process contracts |
| Control | Supply chain's own policies (sourcing, outsourcing, labor and materials, capital expense, deployment, delivery service) and the sourcing controls | venture (0) owns the record types; Supply chain writes these | written here (section 4) | see the process contracts |
| Output | supplier, purchase-order, requisition, shipment, inventory-item, lot, inspection, production-order, procurement-plan, production-strategy, quality-standard, distribution-limit, supplier-capacity, request-for-quotation, plant-event, plant-alarm, stock-count, forecast (of demand; the business owns the type); Supply chain's policies and controls | Supply chain | | read by Finance (purchase orders, receipts, landed cost, demand forecasts), Products (quality standards and item specifications), Customer service (shipments, lots for recalls), Risk and compliance (inspections) |
| Output (Computed) | supply-chain-switch, stock-position, product-availability, available-to-promise, supplier-performance, landed-cost and the others in section 13 | Supply chain | | computed on read, never stored (C1 R6) |
| Output (Compiled) | master-production-schedule, quality-specification | Supply chain | | B9 |
| Mechanism | supply chain agent, code, the founder or a delegated person, people on the floor, partner feeds imported through the door | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | forecast | 4.1.3 | 4.1.2, our own | settled by EE-658: 4.1.2 writes the demand forecast that 4.1.3 reads |
| RQ2 | forecast | 4.1.4 | 4.1.2, our own | joins RQ1 |
| RQ3 | forecast | 4.1.5 | 4.1.2, our own | joins RQ1 |
| RQ4 | forecast | 4.1.2 | 4.1.2, its own last one | joins RQ1: 4.1.2 reads the last forecast to compute accuracy |
| RQ5 | forecast | 4.2.2 | 4.1.2, our own | joins RQ1 |
| RQ6 | sales-order | 4.1.2 | Marketing and Sales (3.0) | 0 producers today; sales-order replaces the retired deal (C1 R7) |
| RQ7 | sales-order | 4.1.5 | Marketing and Sales (3.0) | joins RQ6 |
| RQ8 | sales-order | 4.4.3 | Marketing and Sales (3.0) | joins RQ6 |
| RQ9 | sales-order | 4.4.4 | Marketing and Sales (3.0) | joins RQ6 |
| RQ10 | sales-order | 4.4.5 | Marketing and Sales (3.0) | joins RQ6 |
| RQ11 | invoice | 4.2.4 | Finance (9.0) | 0 producers today; received supplier invoices (direction received) |
| RQ12 | invoice | 4.4.4 | Finance (9.0) | joins RQ11: carrier invoices |
| RQ13 | return-authorisation | 4.4.2 | Customer Service (6.0) | 0 producers today |
| RQ14 | recall | 4.3.4 | Customer Service (6.0) | 0 producers today; a recall is a person's decision there |
| RQ15 | decision rights | 4.2.1 | venture (0) | control (was an input with no producer); person-only, a decision card; joins Strategy's RQ10 |
| RQ16 | policy | 4.2.3 | withdrawn | 4.2.3 reads the sourcing policy that 4.2.1.2 writes; no request, because Supply chain writes it itself (every function writes its own policies and controls, Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst) |
| RQ17 | policy | 4.2.4 | withdrawn | as RQ16 |
| RQ18 | product | 4.0 | Products (2.0), owner of product | the switch's proposal reads whether a product is physical; product.offering cannot say so today (it has `product`, `service`, `platform`, `content`, `marketplace`); the field form of product |

Outbound: what a process asks of another owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 4.1.1 | withdrawn: 4.1.1 writes the labor and materials, outsourcing and capital expense policies itself | none: Supply chain writes it itself (every function writes its own policies and controls, Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst) |
| RO2 | 4.1.1 | procedure (standard operating procedures) | Capabilities (13.0), owner of process |
| RO3 | 4.1.1 | infrastructure for the workplace | Assets (10.0), owner of fixed-asset and lease |
| RO4 | 4.1.2 | demand forecast (and its revisions) | nobody any more: 4.1.2 writes it and Finance reads it (EE-658) |
| RO5 | 4.1.5 | storage facility | Assets (10.0) |
| RO6 | 4.1.7 | sourcing relationship | 4.2, owner of supplier (inside the function; rises to 4.0) |
| RO7 | 4.1.7 | withdrawn: 4.1.7.3 writes the dynamic deployment policy itself | none, as RO1 |
| RO8 | 4.1.8 | send specification | External relationships (12.0), the out log |
| RO9 | 4.2.1 | withdrawn: 4.2.1.2 writes the sourcing policy and its controls itself | none, as RO1 |
| RO10 | 4.2.1 | contingency plan (materials) | Risk and compliance (11.0), owner of continuity-plan |
| RO11 | 4.2.3 | open obligations from supplier contract terms | Risk and compliance (11.0), owner of obligation |
| RO12 | 4.2.4 | send purchase order | External relationships (12.0), the out log |
| RO13 | 4.2.4 | pay a matched supplier invoice | Finance (9.0), owner of invoice and payment |
| RO14 | 4.3.1 | maintenance (preventive plan, unplanned work order) | Assets (10.0), owner of maintenance-plan and work-order |
| RO15 | 4.3.2 | maintenance (equipment fault work order) | Assets (10.0); joins RO14 where one is open |
| RO16 | 4.3.3 | corrective action | Risk and compliance (11.0), owner of corrective-action |
| RO17 | 4.4.1 | outsourcing (carrier, warehouse, fulfilment partner) | 4.2, owner of supplier (inside the function) |
| RO18 | 4.4.1 | withdrawn: 4.4.1.4 writes the delivery service policy itself | none, as RO1 |
| RO19 | 4.4.1 | measures (logistics) | Capabilities (13.0), owner of measure |
| RO20 | 4.4.2 | customs declaration (import) | Finance (9.0), owner of customs-declaration |
| RO21 | 4.4.2 | close return | Customer Service (6.0), owner of return-authorisation |
| RO22 | 4.4.4 | customs declaration (export) | Finance (9.0) |
| RO23 | 4.4.4 | fleet | Assets (10.0), owner of fixed-asset |
| RO24 | 4.4.4 | invoice discrepancy | Finance (9.0), owner of invoice |
| RO25 | 4.4.5 | shift schedule (own drivers) | Human capital (7.0), owner of shift-schedule |
| RO26 | 4.1.3 | bill of materials revision (a material specification changed) | Products (2.0), owner of bill-of-materials (decision PD-3) |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | production-strategy | 4.1.1 output; read by 4.1.3, 4.1.4, 4.2.1, 4.3.1, 4.4.1 and the switch | 4.1 (writers 4.1.1.1, .3, .5, .6, .7, .9 and 4.1.3.6) | new record type, a record of its own; it holds the fulfilment model the switch reads. The elements are APQC, so no membership test on an element. Today's fold target (procurement-plan) does not fit: a plan for buying is not a strategy for making | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as a record type of its own (EE-679) |
| N2 | quality-standard | 4.1.8 output; read by 4.2.3, 4.3.2, 4.3.3 and the switch | 4.1 (writers 4.1.8.1, 4.1.8.2) | new record type, one record per product or material. The fold target (inspection criteria) does not fit: inspection is one check appended once and never edited, while a standard is master data edited in place | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as a record type of its own (EE-679) |
| N3 | supplier-contract | 4.2.3 output; read by 4.1.3, 4.2.4, 4.4.2; compiled by External relationships (12.0) | 4.2 (writers 4.2.3.3, 4.2.3.4) | replaced by `contract`, the one type for every party outside (EE-598). Where this view still says supplier-contract, read contract | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

No element is added: every need is a record type written by an APQC activity, so there is no amendment and no membership test to run.

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

Inputs with no producer before this draft: venture-goal in 4.1.1, deal in 4.1.2, deal in 4.1.4, deal in 4.1.5, deal in 4.3.1, deal in 4.4.3, deal in 4.4.4, deal in 4.4.5, decision-rights in 4.2.1, market-anatomy in 4.2.2, validation-team in 4.4.5 (11 reads of 5 types). After: none; every input left has a producer, a request (section 6) or a need (section 7).

| Record type | Readers | Why |
|---|---|---|
| venture-goal (code name in contracts) | 4.1.1 | manufacturing goals cite Strategy's goals, which carry it; 0 producers |
| deal | 4.1.2, 4.1.4, 4.1.5, 4.3.1, 4.4.3, 4.4.4, 4.4.5 | retired by C1 R7 (opportunity stays); demand reads opportunity and sales-order, shipping reads sales-order |
| validation-team | 4.4.5 | last mile resources are drivers asked of Human capital (RO25) or couriers sourced as suppliers; 0 producers |
| market-anatomy | 4.2.2 | category market conditions come from supplier information and the spend profile; 0 producers (Strategy deleted it too) |
| decision-rights (as an input) | 4.2.1 | it is a control, not an input (RQ15) |
| spend-register | 4.1.3, 4.1.5, 4.2.2, 4.2.4, 4.2.5, 4.4.1, 4.4.3, 4.4.4 | kept only for 4.2.1.5's spend profile; costs elsewhere come from purchase orders and shipments |
| money-account | 4.2.4 | ordering does not touch bank accounts; paying is Finance's (RO13) |
| icp | 4.1.2, 4.4.1 | demand reads customers and orders; logistics requirements come from Customer service's support policy |
| bug | 4.1.8, 4.2.5, 4.3.3 | a bug is a software defect in Products; physical field defects arrive as support cases |
| validation-pricing | 4.2.2 | category targets come from purchase orders and quotes, not customer price validation |
| obligation | 4.1.7, 4.2.3 | kept for 4.1.8 and 4.3.4 (regulatory quality and traceability); 4.2.3 raises obligations (RO11) rather than reading them |
| support-case | 4.3.4, 4.4.1, 4.4.2, 4.4.3, 4.4.4 | kept for 4.1.8, 4.2.5, 4.3.3 and 4.4.5, where a case says something about quality or delivery |
| supplier, purchase-order (catch-all reads) | every process | narrowed to the processes whose work uses them ([the processes page](processes.md#3-level-3-the-processes)) |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (supply-chain) | the level 1 trigger fired when a person first switches 4.1 or 4.2 on: it opens the first run of 4.1.1 and imports existing suppliers and open orders as runs of 4.2.3.1 and 4.2.4.4 (person acts through the door) | mapped (drafted, person confirms) |
| monthly-supply-review | a scheduled run of 4.2.5 (supplier ratings) with 4.2.1.5 (spend profile) and the risk read of 4.2.3 | mapped (drafted, person confirms) |
| skill supplier-and-purchasing | a mechanism (skill) of 4.2.3, 4.2.4 and 4.2.5, not an element | mapped (drafted, person confirms) |

## 10. The To re-derive items

The light fold listed none. These are the items the brief, the switch and the cross-function rules require. The four choices the draft left open are settled in the view's Decisions section.

| Item | Resolution |
|---|---|
| 1. The switch: physical products, services or both | Code proposes and a person switches on (Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv82a4phDAtuqZXcSjD1V31MM). supply-chain-switch is a Computed record at 4.0, worked out on every read from the facts in rule S0, per process group and per process (rules S1 to S8, [the switch](processes.md#the-switch-code-proposes-a-person-switches-on)). It is a proposal only: when it proposes an element that no signed decision covers, code raises a decision card, and the element runs only after a person decides it. The departments list follows the signed decision, never the proposal. The one stored fact the proposal needs that does not exist is whether a product is physical: a request to Products (RQ18). |
| 2. Supplier contracts split here | no longer split: a supplier's contract is a `contract`, owned by External relationships (EE-598). 4.2.3.3 and 4.2.3.4 write none yet; Risk and compliance opens the obligations in its terms on request (RO11). |
| 3. The catch-all supplier and purchase-order | Today supplier is written by 21 steps in 15 workflows and purchase-order by 7 workflows, many of them not buying (quality testing writes purchase-order). Now supplier has 4 writers, all in 4.2 (owner 4.2), and purchase-order 4 writers, all in 4.2.4 (owner 4.2). The 9 owned types that had no producer each have one now. |
| 4. Departures from the light fold's target table | 4.1.1 writes production-strategy (N1), not procurement-plan. 4.1.3 does not write requisitions (4.2.4 and 4.2.5.3 do, keeping the owner at 4.2). 4.1.5 writes the dispatch plan on procurement-plan, not planned shipments (keeping shipment at 4.4). 4.1.8 writes quality-standard (N2), not inspection criteria. 4.4.2 and 4.4.3 do not write inventory-item: stock is derived (item 5). 4.1.1, 4.1.7, 4.2.1 and 4.4.1 write Supply chain's own policies, not requests as the fold said, because every function writes its own policies and controls (Torian, 2026-12-21 08:22Z, card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst). 4.1.3 writes no bill of materials: Products owns it (decision PD-3). |
| 5. Stock and lot state are derived | inventory-item keeps identity and parameters (name, unit, reorder point, places); on_hand and committed become the Computed stock-position (4.4.3.1) from counts, shipments, production orders and sales orders (C1 R6). A lot's disposition 'shipped' is read from shipments. Both are code changes to record-types.json (not built). |
| 6. Who owns procurement-plan and production-order | T8 puts both at 4.0: procurement-plan is written in 4.1 (materials, distribution), 4.2 (sourcing, category) and 4.4 (logistics network); production-order in 4.1.4 (planned) and 4.3 (scheduled, run). Both are transactional, one file per instance under the function's folder. |
| 7. Widenings of existing types (not new types) | procurement-plan kind gains sourcing; shipment direction gains transfer, and its lines gain a disposition for returns; shipment gains delivery requirements for last mile. Each is a widening before an addition (B5 part 3), and all are in the record schemas. |
| 8. Strategy's requests addressed to every function | RO4 realign, RO8 inform and RO9 start initiative are accepted at 4.0 and become a run of the process the initiative names (for example a savings initiative runs 4.2.1.6); a misaligned manufacturing goal is changed in production-strategy by 4.1.1.1. |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 4.1.1 | a person switches 4.1 on (proposed at the first physical product), or a goal or product line changes; today's supply-chain intake opens the first run | production-strategy | production-strategy, policy, request: procedure, request: infrastructure | goal, constraints, product, budget, fixed-asset, supplier | 4.1 |
| 4.1.2 | a planning period ends, a sales order lands outside the forecast band, or 4.1 switches on | forecast | forecast, request: demand forecast, decision: consensus forecast and method, available-to-promise, forecast-accuracy | product, opportunity, sales-order, forecast, stock-position, production-order, relationship | 0 |
| 4.1.3 | a demand forecast is recorded, a bill of materials changes, or a supplier's capacity changes | procurement-plan | procurement-plan, supplier-capacity, inventory-item, production-strategy, request: bill of materials revision | forecast, product, production-strategy, supplier, supplier-contract, purchase-order, stock-position, bill-of-materials | 4.0 |
| 4.1.4 | a demand forecast or the constrained materials plan is accepted, or a week of the short horizon closes | production-order | production-order, production-network-model, master-production-schedule | forecast, procurement-plan, production-strategy, bill-of-materials, stock-position, available-to-promise | 4.0 |
| 4.1.5 | a demand forecast is recorded, a destination or partner is added, or attainment falls below its line | procurement-plan | procurement-plan, inventory-item, dispatch-attainment, landed-cost, capacity-utilization, request: storage facility | forecast, sales-order, lease, stock-position, supplier, shipment, purchase-order, relationship | 4.0 |
| 4.1.6 | a distribution plan is drafted, or a facility, lease or carrier changes | procurement-plan | procurement-plan, distribution-limit | lease, fixed-asset, budget, inventory-item, supplier | 4.0 |
| 4.1.7 | the review date on the distribution plan, or attainment, cost or utilization crosses a line | decision: distribution network | decision: distribution network, request: sourcing relationship, policy | procurement-plan, dispatch-attainment, landed-cost, capacity-utilization, supplier | B6 or B8 node |
| 4.1.8 | a product or bill of materials is approved, or non-conformance trends or quality support cases cross a line | quality-standard | quality-standard, quality-specification, request: send specification | product, bill-of-materials, inventory-item, support-case, obligation, nonconformance-trend | 4.1 |
| 4.2.1 | 4.2 switches on, the budget changes, or the spend profile crosses a line | procurement-plan | procurement-plan, spend-profile, supply-match, policy, control, request: contingency plan | spend-register, budget, goal, purchase-order, supplier, production-strategy | 4.0 |
| 4.2.2 | a category's spend crosses the line set in the procurement plan, or its review falls due | procurement-plan | procurement-plan | spend-profile, purchase-order, supplier, forecast, budget | 4.0 |
| 4.2.3 | a plan or a request names a need no approved supplier meets, a contract nears its notice date, or 4.1.7 or 4.4.1 asks for a relationship | supplier | supplier, supplier-contract, request: open obligations | procurement-plan, quality-standard, risk, budget, supplier-performance | 4.2 |
| 4.2.4 | a requisition is raised, a supplier confirms or misses a date, or a receipt or invoice arrives | purchase-order | requisition, request-for-quotation, purchase-order, request: send purchase order, request: pay | procurement-plan, supplier, supplier-contract, budget, inventory-item, shipment, invoice | 4.2 |
| 4.2.5 | a supplier's review date, a late or rejected delivery, or free stock at a reorder point | supplier | supplier, requisition, supplier-performance, delivered-quality, decision: supplier status | purchase-order, shipment, inspection, inventory-item, stock-position, support-case | 4.2 |
| 4.3.1 | planned production orders enter the short horizon, or equipment availability changes | production-order | production-order, lot, plant-model, request: maintenance | production-order, bill-of-materials, production-strategy, inventory-item, stock-position, fixed-asset | 4.0 |
| 4.3.2 | a production order is released | production-order | production-order, lot, plant-event, plant-alarm, production-performance, request: maintenance | production-order, lot, bill-of-materials, inventory-item, quality-standard, fixed-asset | 4.0 |
| 4.3.3 | a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection, or a calibration falls due | inspection | inspection, lot, nonconformance-trend, request: corrective action | quality-standard, lot, production-order, shipment, fixed-asset, support-case | 4.3 |
| 4.3.4 | production or incoming lot tracing first switches on, a lot is created, or a recall asks where units went | lot | lot, decision: lot numbering, lot-trace | production-order, purchase-order, shipment, inspection, recall, obligation | 4.3 |
| 4.4.1 | 4.4 switches on, Customer service's support policy changes, or transport cost crosses a line | procurement-plan | procurement-plan, transport-cost, request: outsourcing, policy, request: measures | support-policy, production-strategy, procurement-plan, shipment, supplier, relationship | 4.0 |
| 4.4.2 | a purchase order is confirmed, or a return is authorised | shipment | shipment, inbound-performance, request: customs declaration, request: close return | purchase-order, supplier, supplier-contract, return-authorisation | 4.4 |
| 4.4.3 | a delivery arrives, a sales order is accepted, or a count falls due | stock-count | stock-count, shipment, stock-position, product-availability, inventory-accuracy, third-party-performance | shipment, sales-order, inventory-item, lot, purchase-order, production-order, supplier, procurement-plan | 4.4 |
| 4.4.4 | a shipment is packed, or a carrier invoice arrives | shipment | shipment, carrier-performance, freight-audit, request: customs declaration, request: fleet, request: invoice discrepancy | sales-order, invoice, fixed-asset, supplier, procurement-plan, relationship | 4.4 |
| 4.4.5 | an outbound shipment needs last mile delivery | shipment | shipment, last-mile-quality, request: shift schedule | sales-order, support-case, supplier, relationship | 4.4 |

Computed outputs and the element that computes each: supply-chain-switch (4.0, a proposal a person's decision turns into the switch); available-to-promise (4.1.2.4); forecast-accuracy (4.1.2.7); production-network-model (4.1.4.1); dispatch-attainment (4.1.5.8); landed-cost (4.1.5.11); capacity-utilization (4.1.5.12); spend-profile (4.2.1.5); supply-match (4.2.1.4); supplier-performance (4.2.5.2); delivered-quality (4.2.5.4); plant-model (4.3.1.1); production-performance (4.3.2.6); nonconformance-trend (4.3.3.5); lot-trace (4.3.4.2); transport-cost (4.4.1.5); inbound-performance (4.4.2.3); stock-position (4.4.3.1); product-availability (4.4.3.3); inventory-accuracy (4.4.3.5); third-party-performance (4.4.3.6); carrier-performance (4.4.4.2); freight-audit (4.4.4.4); last-mile-quality (4.4.5.4); master-production-schedule (4.1.4); quality-specification (4.1.8.3).

## Findings for other views (not changed here)

- The forecast schema says a master production schedule is a forecast of kind production; the C2.4 light fold says planned production orders. Two records for one concept (C1 R7). The rule that no fact is stored twice gives planned production orders, so the forecast should drop its kind production.
- inventory-item stores on_hand and committed, and lot stores a disposition that shipments already say. Under C1 R6 these are derived; record-types.json should drop or compute them (not built).
- product.offering cannot tell a physical product from software (both are product). The switch for functions 4 and 5 needs a product form (RQ18); C2.2 should answer it, and C2.5 should use the same field for its own switch.
- APQC 4.2 Procure materials and services covers services, so the department note 'only for physical goods' (departments.json) is too narrow for 4.2: the rule result is that 4.2 runs for a services business.
- bill-of-materials is Products' (decision PD-3 in the Products view): Supply chain reads it and never writes it. The kind contract for bill-of-materials still sits in this view's folder; it moves to Products with the contract update (Open work in the view).
- contract.schema.json's path is relationships/contracts; a supplier's contract stays there with every other (EE-598).
- The supplier schema cites APQC 4.2.2 and the purchase-order schema 4.2.3 for what PCF 8.0 numbers 4.2.3 and 4.2.4; their descriptions should be renumbered (code change, not built).


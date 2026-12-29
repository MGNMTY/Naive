# Products: owners, boundary, requests and needs

Up: [the Products view](README.md)

A page of the Products view. It holds where each record type of Products is owned, what crosses the function's boundary, the requests that replace every handoff, the needs, and the contract of each process. Re-derived 2026-12-15, not built. The three choices a person made are in the view's Decisions section.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by a checker script that ran outside the repository on 2026-12-15; that check in the repository is not built.
In a business folder each record is a file, placed as the last column says; on the hosted service it is a row in the business's own database (EE-546, EE-559).
A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| product-capability | 2.1.1.3, 2.1.2.2, 2.1.2.3, 2.2.1.3, 2.2.2.1, 2.2.2.2, 2.2.2.3, 2.2.2.4, 2.2.2.5, 2.3.1.2, 2.3.1.3, 2.3.1.4, 2.3.1.6, 2.3.1.7, 2.3.1.13, 2.3.2.3, 2.3.2.4 | 2.0 | 2.0 | products.json, keyed section |
| product | 2.1.1.3, 2.1.1.4, 2.1.1.6, 2.1.2.2, 2.1.2.3, 2.1.2.4, 2.1.3.4, 2.1.4.4, 2.1.4.5, 2.1.4.6, 2.1.4.7 | 2.1 | 2.1 | product-development-program.json, keyed section |
| version-scope | 2.1.1.5, 2.1.2.1, 2.1.2.2 | 2.1 | 2.1 | product-development-program.json, keyed section |
| ip-asset (moved from External relationships (decided)) | 2.1.3.1, 2.1.3.3 | 2.1.3 | 2.1 (lifted) | product-development-program.json, keyed section |
| anatomy-input (dropped: it mostly repeats facts kept elsewhere, EE-615; the code still names it) | 2.1.1.2 | 2.1.1.2 | 2.1 (lifted) | product-development-program.json, keyed section |
| anatomy-answers | 2.1.1.1 | 2.1.1.1 | 2.1 (lifted) | product-development-program/anatomy-answers/, one file per entry |
| bill-of-materials (today the data model says supply chain; a person placed it with Products, decision PD-3) | 2.1.4.1, 2.1.4.2 | 2.1.4 | 2.1 (lifted) | product-development-program.json, keyed section |
| requirement (moved from Strategy (decided); route foundation/requirements retired in the design) | 2.2.3.1, 2.2.3.2 | 2.2.3 | 2.2 (lifted) | product-ideas.json, keyed section |
| technology-assessment (schema not built) | 2.2.1.1, 2.2.1.2, 2.2.1.3 | 2.2.1 | 2.2 (lifted) | product-ideas.json, keyed section |
| bug (data model says products; C2.1's boundary table named Customer service) | 2.3.1.11, 2.3.1.12 | 2.3.1 | 2.3 (lifted) | product-development/bugs/, one file per entry |
| work-item (dropped: build work is kept on the project record, and a new type is added only if something does not fit, EE-615; the code still names it) | 2.3.1.1, 2.3.1.8, 2.3.1.9, 2.3.1.12 | 2.3.1 | 2.3 (lifted) | product-development/work-items/, one file per entry |
| warranty-policy (schema not built) | 2.3.1.5, 2.3.4.1, 2.3.4.2, 2.3.4.4 | 2.3 | 2.3 | product-development.json, keyed section |

The checker test confirms that if 2.3.2.4 also wrote requirement, T8 would put its owner at 2.0. In this draft 2.3.2.4 finalizes criteria on the capability instead.

Only a person marks a product or a capability live or retired, or Naive within a limit the business has set. An agent may propose the step, and its attempt is held (EE-610). The code holds this for a product, because what an agent writes of one waits for a person. It does not hold it yet for a capability, whose status any write may set.

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers | Read by |
|---|---|---|---|---|
| Input | market-study | 3.1 | 4 | 2.3.2 |
| Input | product-market-fit | Strategy (1.1), computed by 1.1.2.3 | computed | 2.1.1, 2.1.2, 2.3.2 |
| Input | competitor-signals | Strategy (1.1), computed by 1.1.1.2 | computed | 2.2.1 |
| Input | money-summary | Finance (9.0), computed | computed | 2.1.1, 2.1.2, 2.3.1, 2.3.4 |
| Input | goal | Strategy (1.2) | 2 | 2.1.1, 2.2.2, 2.2.3 |
| Input | strategic-initiative | Strategy (1.3) | 7 | 2.1.1 |
| Input | value-proposition | Strategy (1.2) | 1 | 2.1.1 |
| Input | business-model | Strategy (1.4) | 3 | 2.1.1 |
| Input | market-analysis | Strategy (1.1) | 3 | 2.1.1, 2.3.2 |
| Input | competitor | Strategy (1.1) | 3 | 2.1.1, 2.2.1, 2.2.2, 2.3.2 |
| Input | stakeholder-profile | Strategy (1.1) | 1 | 2.1.1, 2.2.2, 2.2.3, 2.3.1, 2.3.2 |
| Input | industry-anatomy | Strategy (1.1) | 4 | 2.1.3, 2.2.1, 2.2.3 |
| Input | constraints | Strategy (1.1) | 3 | 2.1.3, 2.2.1, 2.2.3 |
| Input | bet | Strategy (1.2) | 1 | 2.2.1 |
| Input | validation-problem | Strategy (1.1) | 1 | 2.2.2, 2.2.3, 2.3.2 |
| Input | validation-interview | Strategy (1.1) | 1 | 2.2.2, 2.2.3, 2.3.2 |
| Input | validation-feedback | Strategy (1.1) | 1 | 2.1.2, 2.2.2, 2.3.2 |
| Input | validation-pricing | Strategy (1.1) | 1 | 2.3.1, 2.3.2, 2.3.4 |
| Input | validation-plan | Strategy (1.1) | 1 | 2.3.2 |
| Input | budget | Finance (9.0) | 3 | 2.1.1, 2.3.1, 2.3.3 |
| Input | software-release | IT (8.0); 8.6.4 and 8.6.5 write it (decided) | 6 | 2.1.2, 2.1.4, 2.3.3 |
| Input | configuration-item | IT (8.0) | 5 | 2.1.3, 2.1.4 |
| Input | connection | IT (8.0) | 4 | 2.2.1, 2.2.3, 2.3.3 |
| Input | support-case | Customer service (6.0) | 20 | 2.1.2, 2.2.2, 2.2.3, 2.3.4, 2.3.5 |
| Input | support-policy | Customer service (6.0) | 6 | 2.2.3, 2.3.3, 2.3.4, 2.3.5 |
| Input | opportunity | Marketing and Sales (3.0) | 11 | 2.2.3, 2.3.2 |
| Input | marketing-design-system | Marketing and Sales (3.0) | 1 | 2.3.1 |
| Input | marketing-message | Marketing and Sales (3.0) | 4 | 2.3.4 |
| Input | obligation | Risk and compliance (11.0) | 2 | 2.1.3, 2.2.3, 2.3.4, 2.3.5 |
| Input | risk | Risk and compliance (11.0) | 8 | 2.1.3, 2.3.4, 2.3.5 |
| Input | supplier | Supply chain (4.0) | 4 | 2.1.4, 2.3.1, 2.3.3, 2.3.4, 2.3.5 |
| Input | purchase-order | Supply chain (4.0) | 4 | 2.1.4, 2.3.3 |
| Input | fixed-asset | Assets (10.0) | 11 | 2.1.4, 2.3.3 |
| Input | process | Capabilities (13.0) | 10 | 2.1.4, 2.3.3, 2.3.5 |
| Input | project | 0 | 9 | 2.3.1 |
| Input | team-plan | Human capital (7.0) | 8 | 2.3.1 |
| Input | relationship | 0 | 30 | 2.1.2, 2.3.2, 2.3.5 |
| Control | decision rights, publication policy, venture phase, the term engine (EE-095), obligations | venture (0) and Risk and compliance | | see the process contracts |
| Output | product, product-capability, requirement, version-scope, ip-asset, bill-of-materials, bug, warranty-policy | Products | | read by Strategy, Marketing and Sales, Customer service, IT, Supply chain, Finance, Capabilities, External relationships |
| Output (key documents, Compiled) | product roadmap (from capabilities and version scopes), product specification, market study | Products | | B9 |
| Mechanism | products agent, code, the founder (person-only acts) | | | |

Inputs with no producer: 17 record types before (product-capability, venture-goal, validation-product-market-fit, market-anatomy, release, knowledge-sources, glossary, raw-dump, idea-dump, requirement, deal, marketing-design-system, validation-team, team-plan, validation-plan, validation-operations-readiness, publication-policy); after, 0 (), each covered by a request in section 6. No input owned by Products lacks a writer.

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that has no producer today.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | software-release | 2.1.2 | IT (8.0): 8.6.4 and 8.6.5 write it (decided) | 0 producers today; replaces the unowned release input |
| RQ2 | software-release | 2.1.4 | IT (8.0) | joins RQ1 |
| RQ3 | software-release | 2.3.3 | IT (8.0) | joins RQ1 |
| RQ4 | configuration-item | 2.1.3 | IT (8.0) | 0 producers today; the software bill of materials for the licence check |
| RQ5 | configuration-item | 2.1.4 | IT (8.0) | joins RQ4 |
| RQ6 | project | 2.3.1 | Capabilities (13.0): 13.2.3 writes it (decided) | 0 producers today |
| RQ7 | team-plan | 2.3.1 | Human capital (7.0) | 0 producers today; joins Strategy's RQ3 |
| RQ8 | marketing-design-system | 2.3.1 | Marketing and Sales (3.0) | 0 producers today; needed for the experience specification |

Outbound: what a process asks of another owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 2.1.1 | budget for cost and quality targets | Finance (9.0), owner of budget |
| RO2 | 2.1.1 | open project for an offering change | Capabilities (13.0), owner of project (13.2.3) |
| RO3 | 2.1.2 | launch: campaign, support readiness, deployment | Marketing and Sales (3.0); Customer service (6.0), owner of support-policy; IT (8.0), owner of software-release |
| RO4 | 2.1.2 | retire: after-sales service, supply wind-down, public notice | Customer service (6.0); Supply chain (4.0); External relationships (12.0) |
| RO5 | 2.1.3 | legal matter on an infringement found | Risk and compliance (11.0), owner of legal-matter (decided) |
| RO6 | 2.1.3 | register regulatory obligations and submissions; train people | Risk and compliance (11.0), owner of obligation; Human capital (7.0) |
| RO7 | 2.1.4 | routing and process specification | Capabilities (13.0), owner of process |
| RO8 | 2.2.3 | post launch support model | Customer service (6.0), owner of support-policy; Service delivery (5.0), owner of service-level (split by service) |
| RO9 | 2.2.3 | consider a bundle | 2.1, owner of product (inside Products) |
| RO10 | 2.3.1 | project and team for the build | Capabilities (13.0), owner of project; Human capital (7.0), owner of team-plan |
| RO11 | 2.3.1 | trial of the delivery process | Capabilities (13.0), owner of process; Service delivery (5.0) |
| RO12 | 2.3.1 | design collaboration with a supplier | Supply chain (4.0), owner of supplier |
| RO13 | 2.3.2 | record the customer tests | Strategy (1.1), owner of validation-interview and validation-feedback; run by 1.1.2.1 (decision PD-1) |
| RO14 | 2.3.3 | materials, equipment and systems | Supply chain (4.0), owner of purchase-order; Assets (10.0), owner of fixed-asset; IT (8.0), owner of connection |
| RO15 | 2.3.3 | engineering or process change | IT (8.0), owner of change-request (8.6.3 writes it); Capabilities (13.0), owner of process |
| RO16 | 2.3.3 | install and validate delivery | IT (8.0), software-release (8.6.4, 8.6.5); Service delivery (5.0) |
| RO17 | 2.3.4 | supplier warranty terms | Supply chain (4.0), owner of supplier; the terms go on the contract, one record type for everyone outside the business, kept by External relationships (12.0) (EE-615) |
| RO18 | 2.3.4 | communicate the warranty | Marketing and Sales (3.0), owner of marketing-message; Customer service (6.0), owner of support-policy |
| RO19 | 2.3.5 | recall procedure and hazards | Capabilities (13.0), owner of process; Risk and compliance (11.0), owner of risk; Customer service (6.0) runs a recall (6.4) |

Requests from other functions that Products answers are listed in each asking function's view.

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | work-item | decided: a work item is a need and 2.3.1 writes it; read by 2.1.2, 2.3.3 and Capabilities 13.2.3 | 2.3 (writers 2.3.1.1, .8, .9, .12) | new record type, transactional, one file per item in product-development/work-items/ | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms); replaced 2026-12-26: reuse the project record, and add a new type only if something does not fit (EE-615) |
| N2 | warranty-policy | 2.3.4 output; read by Customer service 6.3.2 and 6.5.4 | 2.3 (writers 2.3.1.5, 2.3.4.1, .2, .4) | new record type, a record of its own, a keyed map per product | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N3 | technology-assessment | 2.2.1 output; read by 2.2.2 | 2.2 (writers 2.2.1.1 to 2.2.1.3) | new record type, a record of its own, a keyed map per technology; replaces the unowned knowledge-sources read | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N4 | product-capability | read 25 times across Naive, produced 0 times | 2.0 (17 writers in all three groups) | B5 step 5 quick path: the activities that create, design, finalize, launch and retire a capability declare the write; status needs a proposed value (schema change, not built) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N5 | version-scope | record type with no writer and no reader today | 2.1 (writers 2.1.1.5, 2.1.2.1, 2.1.2.2) | B5 step 5 quick path: launch planning declares the write; 2.3.3 and IT's software-release read it | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| venture-goal | 2.1.1, 2.1.2 | goals and initiatives carry what Products needs from it; 0 producers |
| icp | 2.1.1, 2.1.4, 2.2.1, 2.2.2, 2.2.3, 2.3.1, 2.3.2 | merged into the customer stakeholder profile (C3); read as stakeholder-profile |
| validation-product-market-fit | 2.1.1, 2.1.2, 2.3.2 | replaced by Strategy's computed product-market-fit; 0 producers |
| market-anatomy | 2.1.1, 2.1.3, 2.3.2 | market-analysis (Strategy 1.1) covers it, as in C2.1; 0 producers |
| money-account, spend-register | 2.1.1, 2.1.2, 2.2.1, 2.3.1, 2.3.4 | money-summary is derived from them (derive, don't read) |
| release | 2.1.2 | unowned and 0 producers; it is Naive's own release shell; replaced by software-release (IT) |
| knowledge-sources | 2.1.3, 2.2.1 | unowned, 0 producers; technology assessment (N3) reads Strategy's industry anatomy and IT's connections |
| glossary | 2.1.4 | unowned, 0 producers; classification terms come from the term engine (EE-095), a control |
| raw-dump, idea-dump | 2.2.2 | unowned, 0 producers; ideas enter through naive capture and the founder's act in a meeting |
| validation-team | 2.3.1 | unowned, 0 producers; team-plan (Human capital) covers it |
| deal | 2.2.3, 2.3.2 | deal is retired, opportunity kept (decided) |
| validation-operations-readiness | 2.3.3 | 0 producers; 2.3.3 asks the delivering functions and decides readiness itself |
| publication-policy | 2.3.5 | a venture control, not an input (joins Strategy's RQ13) |
| validation-solution | none today | not read: the product-capability supersedes it inside Products, so Strategy keeps it (answers C2.1 P5) |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (products) | level 1 trigger that opens the first runs of 2.1.1 (product card) and 2.3.1.11 (bugs); its summarize step is the decision on the first card | mapped (drafted, person confirms) |
| weekly-product-review | a scheduled run of 2.3.1.11 (bug triage) and 2.1.2.5 (post launch review) | mapped (drafted, person confirms) |

## 10. The To re-derive item, and the light fold's contract table

The light fold had one To re-derive item (row 1). Rows 2 to 7 settle its table of the contract each process should have.

| Item | Resolution |
|---|---|
| 1. 2.3.2 sends validation feedback by handoff | 2.3.2.2 raises request RO13 to Strategy 1.1, which owns validation-interview and validation-feedback and records the tests through 1.1.2.1. 2.3.2 ends in its own stored output (product-capability finalized), a compiled market study and a person's decision. No handoff remains (decision PD-1). (drafted, person confirms) |
| 2. 2.1.1 should declare version-scope (light fold 2.2) | 2.1.1.5 writes target dates on the version scope; 2.1.2.1 writes the scope and the founder commits it; 2.1.2.2 marks it shipped. Owner 2.1 by T8 (need N5). (drafted, person confirms) |
| 3. 2.1.3 has no output of its own (light fold 2.2) | ip-asset moves to Products (decided): 2.1.3.1 and 2.1.3.3 write it, owner 2.1. Regulatory duties go to Risk and compliance as requests RO5 and RO6. (drafted, person confirms) |
| 4. 2.2.1 research findings as evidence on Strategy's records (light fold 2.2) | Writing Strategy's records from Products would move their owner to the venture by T8. 2.2.1 writes its own technology-assessment (N3) and feasibility on proposed capabilities. (drafted, person confirms) |
| 5. 2.2.3 writes requirement (decided); 2.3.1 writes product-capability and anatomy-answers (light fold 2.2) | requirement: writers 2.2.3.1 and 2.2.3.2, owner 2.2; 2.3.2.4 finalizes criteria on the capability, not on the requirement, so the owner stays 2.2. anatomy-answers is written by 2.1.1.1, because Product Anatomy judges the portfolio; 2.3.1 writes product-capability and bugs, and its build work is kept on the project record (EE-615). (drafted, person confirms) |
| 6. 2.3.3 should commit version-scope as a person's act (light fold 2.2) | The commit moves to 2.1.2.1, which plans the launch; 2.3.3 ends in the person's decision that launch procedures are valid. This keeps version-scope inside 2.1. (drafted, person confirms) |
| 7. 2.3.5 has no output of its own (light fold 2.2) | 2.3.5 ends in the founder's decision on the recall strategy, with requests for the procedure (a process record, Capabilities) and the hazards (risk, Risk and compliance). Reusing existing types comes before adding one (B5 part 3 step 7); recall itself stays with Customer service. (drafted, person confirms) |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 2.1.1 | intake (a first run writes the first product card), a new proposed capability, Strategy's request to refine a business unit, or the quarterly portfolio review | product | product, anatomy-input, anatomy-answers, product-capability, version-scope, product-performance, portfolio-alignment, decision: concept selection, request: budget for targets, request: open project | product, anatomy-input, product-capability, bug, goal, strategic-initiative, value-proposition, business-model, market-analysis, competitor, stakeholder-profile, budget, money-summary, product-market-fit | 2.1 |
| 2.1.2 | a version is planned, IT reports a software release deployed, or a review date falls due (today's weekly-product-review runs 2.1.2.5) | version-scope | version-scope, product, product-capability, post-launch-review, decision: continue, change or stop, request: launch, request: retire | version-scope, product, product-capability, bug, work-item, software-release, validation-feedback, support-case, money-summary, product-market-fit, relationship | 2.1 |
| 2.1.3 | a capability moves to building, a new dependency appears in IT's configuration items, or an ip-asset renewal falls due | ip-asset | ip-asset, product, license-check, decision: reviews, request: legal matter, request: register obligations | ip-asset, product, product-capability, obligation, risk, industry-anatomy, configuration-item, constraints | 2.1 |
| 2.1.4 | a capability moves to building or live, a supplier or release changes, or a data access request arrives | product | product, bill-of-materials, traceability, decision: data access, request: process | product, bill-of-materials, product-capability, supplier, purchase-order, fixed-asset, software-release, configuration-item, process | 2.1 |
| 2.2.1 | Strategy's industry anatomy names a technology shift, a bet needs a technology, or the founder names one | technology-assessment | technology-assessment, product-capability | technology-assessment, product-capability, industry-anatomy, connection, constraints, bet, competitor, competitor-signals | 2.2 |
| 2.2.2 | feedback, a support case or a bug arrives, or the founder names an idea in a meeting | product-capability | product-capability | product, product-capability, bug, technology-assessment, validation-problem, stakeholder-profile, goal, validation-interview, validation-feedback, support-case, competitor | 2.0 |
| 2.2.3 | a capability is proposed with a score above the line, or an obligation or support policy changes | requirement | requirement, request: support model, request: consider bundle | requirement, product-capability, goal, stakeholder-profile, validation-problem, constraints, validation-interview, obligation, industry-anatomy, support-policy, support-case, opportunity, connection | 2.2 |
| 2.3.1 | a capability's requirements are accepted, or a bug is reported | product-capability | product-capability, work-item, bug, warranty-policy, request: project and team, request: delivery process trial, request: supplier collaboration | product, product-capability, requirement, work-item, bug, warranty-policy, project, team-plan, marketing-design-system, stakeholder-profile, validation-pricing, budget, supplier, money-summary | 2.0 |
| 2.3.2 | a capability has a working prototype | product-capability | product-capability, request: record market test, decision: continue, change or stop | product-capability, requirement, stakeholder-profile, validation-problem, validation-plan, validation-interview, validation-feedback, validation-pricing, market-analysis, competitor, opportunity, product-market-fit, relationship, market-study | 2.0 |
| 2.3.3 | the founder decided to continue after the market test, and a version scope is committed | decision: launch readiness | decision: launch readiness, initial-run-monitoring, request: prepare delivery, request: change | product-capability, version-scope, bug, work-item, process, connection, fixed-asset, supplier, purchase-order, budget, support-policy, software-release | B6 or B8 node |
| 2.3.4 | a capability is about to launch, or warranty claims cross a line | warranty-policy | warranty-policy, decision: warranty promise, request: supplier warranty terms, request: communicate warranty | warranty-policy, product, product-capability, bug, support-policy, support-case, obligation, risk, validation-pricing, supplier, marketing-message, money-summary | 2.3 |
| 2.3.5 | a capability is about to launch, or a P0 bug or a risk names a hazard | decision: recall strategy | decision: recall strategy, request: recall procedure, request: register hazards | product, product-capability, bug, support-policy, support-case, obligation, risk, supplier, process, relationship | B6 or B8 node |

## Findings for other views (not changed here)

- C2.1's boundary table names bug as Customer service's with 3 producers. The data model says products, and all three writers today are Products steps; by T8 bug is owned by 2.3. Customer service raises support cases and asks 2.3 to log a bug; it must not write bug, or T8 moves it to the venture.
- APQC 2.1.3.3 says patents and copyrights "are managed by Manage copyrights and patents [11062]", which is 12.4.6.1 in External relationships. With ip-asset decided for Products, 12.4.6.1 reads ip-asset and raises requests to 2.1; if it writes ip-asset, T8 moves it to the venture.
- product-capability's status has no proposed value (live, building, retired). 2.2.2 writes proposals, so the schema needs a proposed state (not built).
- requirement is read by IT (8.1.2, 8.1.4, 8.4.1, 8.5.1, 8.5.3 to 8.5.5) and Capabilities (13.2.3, 13.3.1). If 13.3.1 (establish quality requirements) writes requirement when C2.13 is re-derived, T8 moves requirement to the venture.
- work-item: no longer a record type of its own. Build work is kept on the project record, which Capabilities (13.2.3) writes, and a new type is added only if something does not fit (EE-615).
- B7 names one folder per function; transactional types here sit in product-development/bugs/ and product-development-program/anatomy-answers/. Today's routes are product/bugs and product/anatomy (a code change, not built).
- Strategy's RO6 (refine unit) and RQ1 and RQ2 (product-capability) are answered: RO6 is a trigger of 2.1.1, and product-capability has 17 declared writers.

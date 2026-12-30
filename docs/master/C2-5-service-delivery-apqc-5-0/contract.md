# Service delivery: owners, boundary, requests and needs

Up: [the Service delivery view](README.md)

Re-derived on 2026-12-15 under the metamodel. The four points the draft left as choices are settled: one by Torian's decision of 2026-12-21 and three by rules already decided. The view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository.

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| service-offer | 5.1.2.4, 5.1.2.5, 5.1.2.6, 5.1.2.7 | 5.1.2 | 5.1 (lifted) | service-delivery/governance-and-strategies.json, section service-offer |
| service-level | 5.1.1.2, 5.1.2.1, and IT's 8.1 (EE-614) | 0 | 0, the business | business/service-levels/<id>.json, one file per instance |
| service-engagement | 5.4.1.1, 5.4.1.2, 5.4.1.3, 5.4.1.4, 5.4.1.5, 5.4.1.6, 5.4.1.6.1, 5.4.1.6.2, 5.4.1.7, 5.4.2.1, 5.4.2.2, 5.4.2.3, 5.4.2.4, 5.4.2.5, 5.4.2.6, 5.4.2.7, 5.4.3.1, 5.4.3.3, 5.4.3.4, 5.4.3.5, 5.4.3.6, 5.4.3.7 | 5.4 | 5.4 | service-delivery/delivery-to-customers/service-engagements/<id>.json, one file per instance |
| service-system | 5.3.1, 5.3.2 | 5.3 | 5.3 | service-delivery/service-systems/<id>.json, one file per instance |
| service-run | 5.3.3, 5.3.4 | 5.3 | 5.3 | service-delivery/service-runs/<id>.json, one file per instance |

Written here and owned by the business, because Marketing and sales writes them too: `customer-requirement` (5.4.1.2 and 5.4.2.1 here) and `service-solution` (5.4.2.1, 5.4.2.2, 5.4.2.3, 5.4.2.6 and 5.4.2.7 here).

Folder and file names are head-noun titles of the process groups (B7), drafted (person confirms). The function's own file holds no section: no record type here is written across process groups. T8 would move the owner of service-engagement to 5.0 if 5.3.3 wrote it. It does not: one delivery of an operated service is a service-run. A customer's own level is a term 5.4.1.1 records on the engagement, not a service-level.

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | goal | Strategy (1.0), owner 1.2 | 2 | 5.1.1, 5.1.2 |
| Input | stakeholder-profile | Strategy (1.0), owner 1.1 | 1 | 5.1.2 |
| Input | customer-experience-strategy | Strategy (1.0), owner 1.2 | 3 | 5.1.2 |
| Input | product | Products (2.0) | 11 | 5.1.2 |
| Input | opportunity | Marketing and sales (3.0) | 11 | 5.2.1 |
| Input | sales-order | Marketing and sales (3.0), 3.5.4 | 5 | 5.3.3, 5.4.1 |
| Input | contract | External relationships (12.0), drafted by Marketing and sales (3.0) for a customer (EE-598) | 2 | 5.4.1, 5.4.3 |
| Input | supplier | Supply chain (4.0) | 4 | 5.1.2, 5.2.2, 5.3.1 |
| Input | purchase-order | Supply chain (4.0) | 4 | 5.4.3 |
| Input | support-case | Customer service (6.0) | 20 | 5.3.4 |
| Input | survey | Customer service (6.0), the customer part of survey | 7 | 5.1.1 |
| Input | people | Human capital (7.0) | 8 | 5.1.2, 5.2.1, 5.2.2, 5.2.3, 5.4.1 |
| Input | team-plan | Human capital (7.0) | 8 | 5.1.2, 5.2.2 |
| Input | skill | Human capital (7.0) | 1 | 5.2.1 |
| Input | shift-schedule | Human capital (7.0) | 1 | 5.2.2 |
| Input | training-record | Human capital (7.0), 7.3.4 | 3 | 5.2.3 |
| Input | timesheet | Human capital (7.0) | 1 | 5.1.1 |
| Input | connection | IT (8.0) | 4 | 5.3.1, 5.3.2 |
| Input | budget | Finance (9.0) | 3 | 5.2.2, 5.3.1 |
| Input | spend-register | Finance (9.0) | 3 | 5.1.1 |
| Input | forecast | the business (0), written by 9.1.2 | 3 | 5.2.1 |
| Input | invoice | Finance (9.0), 9.2.2 | 6 | 5.4.3 |
| Input | fixed-asset | Assets (10.0) | 11 | 5.3.1 |
| Input | lease | Assets (10.0) | 4 | 5.3.1 |
| Input | obligation | Risk and compliance (11.0) | 2 | 5.3.4, 5.4.1 |
| Input | activity | venture (0), decided E1 | 1 | 5.2.2 |
| Input | relationship | 0 | 30 | 5.2.1, 5.3.3, 5.4.1 |
| Control | function switch, decision rights, the decision classes legal-or-terms, public-commitment, spend-money, set-priorities and strategy-or-constitution, values, mission, venture phase | venture (0); values and mission from Strategy 1.2 | 0 for the switch and decision rights | see the process contracts |
| Output | service-offer, service-level, service-engagement, service-system, service-run, customer-requirement, service-solution | Service delivery | | read by Marketing and sales (offers, engagements), Customer service (service levels), Finance (engagements for billing), Strategy (1.2.8 reads delivery experience) |
| Output (Compiled) | service-catalogue (5.1.2), engagement close report (5.4.3) | Service delivery | | B9 |
| Output (Request) | RO1 to RO17 (section 6) | | | the owning functions |
| Mechanism | service delivery agent, code, a person in the delivery role (person-only acts) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that no workflow produces today.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | stakeholder-profile | 5.1.2 | Strategy 1.1 (1.1.4.2 writes it in C2.1) | 0 producers today; the customer profile shapes each offer |
| RQ2 | customer-experience-strategy | 5.1.2 | Strategy 1.2 (1.2.8 writes it in C2.1) | 0 producers today |
| RQ3 | team-plan | 5.1.2 | Human capital (7.0) | 0 producers today; joins Strategy's RQ3 |
| RQ4 | team-plan | 5.2.2 | Human capital (7.0) | joins RQ3 |
| RQ5 | skill | 5.2.1 | Human capital (7.0) | 0 producers today; the skills taxonomy |
| RQ6 | shift-schedule | 5.2.2 | Human capital (7.0) | 0 producers today |
| RQ7 | training-record | 5.2.3 | Human capital (7.0), 7.3.4 | 0 producers today; test results that make a performer qualified |
| RQ8 | timesheet | 5.1.1 | Human capital (7.0) | 0 producers today; hours behind the engagement margin |
| RQ9 | sales-order | 5.3.3 | Marketing and sales (3.0), 3.5.4 | 0 producers today; a run is for a sold service |
| RQ10 | sales-order | 5.4.1 | Marketing and sales (3.0), 3.5.4 | joins RQ9 |
| RQ11 | contract | 5.4.1 | External relationships (12.0), drafted by 3.5.3 (EE-598) | 0 producers today; the signed terms an engagement opens from |
| RQ12 | contract | 5.4.3 | External relationships (12.0) | joins RQ11 |
| RQ13 | forecast | 5.2.1 | Finance (9.0), 9.1.2; the business owns it | 0 producers today; one forecast (C1 R7) |
| RQ14 | invoice | 5.4.3 | Finance (9.0), 9.2.2 | 0 producers today; payments read back at close |
| RQ15 | survey | 5.1.1 | Customer service (6.0), the customer part of survey | 0 producers today; results of RO1 |
| RQ16 | function-switch | 5.0 | venture (0) | control; code proposes the switch on a decision card and only a person signs it |
| RQ17 | decision rights | 5.1.1 | venture (0) | control; person-only (joins Strategy's RQ10) |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 5.1.1 | delivery satisfaction survey for each closed engagement | Customer service (6.0), owner of customer-survey (6.5.x) |
| RO2 | 5.1.2 | list price for each offer | Marketing and sales (3.0), owner of price-list (3.3.3) |
| RO3 | 5.1.2 | retired 2026-12-21: 5.1.2.2 writes the labor policy for delivery as Service delivery's own policy | none |
| RO4 | 5.2.1 | service demand lines in the forecast, with the customers' input as evidence | Finance (9.0), whose 9.1.2 writes the forecast; its owner is the business (0) |
| RO5 | 5.2.2 | staffing and shifts for a covered gap | Human capital (7.0), owner of team-plan and shift-schedule |
| RO6 | 5.2.2 | subcontracted skills or capacity | Supply chain (4.0), owner of requisition (4.2.4) |
| RO7 | 5.2.2 | skills the offers need, in the skills taxonomy | Human capital (7.0), owner of skill |
| RO8 | 5.2.3 | delivery training: who learns what, when, and the test | Human capital (7.0), owner of training-plan and training-record (7.3.4) |
| RO9 | 5.2.3 | training materials for each offer's procedure | Capabilities (13.0), owner of knowledge-article (13.5) |
| RO10 | 5.3.1 | a missing system part | IT (8.0) for connection; Assets (10.0) for fixed-asset and lease; Supply chain (4.0) for supplier |
| RO11 | 5.3.4 | remedy owed under a service level (credit or extension) | Finance (9.0), owner of invoice (9.2.2), for a credit |
| RO12 | 5.3.4 | tell the customer of a missed promise | Marketing and sales (3.0), the customer relationship's port; sent as a message kind (B13) |
| RO13 | 5.4.2 | buy a solution part | Supply chain (4.0), owner of requisition (4.2.4) |
| RO14 | 5.4.3 | bill the final amount | Finance (9.0), owner of invoice (9.2.2) |
| RO15 | 5.4.3 | harvested knowledge as articles | Capabilities (13.0), owner of knowledge-article (13.5) |
| RO16 | 5.4.3 | close subcontract orders | Supply chain (4.0), owner of purchase-order |
| RO17 | 5.4.3 | update the customer record with the closed engagement | Marketing and sales (3.0), owner of customer |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | service-system | 5.3.1 output; read by 5.2.2, 5.3.2, 5.3.3 and 5.4.1 (readiness); no record holds the parts an offer runs on | 5.3 (writers 5.3.1, 5.3.2) | new record type, master, one record for each system, which names its offer; parts cite connection, fixed-asset, lease and supplier records; state planned, starting, live, held, retired; the elements are APQC, so no membership test on an element | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built: its schema, its lifecycle and its route |
| N2 | service-run | 5.3.3 output; read by 5.2.1 and 5.3.4; no record holds one delivery of an operated service | 5.3 (writers 5.3.3, 5.3.4) | new record type, transactional, one file per run; fixed once its review window closes | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built: its schema, its lifecycle and its route |
| N3 | service-level | read by 5.1.1, 5.3.4 and 5.4.1; 0 producers today | the business (writers 5.1.1.2 and 5.1.2.1 here, and IT's 8.1) | B5 step 5 quick path: 5.1.1.2 and 5.1.2.1 declare the write; split by service (E2): support response targets stay in Customer service's support-policy; an IT service level is a service-level record too, which names the IT service (EE-614); drop kind supplier (it lives in the supply agreement) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built in part: 5.1.1.2, 5.1.2.1 and 8.1.5 name it as an output and it belongs to the business; no program here writes it yet, and the kind supplier is still in its schema |
| N4 | service-engagement (fields) | APQC 5.4.1.4 to 5.4.1.6.2, 5.4.3.6 name objectives, readiness, assignments, people objectives, engagement rules and lessons that no field holds | 5.4 (writers 5.4.x) | schema change on the renamed type: add those fields; drop the ids of the deleted transfer record type (C1 R4); fix the PCF ids it cites (5.3 is now 5.4, changes are 5.4.2.4 to 5.4.2.5) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built in part: objectives, readiness, assignments and engagement_rules are fields; the rest is under [Open work](README.md#open-work) |
| N5 | service-offer (fields) | 5.1.2.4, 5.1.2.5 and 5.1.2.7 write constraints, step skills and workplace requirements that no field holds; 5.3.3 needs to know an offer runs as repeated runs | 5.1 (writers 5.1.2.x) | schema change: add delivery_mode (engagement or operated), skills per procedure step, requirements; remove price and currency (R7: one price, in price-list) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built in part: skills, constraints, places and equipment are fields; the rest is under [Open work](README.md#open-work), and price and currency are still in its schema |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| evidence | 5.1.1, 5.3.3, 5.3.4, 5.4.2, 5.4.3 | unowned, 0 producers; evidence is the timeline's fixed acts (B13), not an input record |
| venture-goal | 5.1.1, 5.1.2 | goal (Strategy 1.2) carries what delivery serves; read the goal, not the venture's whole aim |
| validation-team | 5.2.1, 5.2.2, 5.2.3, 5.4.1 | unowned, 0 producers; people and team-plan (Human capital) hold who can deliver |
| validation-pricing | 5.1.2 | price lives in Marketing and sales' price-list (R7); 5.1.2 requests it (RO2) |
| process | 5.2.3 | the offer's own procedure (5.1.2.5) is what training teaches |
| opportunity | 5.4.1 | the signed agreement and sales order supersede the opportunity; kept in 5.2.1 |
| connection | 5.1.2, 5.2.2, 5.4.2 | system parts are planned in 5.3.1 and read there and in 5.3.2 |
| fixed-asset | 5.1.2 | as connection: planned in 5.3.1 |
| customer | 5.1.1, 5.1.2, 5.3.2, 5.3.4, 5.4.2, 5.4.3 | 5.1.2 reads the customer stakeholder profile instead; the others reach the customer through the engagement or run |
| support-case | 5.3.3 | kept only in 5.3.4, which assures against complaints |
| product | 5.4.2 | the offer names its product; kept in 5.1.2 |
| budget | 5.4.3 | the engagement carries its agreed price; margin is computed (engagement-margin) |
| supplier | 5.4.3 | release goes through the subcontract purchase orders (RO16) |
| team-plan | 5.2.1, 5.2.3 | capacity is planned in 5.2.2; kept in 5.1.2 and 5.2.2 |
| activity | 5.2.1 | founder time is capacity, read in 5.2.2 only |
| engagement and service-offer as sibling reads | 5.3.1, 5.3.2, 5.3.3, 5.3.4 (offer kept where used) | an import names only what the process uses (B8) |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (service-delivery) | level 1 trigger after a person switches function 5 on: opens first runs of 5.1.2 (offers) and 5.4.1 (running engagements); its writes are declared by those processes | mapped (drafted, person confirms) |
| weekly-engagement-review | a scheduled run of 5.4.2 for each active engagement (update-status, log-changes, prepare-deliveries), reading engagement-margin (5.1.1.2) and resource-plan (5.2.2); close-and-review is a run of 5.4.3.1 | mapped (drafted, person confirms) |
| skill engagement-delivery | method for 5.4 (statement of work to close); stays a skill, not an element | mapped (drafted, person confirms) |

## 10. The To re-derive item and the brief's notes

| Item | Resolution |
|---|---|
| 1. handoff is still a record type owned here | C1 E1 decided the venture owns handoff, activity and activity-summary, and R4 drops handoff as a concept. In this draft no step of function 5 writes handoff: each of today's 39 handoff-writing steps here is replaced by the precise record (service-engagement, service-system, service-run, service-level), a Computed output, or a B8 request to the owning function (RO1 to RO17). The type is not the record of a B8 request: that is the request record type with its own node kind (B13). 5.4.2 reads handoff (venture) for agent work on a deliverable, and the engagement keeps handoff ids as references only. Whether the venture later retires handoff is a venture question, outside this view. |
| 2. service-level splits by service (brief, E2) | This function keeps the promises about delivered services: the standard per offer and a customer's own promise (5.1.1.2), and delivery goals as kind internal (5.1.2.1). IT writes the type too, so T8 gives the business as its owner, and its records are in business/service-levels/. Support response targets are Customer service's support-policy (6.1.5); an IT service level, which IT writes (8.1.5), is a service-level record that names the IT service (EE-614); a supplier's promise lives in the supply agreement (Supply chain). |
| 3. engagement is renamed service-engagement (brief) | Applied throughout. The rename also removes the clash with C3's engagement program (a run with a counterpart), which shares the word. |
| 4. functions 4 and 5 are switches (brief) | Function 5 runs only while a person has switched it on (a venture control, RQ16). Off, every element of 5.0 is switched off with a reason (B1, lasting test), its records stay readable, and a request addressed to a function 5 owner fails at once as switched off and becomes a decision card to switch it on, not a need. Inside 5.0, 5.3.3 runs only for offers whose delivery mode is operated, and 5.4 only for offers delivered as engagements. |
| 5. the light fold's boundary outputs (team-plan at 5.2.1, shift-schedule at 5.2.2) | Both are Human capital's records. They are now requests (RO5, RO7) from 5.2.2, and 5.2.1 no longer reads team-plan. |
| 6. processes with no own output today (5.2.1, 5.3.1) | 5.2.1 ends in Computed service-demand plus a decision and a request to Finance; 5.3.1 writes service-system (N1). No process ends in a handoff. |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 5.1.1 | an offer is first approved, a governance review falls due, or 5.3.4 reports a shortfall pattern | service-level | service-level, engagement-margin, decision: delivery governance, decision: delivery direction, request: delivery satisfaction survey | service-offer, service-engagement, service-performance, goal, spend-register, timesheet, survey | 5.1 |
| 5.1.2 | a direction decision from 5.1.1, a product line that sells a service, or a shortfall cause from 5.3.4 | service-offer | service-offer, service-level, resource-availability, service-catalogue, labor policy (Service delivery's own), request: list price | goal, stakeholder-profile, customer-experience-strategy, product, supplier, people, team-plan, service-performance | 5.1 |
| 5.2.1 | weekly, or when an opportunity changes stage or an engagement is signed or closed | service-demand | service-demand, skill-gap, resource-forecast-accuracy, decision: agreed demand, request: service demand lines in the forecast | opportunity, service-offer, service-engagement, service-run, skill, people, forecast, relationship | computed |
| 5.2.2 | the service demand or an engagement's assignments change, or weekly | resource-plan | resource-plan, decision: cover capacity gap, request: staffing and shifts, request: subcontract, request: skills taxonomy | service-demand, skill-gap, service-engagement, service-system, people, team-plan, shift-schedule, activity, supplier, budget | computed |
| 5.2.3 | an offer's procedure changes, a new person or agent joins delivery, or the skill gap names a missing skill | delivery-readiness | delivery-readiness, training-effectiveness, request: delivery training, request: training materials | service-offer, skill-gap, people, training-record | computed |
| 5.3.1 | an offer is approved or changes its requirements, or the service demand outgrows a system's capacity | service-system | service-system, request: system part | service-offer, service-demand, connection, fixed-asset, lease, supplier, budget | 5.3 |
| 5.3.2 | a planned service system is complete, or before an engagement's first deliverable on a new offer | service-system | service-system, decision: go live | service-system, service-offer, connection | 5.3 |
| 5.3.3 | a scheduled run falls due under a live system and a sold service | service-run | service-run | service-system, service-offer, sales-order, relationship | 5.3 |
| 5.3.4 | a review window of a service level closes, a run is missed, or a support case names a delivered service | service-performance | service-performance, service-run, request: remedy, request: tell the customer | service-run, service-engagement, service-level, support-case, obligation | computed |
| 5.4.1 | a customer agreement is signed or a sales order for a service offer is recorded | service-engagement | service-engagement, customer-requirement | contract, sales-order, service-offer, service-level, service-system, people, obligation, relationship, customer-requirement | 5.4 |
| 5.4.2 | an engagement is active and a deliverable is due to start, or a change is raised | service-engagement | service-engagement, customer-requirement, service-solution, decision: proceed with change, request: buy solution part | service-engagement, service-offer, customer-requirement, service-solution | 5.4 |
| 5.4.3 | every deliverable is accepted, or a person cancels the engagement | service-engagement | service-engagement, engagement close report, request: bill final amount, request: harvest knowledge, request: close subcontract orders, request: update customer | service-engagement, engagement-margin, invoice, purchase-order, contract | 5.4 |

## Findings for other views (not changed here)

- service-offer holds a price and currency, and Marketing and sales owns price-list (3.3.3). R7 keeps one price, in price-list; the offer cites it (N5, RO2).
- The engagement's `changes` (scope changes) and IT's change-request (8.6.3) share the word change; they are different records. The glossary should say so.
- C3's engagement program and this function's engagement shared a word; the rename to service-engagement settles it in the design, and the code still uses `engagement` (route service-delivery/engagements).
- 5.2 stores nothing: all of its results are Computed, decisions or requests. No process group has a master record of its own (EE-641), so nothing is missing.
- C1 R7 (one forecast, owned by the business) is applied: 5.2.1 computes service-demand and requests the forecast lines from Finance (RO4). Supply chain's 4.1.2 writes its own forecast (EE-658).
- labor policy: under the decision of 2026-12-21 each function writes its own policies, so 5.1.2.2 writes it, RO3 is retired, and the placement rule puts policy at the venture.
- activity is written by the command `naive activity --write`, not by any workflow, so contracts count 0 producers; this view counts the command as one.

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Service delivery is a request (`B8:request`). |
| The decisions view | The switch, a go-live and a change of scope are decisions or signed acts (`B6:decision`). |
| The programs view | Each process run is pinned and bounded (`B15:workflow-run`). |
| The connections view | A service system's parts cite connections (`C5:connection`). |
| The Strategy view | Owner of goals, the customer profile and the customer experience strategy (`C2.1:goal`). |
| The Marketing and sales view | Owner of sales orders and the price list; the port to the customer. |
| The External relationships view | Keeps every contract, a customer's too (EE-598). |
| The Human capital view | Owner of people, the team plan, skills, shifts and training. |
| The Finance view | Owner of invoices and budget, and a writer of the business's one forecast: 5.2.1 computes demand and asks for the lines. |
| The Supply chain view | Owner of requisitions and purchase orders for subcontracted work. The other function that is a switch. |
| The Customer service view | Owner of the support policy, with its own response targets, and of surveys. |
| The IT view | Owner of connections. It writes IT's own service levels. |
| The venture view | Rules R1 to R10; rule R7 keeps one price and one forecast; owner of the function switch, of activity and of policy. |
| The ownership view | Where the records live for the record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The shared lifecycle rules the kind model instances. |

## Decisions

Three points the December draft left as choices are settled by rules already decided, and two decisions of Torian's are applied.

| Point | Result | What gives it |
|---|---|---|
| Whether the resource plan is a record | the rule gives: computed, so the process group 5.2 stores nothing | no fact is stored twice: the plan is computed from demand, people, the team plan and assignments |
| Where one delivery of an operated service is recorded | the rule gives: a service run, a new type owned by 5.3 | need N2, accepted 2026-12-15; the placement rule over writers 5.3.3 and 5.3.4 |
| Who writes a customer's own service level | the rule gives: 5.4.1.1 records it as a term on the engagement, owner 5.4; the standard service level stays with 5.1.1.2 and 5.1.2.1, and because IT writes the type too, its owner is 0, the business | APQC's wording for 5.4.1.1, then the placement rule; no fact is stored twice |
| Who switches the function on | code computes that the function is needed and raises a decision card; only a person switches it on | Torian, 2026-12-21 08:22Z, decision card cmsg_01TRojivaFzywKqAKrsycdv82a4phDAtuqZXcSjD1V31MM |
| Who writes the labor policy for delivery | 5.1.2.2 writes it as Service delivery's own policy; the placement rule puts policy at the venture. One outbound request is retired | Torian, 2026-12-21 08:22Z, decision card cmsg_01TRojivaFzywKqAKrsycdv8DsRoCPRjGDczf3VidA6Rst |

| Id | Decision | Agreed |
|---|---|---|
| | Needs N1 to N5 are accepted as design. | Torian, 2026-12-15 08:40Z |
| | The engagement record type is renamed service-engagement. | Torian, 2026-12-14 05:09Z |
| | A question a decided rule settles is not put to a person; the rule is applied and reported. | Torian, 2026-12-21 07:27Z, message cmsg_01TRojivaFzywKqAKrsycdv8TfcDbXrG7UfFj1WFLAYDpB |
| EE-348 | Every kind has a build contract. | the kind contract in [`kinds/`](kinds/) |

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page.
- The "To re-derive" item is closed. No step of Service delivery writes a handoff: each is replaced by the precise record, a computed output or a request (the contract page, section 10).
- The draft's four person choices are replaced by the table under Decisions.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: the section 6 reference replaced by the decision time; E1 linked to the venture view.

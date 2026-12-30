# Assets: owners, boundary, requests and needs

Up: [the Assets view](README.md)

Re-derived on 2026-12-15 under the metamodel. Two points the draft left as choices are settled by rules already decided; the view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository. Homes follow B7: a master or reference type is a record of its own under its owner; a transactional type is one file per instance in a folder named after the type, under the owner's name.

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided. The table holds the 14 record types of the re-derivation; the types built since are in [`record-types.json`](../../../packages/naive/src/functions/assets/record-types.json), and [Build contracts](README.md#build-contracts) gives the owner of each that has a lifecycle.

| Record type | Writers | Lowest common ancestor | Owner | Home (B7) |
|---|---|---|---|---|
| fixed-asset | 10.1.3.1, 10.1.4.1, 10.1.4.2, 10.2.4.3, 10.3.2.4, 10.4.2, 10.4.3, 10.4.4, 10.4.5, 10.4.7, 10.4.10.4 | 10.0 | 10.0 | assets/assets.json, section |
| lease | 10.1.2.4, 10.1.3.1, 10.1.3.2, 10.4.10.4 | 10.0 | 10.0 | assets/assets.json, section |
| work-order | 10.1.2.5, 10.2.3.3, 10.2.3.4, 10.2.3.5, 10.2.4.2, 10.2.4.5, 10.3.2.1, 10.3.2.2, 10.3.2.3, 10.3.2.5, 10.3.3.1, 10.3.3.2, 10.3.3.3, 10.3.3.4, 10.3.3.5, 10.4.10.1, 10.4.10.2 | 10.0 | 10.0 | assets/work-orders/, one file per entry |
| access-grant | 10.1.4.3, 10.2.4.4, 10.4.10.4 | 10.0 | 10.0 | assets/assets.json, section |
| property-option | 10.1.1.3, 10.1.2.2, 10.1.2.3 | 10.1 | 10.1 | assets/asset-acquisition/property-options/, one file per entry |
| permit | 10.2.2.3, 10.2.4.1 | 10.2 | 10.2 | assets/asset-construction/permits/, one file per entry |
| maintenance-plan | 10.3.1.1, 10.3.1.3, 10.3.1.4, 10.3.1.5, 10.3.1.6, 10.3.1.7, 10.3.2.6 | 10.3 | 10.3 | assets/asset-maintenance/maintenance-plans/, one file per entry |
| hazardous-substance | 10.4.8, 10.4.11.1, 10.4.11.3 | 10.4 | 10.4 | assets/asset-end-of-life.json, section |
| waste-manifest | 10.4.11.7, 10.4.11.8 | 10.4.11 | 10.4 (lifted) | assets/asset-end-of-life/waste-manifests/, one file per entry |
| property-strategy (no type of its own: [where its contents go](../../../packages/naive/src/functions/assets/needed-types.md#the-6-that-get-no-type)) | 10.1.1.1, 10.1.1.2, 10.1.2.1 | 10.1 | 10.1 | assets/asset-acquisition.json, section |
| capital-plan (no type of its own: the maintenance plan holds it, Torian 2026-12-26) | 10.2.1.1, 10.2.1.3 | 10.2.1 | none of its own | the capital lines of the maintenance plan |
| construction-plan | 10.2.2.1, 10.2.2.2, 10.2.2.4, 10.2.2.5, 10.2.3.1 | 10.2 | 10.2 | assets/construction-plans/, one file per entry |
| take-back-route | 10.4.4 | 10.4.4 | 10.4 (lifted) | assets/take-back-routes/, one file per entry |
| part-disposition | 10.4.5, 10.4.6, 10.4.7 | 10.4 | 10.4 | assets/part-dispositions/, one file per entry |

The folders this gives (B7), named, never numbered. The register, the leases, the access grants, the property strategy and the hazardous substances are each a record of their own as well (EE-641, EE-675), and their files' names are not decided.

```
assets/
  work-orders/                # one file per work order (function-owned, transactional)
  asset-acquisition/property-options/
  construction-plans/  part-dispositions/  take-back-routes/
  asset-construction/permits/
  asset-maintenance/maintenance-plans/
  asset-end-of-life/waste-manifests/
```

Four types of the table sit at 10.0 because every stage of an asset's life writes them: acquisition registers an item, construction registers what it builds, maintenance updates status and next due date, and end of life closes it. `cost-estimate`, `safe-work-permit` and `asset-condition` sit there too, because activities of two process groups write each. The checker test confirms that a Finance writer at sale would fail the owner check; in this draft Finance only reads the register and is asked to record the proceeds (RO12).

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | goal | Strategy (1.0), owner 1.2 | 2 | 10.1.1, 10.2.1 |
| Input | strategic-initiative | Strategy (1.0), owner 1.3 | 7 | 10.1.1 |
| Input | team-plan | Human Capital (7.0) | 8 | 10.1.1, 10.1.2, 10.2.1 |
| Input | people | Human Capital (7.0) | 8 | 10.1.3, 10.1.4, 10.3.2 |
| Input | budget | Finance (9.0) | 3 | 10.1.1, 10.1.2, 10.2.1, 10.3.1 |
| Input | spend-register | Finance (9.0) | 3 | 10.2.1 |
| Input | supplier | Supply Chain (4.0) | 4 | 10.2.2, 10.2.3, 10.3.1, 10.3.2, 10.4.8, 10.4.11 |
| Input | purchase-order | Supply Chain (4.0) | 4 | 10.2.3 |
| Input | supplier-contract | External Relationships (12.0), as `contract`, the one type for every party outside (EE-598) | 2 | 10.3.2 |
| Input | risk | Risk and Compliance (11.0) | 8 | 10.1.2, 10.2.2, 10.2.4, 10.3.2, 10.4.5, 10.4.8, 10.4.10, 10.4.11 |
| Input | obligation | Risk and Compliance (11.0) | 2 | 10.4.7, 10.4.9, 10.4.10, 10.4.11 |
| Input | product | Products (2.0) | 11 | 10.2.2, 10.4.4 |
| Input | connection | IT (8.0) | 4 | 10.4.2 |
| Control | decision rights (decision classes spend-money, legal-or-terms, irreversible-data-change, ownership-or-control, cancel-or-downgrade, set-priorities), publication policy, venture phase | venture (0) | | see the process contracts |
| Control | capitalization threshold and capital project approval | Finance (9.0) | | 10.1.3, 10.2.1 |
| Control | building codes, hazardous goods, waste and transport rules (as obligations) | Risk and Compliance (11.0) | | 10.2.2, 10.4.7 to 10.4.11 |
| Output | fixed-asset (the register) | Assets (10.0) | | Finance 9.1.3, 9.1.4, 9.3.2, 9.3.3, 9.4.1, 9.4.2, 9.6.1, 9.9.2; IT 8.6.4, 8.7.4, 8.7.6, 8.7.7; Products 2.1.4, 2.3.3; Service Delivery 5.1.2, 5.3.1; Supply Chain 4.3.1, 4.3.2; Capabilities 13.9.1 (from today's workflows) |
| Output | lease | Assets (10.0) | | Finance 9.1.4, 9.3.3, 9.4.1; Risk and Compliance 11.1.2, 11.2.1, 11.3.4, its intake and weekly compliance check; Capabilities 13.9.1, 13.9.2; Service Delivery 5.3.1; Supply Chain 4.1.6 |
| Output | the capital lines of maintenance-plan (N2) | Assets (10.3) | | Finance 9.4.1, which approves and does not write it |
| Output | access-grant, hazardous-substance, waste-manifest, permit | Assets | | Risk and Compliance (controls and audits); IT for the access and permission pair (C1 R7) |
| Output (compiled) | asset-return, handover-pack, audit-pack | Assets | | B9; the return is filed through Risk and Compliance |
| Mechanism | assets agent, code, the founder (person-only acts) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | team-plan | 10.1.1 | Human Capital (7.0) | 0 producers today; joins Strategy's RQ3 (one request per missing record, B8) |
| RQ2 | team-plan | 10.1.2 | Human Capital (7.0) | joins RQ1 |
| RQ3 | team-plan | 10.2.1 | Human Capital (7.0) | joins RQ1 |
| RQ4 | strategic-initiative | 10.1.1 | Strategy (1.0), owner 1.3 | 0 producers in today's code; answered by the C2.1 re-derivation, whose 1.3 processes declare the writes |
| RQ5 | supplier-contract | 10.3.2 | External Relationships (12.0), owner of `contract` (EE-598) | 0 producers today (contract sits in External Relationships with no writer); 10.3.2.7 needs the service levels a supplier promised |

Outbound: what a process asks of another owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 10.1.2 | plan construction (permits or a build for a fit-out) | 10.2 inside Assets, owner of construction-plan and permit |
| RO2 | 10.1.4 | ship equipment | Supply Chain (4.0), owner of shipment (0 producers today) |
| RO3 | 10.2.1 | secure financing | Finance (9.0): raising money is Finance's (decided); 9.4.1 approves capital projects |
| RO4 | 10.2.3 | obtain resources | Supply Chain (4.0), owner of purchase-order |
| RO5 | 10.2.3 | retire replaced asset | 10.0, owner of fixed-asset, which runs 10.4.2 |
| RO6 | 10.2.4 | report hazard | Risk and Compliance (11.0), owner of risk |
| RO7 | 10.3.1 | replace instead of repair | 10.2 inside Assets, writer of the capital lines |
| RO8 | 10.3.2 | report hazard | Risk and Compliance (11.0), owner of risk (joins RO6) |
| RO9 | 10.4.1 | replacement | 10.2 inside Assets, writer of the capital lines (joins RO7) |
| RO10 | 10.4.2 | end connections | IT (8.0), owner of connection and configuration-item |
| RO11 | 10.4.2 | stop spend | Finance (9.0), owner of spend-register |
| RO12 | 10.4.3 | record proceeds | Finance (9.0), owner of journal-entry (9.3.3 fixed-asset accounting) |
| RO13 | 10.4.4 | product take-back | Supply Chain (4.0), owner of returns (reverse logistics); Products (2.0) is told through its product record |
| RO14 | 10.4.8 | ship hazardous material | Supply Chain (4.0), owner of shipment (0 producers today) |
| RO15 | 10.4.9 | file return | Risk and Compliance (11.0), owner of filing (0 producers today) |
| RO16 | 10.4.10 | monitoring obligation | Risk and Compliance (11.0), owner of obligation |
| RO17 | 10.4.11 | register obligation | Risk and Compliance (11.0), owner of obligation (joins RO16 when both arrive at once) |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | property-strategy | 10.1.1 output; read by 10.1.2 and 10.2.2 | 10.1 (writers 10.1.1.1, 10.1.1.2, 10.1.2.1) | new record type, a record of its own: requirements, market evidence and the current position | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); replaced 2026-12-26 (Torian): no type of its own, each need is a requirement and the choice is a decision |
| N2 | capital-plan | 10.2.1 output; 10.2.1.1 writes its lines in maintenance-plan.capital_lines | 10.2 (writers 10.2.1.1, 10.2.1.3) | new record type, a record of its own; capital_lines leave maintenance-plan, so maintenance-plan keeps one writer group (10.3) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); replaced 2026-12-26 (Torian): no type of its own, the lines stay in maintenance-plan |
| N3 | construction-plan | 10.2.2 output | 10.2 (writers 10.2.2.1, .2, .4, .5 and 10.2.3.1) | new transactional record type, one file per build: strategy, milestones, design, resources, schedule | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built |
| N4 | take-back-route | 10.4.4 output | 10.4 (writer 10.4.4) | new master type, a record of its own | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built |
| N5 | part-disposition | 10.4.5 to 10.4.7 output; APQC 10.4.6 asks for an audit trail of every part | 10.4 (writers 10.4.5, 10.4.6, 10.4.7) | new transactional type, one file per part: source asset, reason, destination, evidence | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built |

Each need but N1 and N2 is a new record type written by APQC elements, so no element is amended and no membership test runs. Each still goes to a person as a need (B5).

## 8. Reads deleted (delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| spend-register | 10.1.1, 10.1.2, 10.1.3, 10.1.4, 10.2.2, 10.2.3, 10.2.4, 10.3.1, 10.3.2, 10.3.3, 10.4.1 to 10.4.11 | cost lives on the work order, lease and capital plan lines, each citing its spend line; derive, don't read. Kept only for 10.2.1.2, which compares spend with the plan |
| budget | 10.1.3, 10.2.2, 10.2.3, 10.3.2, 10.4.1, 10.4.10 | the capital plan and the maintenance plan carry the cost lines; budget is read only where a plan is set (10.1.1, 10.1.2, 10.2.1, 10.3.1) |
| people | 10.1.1, 10.1.2, 10.2.1, 10.2.3, 10.2.4, 10.3.1, 10.3.3, 10.4.1, 10.4.2, 10.4.10, 10.4.11 | custodians are on the register and site holders on access grants; people is read only where people move or are checked (10.1.3, 10.1.4, 10.3.2) |
| venture-goal | 10.1.1 | Strategy's goals carry it (1.2.6, owner 1.2) |
| validation-team | 10.1.4 | 0 producers and no owner; the people record says who is in the team |
| risk | 10.4.7, 10.4.9 | the obligation (Risk and Compliance) carries the rules these follow |
| supplier | 10.3.3, 10.4.6 | the work order names its supplier |
| purchase-order | 10.4.6 | spares are bought through the requests of 10.2.3 and 10.3.2; the trail is part-disposition |
| inventory-item (light fold, 10.4.6) | 10.4.6 | APQC 10.4.6 is an audit trail of end-of-life parts, Assets' own record (N5); 0 producers |
| shipment (light fold, 10.4.8) | 10.4.8 | not read: 10.4.8 asks Supply Chain to make one (RO14); 0 producers |
| filing (light fold, 10.4.9) | 10.4.9 | not read: 10.4.9 asks Risk and Compliance to file (RO15); 0 producers |
| decisions route | every process | a decision is a B6 node that evidence attaches to, not a record input |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (assets) | a trigger that runs 10.1.3.1 (space, leases, equipment, contributed equipment) and 10.1.4.1 (custodians); the writes are those activities' (the same pattern as Strategy's intake) | mapped (drafted, person confirms) |
| monthly-asset-review, check-custody | a scheduled run of 10.1.4.1 | mapped (drafted, person confirms) |
| monthly-asset-review, check-lease-dates | a scheduled run of 10.1.3.2 (renew, renegotiate or give notice) | mapped (drafted, person confirms) |
| monthly-asset-review, check-warranties-and-life | a scheduled run of 10.4.1.1 | mapped (drafted, person confirms) |
| monthly-asset-review, record-disposals | a run of 10.4.2 | mapped (drafted, person confirms) |
| monthly-asset-review, check-against-budget | a scheduled run of 10.2.1.2 | mapped (drafted, person confirms) |

## 10. The three To re-derive items

| Item | Resolution |
|---|---|
| 1. ICOM is not authored | Each of the 22 processes now has a trigger, an end state, a primary output among typed outputs, inputs with a source, controls, mechanisms, measures and done conditions ([the processes page](processes.md#3-level-3-the-processes)). Levels 1 and 2 are computed from them ([the processes page](processes.md) and section 5). |
| 2. Every boundary row was a handoff | Each is now a B8 request to the owner of the record type (section 6): Finance for financing, proceeds and spend (RO3, RO11, RO12), Supply Chain for shipments, orders and returns (RO2, RO4, RO13, RO14), Risk and Compliance for filings, obligations and hazards (RO6, RO8, RO15 to RO17), IT for connections (RO10). Supply Chain's inventory-item is not read: track parts is Assets' own audit trail (N5). |
| 3. Owner of fixed-asset | T8 over its writers (10.1.3.1, 10.1.4.1, 10.1.4.2, 10.2.4.3, 10.3.2.4, 10.4.2 to 10.4.5, 10.4.7, 10.4.10.4) gives 10.0. Sale does not write it outside Assets: 10.4.3 closes the record and asks Finance to record the proceeds (RO12). The register is a record of its own (EE-675). |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 10.1.1 | a goal, initiative or team plan changes what the business needs of a place, or intake finds no position on space | property-strategy | property-strategy, property-option, decision: build, buy or lease, request | goal, strategic-initiative, team-plan, budget, lease, fixed-asset, requirement | 10.1 |
| 10.1.2 | the build, buy or lease decision chooses a space, or the team outgrows the current one | property-option | property-option, property-strategy, lease, work-order, decision: property selection, request: plan construction, cost-estimate, site-survey, workplace-layout | property-strategy, budget, team-plan, risk, lease | 10.1 |
| 10.1.3 | the founder signs for the selected place, intake names a space or equipment, or a lease notice date falls inside 90 days | lease | lease, fixed-asset, decision: sign, renew or give notice | property-option, lease, fixed-asset, people | 10.0 |
| 10.1.4 | someone joins, moves or leaves, equipment moves, or the monthly review falls due | access-grant | access-grant, fixed-asset, request: ship equipment, decision: revoke access | people, fixed-asset, lease, access-grant | 10.0 |
| 10.2.1 | a goal or the team plan changes, a replacement request arrives from 10.3 or 10.4, or a period closes | capital-plan | capital-plan, capital-program-variance, decision: financing, request: secure financing, decision-record, maintenance-plan, request | goal, team-plan, budget, spend-register, fixed-asset, maintenance-plan | 10.3, as lines of the maintenance-plan |
| 10.2.2 | a capital plan line, or a request from 10.1.2, needs something built, fitted out or modified | construction-plan | construction-plan, permit, decision: approve build, cost-estimate, decision-record | capital-plan, property-strategy, lease, fixed-asset, supplier, risk, product, maintenance-plan | 10.2 |
| 10.2.3 | the build is approved and its permits are issued | work-order | work-order, construction-plan, request: obtain resources, request: retire replaced asset, site-diary | construction-plan, permit, supplier, purchase-order, fixed-asset | 10.0 |
| 10.2.4 | a milestone is reached, an inspection falls due, or a work order finishes | fixed-asset | fixed-asset, work-order, permit, access-grant, construction-progress, request: report hazard, asset-condition | construction-plan, permit, work-order, risk | 10.0 |
| 10.3.1 | an asset is registered, a period starts, or the forecast changes | maintenance-plan | maintenance-plan, maintenance-forecast, request: replace instead of repair, maintenance-procedure | fixed-asset, work-order, lease, supplier, budget | 10.3 |
| 10.3.2 | the schedule brings a job due, or a work order finishes | work-order | work-order, fixed-asset, maintenance-plan, maintenance-performance, request: report hazard, asset-booking, job-readiness, safe-work-permit, request | maintenance-plan, fixed-asset, supplier, supplier-contract, people, risk, contract, metric, metric-reading | 10.0 |
| 10.3.3 | a work order is scheduled, or a fault is reported | work-order | work-order, decision: repair spend, asset-condition | work-order, maintenance-plan, fixed-asset | 10.0 |
| 10.4.1 | the monthly review, or an item crosses its life, warranty or repair-cost line | decision: asset disposition | decision: asset disposition, end-of-life-watchlist, request: replacement, decision-record, request | fixed-asset, work-order, lease, capital-plan, maintenance-plan | B6 or B8 node |
| 10.4.2 | a disposition decision retires the item, or a replacement is commissioned (the monthly disposal step is a run of this process) | fixed-asset | fixed-asset, decision: destroy data, request: end connections, request: stop spend | fixed-asset, lease, connection | 10.0 |
| 10.4.3 | a disposition decision says sell or trade | fixed-asset | fixed-asset, decision: sale, request: record proceeds | fixed-asset | 10.0 |
| 10.4.4 | a disposition decision names take-back, or the business starts selling a physical product | take-back-route | take-back-route, fixed-asset, request: product take-back | fixed-asset, product | 10.4 |
| 10.4.5 | a disposition decision says dismantle | part-disposition | part-disposition, fixed-asset, decision: destroy data, safe-work-permit | fixed-asset, hazardous-substance, risk | 10.4 |
| 10.4.6 | a part is recorded, used or moved | part-disposition | part-disposition | part-disposition, fixed-asset | 10.4 |
| 10.4.7 | a disposition says recycle | part-disposition | part-disposition, fixed-asset | part-disposition, fixed-asset, obligation | 10.4 |
| 10.4.8 | an item to be sent contains something a carrier treats as hazardous | request: ship hazardous material | request: ship hazardous material, hazardous-substance, decision: sign declaration | hazardous-substance, fixed-asset, supplier, risk | B6 or B8 node |
| 10.4.9 | an obligation to report falls due | asset-return | asset-return, request: file return, request | obligation, fixed-asset, lease, waste-manifest, part-disposition | compiled |
| 10.4.10 | the founder decides to leave a site | lease | lease, work-order, access-grant, fixed-asset, handover-pack, request: monitoring obligation, decision: end lease, site-closure, request | lease, fixed-asset, access-grant, obligation, risk, permit | 10.0 |
| 10.4.11 | a hazardous material arrives, a sheet is revised, a rule changes, or a material is due to leave | hazardous-substance | hazardous-substance, waste-manifest, disposition-due, audit-pack, decision: disposition route, request: register obligation, waste-stream, decision-record, request, work-order | hazardous-substance, obligation, supplier, risk, fixed-asset | 10.4 |

## Findings for other views (not changed here)

- Finance 9.4.1 (capital planning and project approval) and Assets 10.2.1 (capital program) overlap. If Finance also wrote the capital lines, T8 would move the maintenance plan to the venture. Finance should read it and decide (a control), not write it.
- IT keeps devices as configuration items and Assets keeps them as fixed assets. B13's match and survivorship rules (part 22) should say which is the golden record for a device; this draft assumes the register, with IT citing it.
- maintenance-plan's schema carries capital_lines, and they stay there (N2). 10.2.1.1 writes them, which would lift maintenance-plan's owner to 10.0, and its kind contract still names 10.3.
- By the outputs the elements declare in code, 2 of the 22 processes (10.4.1, 10.4.9) name no output that a record type of Assets holds. Every process here has a typed primary output.


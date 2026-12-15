# Master design, section 11: target contracts for the remaining nine functions

> MOVED 2026-12-15: this section's pieces now live in [C1](views/C1-the-venture-and-the-13-functions.md), [C2.10](views/C2-10-assets-apqc-10-0.md), [C2.11](views/C2-11-risk-and-compliance-apqc-11-0.md), [C2.12](views/C2-12-external-relationships-apqc-12-0.md), [C2.13](views/C2-13-capabilities-apqc-13-0.md), [C2.4](views/C2-4-supply-chain-apqc-4-0.md), [C2.5](views/C2-5-service-delivery-apqc-5-0.md), [C2.6](views/C2-6-customer-service-apqc-6-0.md), [C2.7](views/C2-7-human-capital-apqc-7-0.md), [C2.8](views/C2-8-it-apqc-8-0.md), [assessments](outside-the-design/assessments.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build. Method: rules R1 to R9 of section 10, applied to the generated contracts in [contracts/](contracts/) (naive main `c45ceaf`). Each row gives a process's target outputs (the records it owns and writes). "Boundary" means R4: the process writes only handoffs and decisions, and the named owner writes the record. "Derived" means R6: a view, never written. Every owned record type below now has at least one producing process (R5). Nothing is deleted.

Counts before (from section 10): these nine functions hold 249 processes, 99 with no own output, and 94 owned record types, of which 66 are never produced.

## 1. Supply chain (category 4)

Today 20 of 22 processes write only `supplier` or `purchase-order` (`supplier` has 21 writing steps, a catch-all). 9 of 11 owned types are never produced.

| Process | Target outputs |
|---|---|
| 4.1.1 Production and materials strategies | procurement-plan |
| 4.1.2 Manage demand | boundary: Finance `forecast` (R1, R7: one forecast) |
| 4.1.3 Materials plan | bill-of-materials, requisition |
| 4.1.4 Master production schedule | production-order (planned) |
| 4.1.5 Distribution requirements | shipment (planned) |
| 4.1.6 Distribution constraints | procurement-plan |
| 4.1.7 Distribution policies | boundary: Risk and compliance `policy` |
| 4.1.8 Quality standards | inspection (criteria) |
| 4.2.1 Sourcing governance | boundary: `policy` |
| 4.2.2 Category plan | procurement-plan |
| 4.2.3 Select suppliers, contracts | supplier; boundary: `contract` |
| 4.2.4 Order materials and services | requisition, purchase-order |
| 4.2.5 Manage suppliers | supplier |
| 4.3.1 Schedule production | production-order |
| 4.3.2 Produce | production-order, lot |
| 4.3.3 Quality testing | inspection (today it writes purchase-order) |
| 4.3.4 Production records, lot traceability | lot |
| 4.4.1 Logistics governance | boundary: `policy` |
| 4.4.2 Inbound material flow | shipment, inventory-item |
| 4.4.3 Warehousing | inventory-item, stock-count |
| 4.4.4 Outbound transportation | shipment |
| 4.4.5 Last mile | shipment |

## 2. Service delivery (category 5)

`service-engagement` is the renamed `engagement` (section 6). `handoff`, `activity` and `activity-summary` are owned here today; see edge case E1.

| Process | Target outputs |
|---|---|
| 5.1.1 Governance | service-level |
| 5.1.2 Strategies | service-offer |
| 5.2.1 Resource demand | boundary: Human capital `team-plan` |
| 5.2.2 Resource plan | service-engagement (assignments); boundary: `shift-schedule` |
| 5.2.3 Enable resources | service-offer |
| 5.3.1 System planning | service-level |
| 5.3.2 System startup | service-offer |
| 5.3.3 Operate | service-engagement |
| 5.3.4 Assure service | service-level |
| 5.4.1 Initiate | service-engagement |
| 5.4.2 Execute | service-engagement |
| 5.4.3 Complete | service-engagement |

## 3. Customer service (category 6)

| Process | Target outputs |
|---|---|
| 6.1.1 to 6.1.4 Requirements, experience, channels, policies | support-policy |
| 6.1.5 Target service level per segment | see E2 |
| 6.1.6 Strategy integration | boundary |
| 6.2.1 Work force | boundary: `shift-schedule` |
| 6.2.2 Problems, requests, inquiries | support-case |
| 6.2.3 Complaints | support-case |
| 6.2.4 Returns | return-authorisation |
| 6.2.5 Report to regulators | boundary: `filing` |
| 6.3.1 Register products | see E5 (no record type) |
| 6.3.2 Warranty claims | support-case (kind warranty) |
| 6.3.3 Supplier recovery | boundary: Supply chain `supplier` |
| 6.3.4 Service products | support-case |
| 6.4.1, 6.4.2, 6.4.5, 6.4.6 Recall | recall |
| 6.4.3 Recall communications | recall; boundary: `press-release` |
| 6.4.4 Regulatory reports | boundary: `filing` |
| 6.5.1 to 6.5.3 Satisfaction | survey, survey-response (see E3) |
| 6.5.4 Warranty performance | derived |
| 6.5.5 Recall performance | derived |

## 4. Human capital (category 7)

Recruiting uses the relationship kind with role employee or cofounder (section 2). Payroll's record is Finance's `pay-run` (section 8, 9.5.2, a synced rail). `founder` folds into `people` as a role (R7: one record per person); the party stays the master (section 2).

| Process | Target outputs |
|---|---|
| 7.1.1 HR strategy | team-plan |
| 7.1.2 Workforce planning, policies | team-plan, org-unit; boundary: `policy` |
| 7.1.3 Monitor HR strategies | team-plan |
| 7.1.4 Competency models | skill |
| 7.2.1 Requisitions | team-plan (an open seat) |
| 7.2.2, 7.2.3, 7.2.5 Source, screen, applicant information | boundary: relationship (role employee or cofounder) |
| 7.2.4 New hire | people |
| 7.3.1 Onboarding | people, training-record |
| 7.3.2 Performance | people |
| 7.3.3 Career development | training-plan |
| 7.3.4 Develop and train | training-plan, training-record |
| 7.4.1 to 7.4.3 Labor relations | boundary: relationship, `contract` |
| 7.4.4 Grievances | boundary: `legal-matter` |
| 7.4.5 Legal environment | boundary: `obligation` |
| 7.5.1 to 7.5.3 Reward, benefits, retention | people; benefits are external (R8) |
| 7.5.4 Payroll | boundary: Finance `pay-run` |
| 7.5.5 and 7.7.9 Suggestions (APQC lists the same name twice; both ids kept verbatim) | boundary: `survey-response` (E3) |
| 7.6.1 to 7.6.3 Promotion, separation, relocation | people |
| 7.7.1 Reporting | derived |
| 7.7.2 Employee inquiries | boundary: IT `service-request` |
| 7.7.3 Employee data | people |
| 7.7.4 HR information systems | boundary: IT `connection` |
| 7.7.5 Employee measures | boundary: Capabilities `measure` |
| 7.7.6 Time and attendance | timesheet, shift-schedule |
| 7.7.7, 7.7.8 Workforce analytics | derived |
| 7.8.1, 7.8.3 Communications | boundary |
| 7.8.2 Engagement surveys | see E3 |

Result: 18 of 38 processes now write a record of their own, up from 7; the rest are boundary or derived by rule.

## 5. IT (category 8)

`connection` (71 writing steps) is a catch-all today; 10 of 11 owned types are never produced.

| Process | Target outputs |
|---|---|
| 8.1.1 to 8.1.3, 8.1.6 Customer needs, services | service |
| 8.1.4 Transformation guidance | boundary |
| 8.1.5 Service levels | see E2 |
| 8.1.7 Service performance | derived |
| 8.2.1 Technology strategy | architecture-principle |
| 8.2.2, 8.2.6 Portfolio, value portfolio | boundary: Capabilities `project`; derived |
| 8.2.3 Enterprise architecture | architecture-principle, venture-data-model |
| 8.2.4 Service management strategy | service |
| 8.2.5 Control the management system | configuration-item, instruction-file |
| 8.2.7 Innovation | boundary |
| 8.3.1, 8.3.5 Security, privacy strategy | boundary: `policy`, `control` |
| 8.3.2, 8.3.4, 8.3.7 Resilience, continuity | boundary: `continuity-plan` |
| 8.3.3, 8.3.6 Control, compliance assessments | boundary: `control-test`, `audit` |
| 8.3.8 Identity and authorization | permission |
| 8.4.1 to 8.4.4 Business information | venture-data-model |
| 8.5.1 Integration strategy | connection |
| 8.5.2 to 8.5.4 Lifecycle, architecture, creation | software-release |
| 8.5.5 Maintenance | change-request |
| 8.6.1 to 8.6.3, 8.6.5 Deployment | change-request, software-release |
| 8.6.4 Implement solutions | connection |
| 8.7.1 to 8.7.6 Service delivery and support | service, configuration-item |
| 8.7.7 Infrastructure administration | configuration-item |
| 8.7.8 User support | incident, service-request |

## 6. Assets (category 10)

| Process | Target outputs |
|---|---|
| 10.1.1 Property strategy | property-option |
| 10.1.2 Plan facility | property-option, lease |
| 10.1.3 Workspace and facilities | lease, access-grant |
| 10.1.4 Facilities operations | work-order |
| 10.2.1 Capital program | fixed-asset (planned); boundary: Finance `budget` |
| 10.2.2 Design and plan construction | permit |
| 10.2.3, 10.2.4 Construction | work-order, fixed-asset |
| 10.3.1 Plan maintenance | maintenance-plan |
| 10.3.2, 10.3.3 Manage, perform maintenance | work-order |
| 10.4.1 Exit strategy | boundary |
| 10.4.2 to 10.4.5, 10.4.7 Decommission, sale, take-back, dismantle, recycle | fixed-asset; sale also boundary: Finance |
| 10.4.6 Track parts | boundary: Supply chain `inventory-item` |
| 10.4.8 Ship hazardous material | hazardous-substance; boundary: `shipment` |
| 10.4.9 Government reporting | boundary: `filing` |
| 10.4.10 Abandonment | fixed-asset, lease |
| 10.4.11 Waste and hazardous goods | waste-manifest, hazardous-substance |

`access-grant` (physical access) and IT's `permission` (logical access) are two concepts, so R7 keeps both.

## 7. Risk and compliance (category 11)

| Process | Target outputs |
|---|---|
| 11.1.1 Risk framework and policies | policy |
| 11.1.2, 11.1.3 Enterprise and function risk | risk |
| 11.2.1 Compliance framework | policy, control |
| 11.2.2 Regulatory compliance | obligation, filing, authority-notice, control-test, audit, audit-finding |
| 11.3.1 Remediation plans | corrective-action |
| 11.3.2, 11.3.3 Experts, resources | boundary |
| 11.3.4 Legal aspects | legal-hold; boundary: `legal-matter` |
| 11.3.5 Damage cause | corrective-action |
| 11.3.6 Amend or create policy | policy, policy-exception |
| 11.4.1, 11.4.2, 11.4.4 Resilience, continuity | continuity-plan |
| 11.4.3 Test continuity | exercise |
| 11.4.5 Share risk knowledge | boundary |

`policy` has one owner here; the nine processes in six other functions that define policies hand off (R1, R4).

## 8. External relationships (category 12)

Function 12 is the port (sections 1 and 2): it owns boundary state only, and its outbound records are compiled from other functions' records. By decisions already made, `investor` and `partner` fold into the relationship kind with a role (R7), and `raise` moves to Finance because its amount and terms are Finance's facts.

| Process | Target outputs |
|---|---|
| 12.1.1 Lender relations | relationship (role lender) |
| 12.1.2 Analyst relations | relationship (role analyst) |
| 12.1.3 Shareholders | relationship (role shareholder), stakeholder-update |
| 12.2.1 to 12.2.3 Government, quasi-government, industry groups | relationship (role by body) |
| 12.2.4 Lobby activities | advocacy-position |
| 12.3.1 Report financial results | stakeholder-update (compiled); boundary: `filing` |
| 12.3.2 Report audit findings | stakeholder-update (compiled from `audit-finding`) |
| 12.4.1 to 12.4.9 Legal | see E4 |
| 12.5.1, 12.5.2 Community, media | relationship (role community, press) |
| 12.5.3 Political stability | advocacy-position |
| 12.5.4, 12.5.5 Create and issue press releases | press-release (publication kind for issue) |

## 9. Capabilities (category 13)

`process` (81 writing steps) is a catch-all today. The old `stakeholder` is `project-stakeholder-register` (section 6).

| Process | Target outputs |
|---|---|
| 13.1.1 to 13.1.3, 13.1.5 Process governance, frameworks, definitions, improvement | process |
| 13.1.2 also | element-retirement |
| 13.1.4 Process performance | measure-reading |
| 13.2.1 to 13.2.3 Portfolio, programs, projects | project, project-stakeholder-register |
| 13.3.1 Quality requirements | measure; boundary: Products `requirement` |
| 13.3.2 Evaluate to requirements | measure-reading |
| 13.3.3 Non-conformance | postmortem; boundary: `corrective-action` |
| 13.3.4 Quality management system | process |
| 13.4.1 to 13.4.3 Plan, design, implement change | project |
| 13.4.4 Sustain improvement | postmortem, measure-reading |
| 13.5.1, 13.5.3, 13.5.4 Knowledge management | knowledge-article |
| 13.5.2 Assess KM capabilities | derived |
| 13.6.1, 13.6.2, 13.6.4 to 13.6.7 Content management | knowledge-article |
| 13.6.3 Content systems of record | boundary: IT `connection`; the system-of-record choice is a person's (section 3) |
| 13.7.1 Organizational performance strategy | measure |
| 13.7.2 Benchmark | benchmark-comparison |
| 13.7.3 Evaluate performance | measure-reading |
| 13.8.1, 13.8.2 Analytics needs and scope | project |
| 13.8.3 Hypotheses | boundary: Strategy `bet` (R7: a hypothesis is a bet) |
| 13.8.4 to 13.8.9 Data, models | boundary: IT `venture-data-model`; derived |
| 13.8.10 Report | derived |
| 13.8.11 Remedial actions | boundary: `corrective-action` |
| 13.9.1 to 13.9.3 Environment, health and safety | measure; boundary: `risk`, `obligation`, `hazardous-substance` |
| 13.10.1, 13.10.2 Sustainability | measure, measure-reading |

## 10. Result across the nine

Every owned record type in the nine functions is bound to at least one producing process, except the types moved or folded by decisions already made (investor, partner, raise, founder, deal). Every catch-all (supplier, connection, process, obligation, people) is narrowed to the processes whose element it is. The coverage check of section 6 then runs per function; the numbers come from the generator once the contracts are code.

## 11. Edge cases no rule settles

- **E1 The venture's own machinery is owned by Service delivery.** `handoff` (written by 439 steps across all 13 functions), `activity` (founder time from transcripts) and `activity-summary` sit under service-delivery. T5 allows the venture itself as an owner. Recommendation: owner = venture, `activity-summary` derived. **Decided 2026-12-14 (Torian): owner = the venture; activity-summary derived.**
- **E2 One promise, three homes.** A service target lives in Service delivery's `service-level`, in Customer service's `support-policy` response targets (6.1.5) and in IT's 8.1.5. R7 says one record per concept but does not say which owner. Recommendation: `service-level` is the one record, owned by Service delivery; support-policy cites it, IT's services cite it. **Decided 2026-12-14 (Torian): one service-level record, owned by Service delivery; support-policy and IT services cite it.**
- **E3 Surveys.** `survey` is Customer service's (ISO 20252), but Human capital runs engagement surveys (7.8.2) and suggestions (7.5.5, 7.7.9). Recommendation: keep one `survey` kind with an audience field, owned by Customer service, Human capital hands off. Alternative: owner = venture. **Decided 2026-12-14 (Torian): one survey kind with an audience field, owned by Customer service; Human capital hands off.**
- **Reopened by T8 (section 12):** E2 and E3 split by service and by audience; E4 withdrawn: contracts split by counterparty role and live with their functions, legal-matter goes to Risk and compliance, ip-asset to Products, board-meeting to the venture, and function 12 compiles.
- **E4 Legal inside the port (withdrawn).** APQC puts legal (12.4: contracts, disputes, IP, counsel, governance policies) under function 12, which section 1 made the port owning boundary state only. `contract` and `legal-matter` face outside parties and fit the port; `ip-asset` and `board-meeting` do not. Recommendation: contract, legal-matter stay in 12; ip-asset moves to Products (what is made), board-meeting to the venture (governance), ethics and governance policies hand off to `policy`.
- **E5 Product registration has no record type.** 6.3.1 Register products records which customer holds which unit (an installed base). No schema holds it. Recommendation: no new type now; a field on the support-case kind is not right, so the activity stays uncovered and is listed as a gap until a business needs it (R9 decides membership when it is added).

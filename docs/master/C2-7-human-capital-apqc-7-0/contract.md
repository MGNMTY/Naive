# Human capital: owners, boundary, requests and needs

Up: [the Human capital view](README.md)

Re-derived on 2026-12-15 under the metamodel. Five points the draft left as choices are settled by rules already decided; the view lists them under Decisions.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. The checker script of 2026-12-15, which ran outside the repository, computed the first rows; in the rows with a path, the writers are the elements, from level 3 down, that declare the type as an output or whose program writes it. In a business folder each record is a file, as the last column names it; on the hosted service it is a row in the business's own database (EE-546, EE-559).

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given. A row with a path names the file it is kept in now; for the others the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |
|---|---|---|---|---|
| people | 7.2.4.3, 7.3.1.2, 7.6.1, 7.6.2.1, 7.6.2.2, 7.6.2.3, 7.6.3.1, 7.7.3 | 7.0 | 7.0 | people.json, section |
| team-plan | 7.1.1.1, 7.1.1.2, 7.1.1.4, 7.1.1.10, 7.1.2.1, 7.1.2.3, 7.1.2.13, 7.1.3.4 | 7.1 | 7.1 | hr-planning.json, section |
| org-unit | 7.1.1, 7.1.1.3, 7.1.2, 7.1.2.14, 7.4.3 | 7.0 | 7.0 | `people/org-units/<id>.json` |
| team | 7.1.2.14 | 7.1.2.14 | 7.1 (lifted) | hr-planning.json, section |
| role | 7.1.2.15, 7.1.2.16 | 7.1.2 | 7.1 (lifted) | hr-planning.json, section |
| skill | 7.1.4 | 7.1.4 | 7.1 (lifted) | `people/skills/<id>.json` |
| job-requisition | 7.1.2, 7.2.1, 7.2.1.2, 7.2.1.3, 7.2.1.4, 7.2.1.5, 7.2.1.6, 7.2.1.7, 7.2.2, 7.2.2.1, 7.2.3, 7.2.3.1, 7.2.5, 7.2.5.3, 7.2.5.3.1 | 7.0 | 7.0 | `people/requisitions/<id>.json` |
| training-plan | 7.3.1, 7.3.1.1, 7.3.3, 7.3.3.1, 7.3.3.2, 7.3.3.3, 7.3.3.4, 7.3.3.4.3, 7.3.4, 7.3.4.1, 7.3.4.2, 7.3.4.3, 7.3.4.4 | 7.3 | 7.3 | `people/training-plans/<id>.json` |
| training-record | 7.3.1, 7.3.1.2, 7.3.4, 7.3.4.5, 7.3.4.6, 7.3.4.6.1, 7.3.4.6.2, 7.3.4.6.3 | 7.3 | 7.3 | `people/training-records/<id>.json` |
| performance-review | 7.3.2, 7.3.2.1, 7.3.2.2, 7.3.2.3 | 7.3.2 | 7.3 (lifted) | `people/performance-reviews/<id>.json` |
| meeting-obligation (one-on-one) (schema not built) | 7.3.2.4 | 7.3.2.4 | 7.3 (lifted) | employee-development.json, section |
| employee-case (schema not built) | 7.4.4, 7.7.2 | 7.0 | 7.0 | people.json, one file per entry |
| employment-contract | 7.2.4, 7.2.4.1, 7.2.4.2, 7.2.4.3, 7.4.2, 7.5.1, 7.5.1.5 | 7.0 | 7.0 | `people/employment-contracts/<id>.json` |
| compensation-plan | 7.5.1, 7.5.1.1, 7.5.1.2, 7.5.1.4, 7.5.1.8, 7.5.1.9, 7.5.3, 7.5.3.1, 7.5.3.1.1, 7.5.3.1.2, 7.5.3.2 | 7.5 | 7.5 | `people/compensation-plans/<id>.json` |
| benefit-enrollment | 7.5.2, 7.5.2.2 | 7.5.2 | 7.5 (lifted) | `people/benefit-enrollments/<id>.json` |
| shift-schedule | 7.7.6 | 7.7.6 | 7.7 (lifted) | `people/schedules/<id>.json` |
| timesheet | 7.7.6 | 7.7.6 | 7.7 (lifted) | `people/timesheets/<id>.json` |
| employee-suggestion | 7.7.9 | 7.7.9 | 7.7 (lifted) | `people/suggestions/<id>.json` |
| employee-survey (schema not built) | 7.8.2 | 7.8.2 | 7.8 (lifted) | employee-communication.json, one file per entry |
| employee-survey-response (schema not built) | 7.8.2 | 7.8.2 | 7.8 (lifted) | employee-communication.json, one file per entry |
| employee-communication | 7.8.1, and activities of Capabilities and IT | the venture (0) | business | business/employee-communications/, one file per entry |
| assessment-tool | 7.2.3, 7.2.3.1 | 7.2.3 | 7.2 (lifted) | `people/assessment-tools/<id>.json` |
| background-check | 7.2.5, 7.2.5.1 | 7.2.5 | 7.2 (lifted) | `people/background-checks/<id>.json` |
| bargaining-round | 7.4.2 | 7.4.2 | 7.4 (lifted) | `people/bargaining-rounds/<id>.json` |
| benefit-claim | 7.5.2, 7.5.2.3 | 7.5.2 | 7.5 (lifted) | `people/benefit-claims/<id>.json` |
| candidate-assessment | 7.2.3, 7.2.3.2, 7.2.3.3 | 7.2.3 | 7.2 (lifted) | `people/candidate-assessments/<id>.json` |
| career-plan | 7.3.3, 7.3.3.2 | 7.3.3 | 7.3 (lifted) | `people/career-plans/<id>.json` |
| departure | 7.6.2, 7.6.2.1, 7.6.2.3, 7.6.2.4 | 7.6.2 | 7.6 (lifted) | `people/departures/<id>.json` |
| employee-certificate | 7.3.4, 7.3.4.6, 7.3.4.6.4 | 7.3.4 | 7.3 (lifted) | `people/certificates/<id>.json` |
| employee-journey | 7.1.1, 7.1.1.10 | 7.1.1 | 7.1 (lifted) | `people/employee-journeys/<id>.json` |
| employer-promise | 7.1.1, 7.1.1.9 | 7.1.1 | 7.1 (lifted) | `people/employer-promises/<id>.json` |
| inclusion-plan | 7.1.2, 7.1.2.5, 7.1.2.6 | 7.1.2 | 7.1 (lifted) | `people/inclusion-plans/<id>.json` |
| job-family | 7.1.2, 7.1.2.15 | 7.1.2 | 7.1 (lifted) | `people/job-families/<id>.json` |
| leave-of-absence | 7.6.2, 7.6.2.2 | 7.6.2 | 7.6 (lifted) | `people/leaves-of-absence/<id>.json` |
| recruiting-event | 7.2.2, 7.2.2.2 | 7.2.2 | 7.2 (lifted) | `people/recruiting-events/<id>.json` |
| succession-plan | 7.3.3, 7.3.3.4, 7.3.3.4.1, 7.3.3.4.2, 7.3.3.4.4 | 7.3.3 | 7.3 (lifted) | `people/succession-plans/<id>.json` |
| work-assignment | 7.6.3, 7.6.3.1 | 7.6.3 | 7.6 (lifted) | `people/work-assignments/<id>.json` |

7.4's cases share employee-case with 7.7.2, so its owner is 7.0. A requisition is written in 7.1.2 as well as in 7.2, so its owner is 7.0 too. The checker's rule test confirms the requisition's place: if 7.2.1 wrote open seats into the team plan, T8 would lift the team plan's owner to 7.0.

The help given to a leaver (7.6.2.4) is a field of `departure`. Each support program (7.5.3) gets a record of its own (EE-615), and until then the writers above show 7.5.3 on the compensation plan ([Open work](README.md#open-work)).

Record types of other owners that Human capital writes:

| Record type | Human capital writers | Owner | Why |
|---|---|---|---|
| policy | 7.1.2.10 | venture (0) | a function's own policy activities write its policies; several functions write the type, so the placement rule gives the venture |
| relationship | 7.2.2.3 and the other activities of 7.2 and 7.4 that work with a candidate, an employee, a cofounder, an advisor or a labor representative | venture (0) | one relationship kind with a role field, written in 3.0, 7.0 and 12.0 |


## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | money-summary | Finance (9.0), computed | 10 | 7.1.1, 7.1.2, 7.1.3, 7.2.1, 7.4.2, 7.5.1, 7.5.2, 7.6.2, 7.7.4 |
| Input | activity-summary | venture (0), computed (E1) | 0 | 7.1.3, 7.3.2, 7.7.5, 7.7.7 |
| Input | goal | Strategy 1.2 | 2 | 7.1.1, 7.1.2, 7.1.3, 7.1.4, 7.3.2, 7.3.4, 7.7.5, 7.7.7, 7.8.1 |
| Input | constraints | Strategy 1.1 | 3 | 7.1.1, 7.1.2 |
| Input | values | Strategy 1.2 (1.2.1.4) | 1 | 7.1.1, 7.8.1 |
| Input | stakeholder-profile | Strategy 1.1 (1.1.4.2) | 1 | 7.2.2 |
| Input | budget | Finance (9.0) | 3 | 7.1.2, 7.2.1, 7.2.2, 7.2.4, 7.3.3, 7.4.2, 7.5.1, 7.5.3, 7.6.1, 7.6.3 |
| Input | ownership | Finance (9.0) | 1 | 7.2.4, 7.5.1 |
| Input | pay-run | Finance (9.0), 9.5.2 | 6 | 7.5.4 |
| Input | obligation | Risk and compliance (11.0) | 2 | 7.2.4, 7.2.5, 7.3.4, 7.4.1, 7.4.2, 7.4.4, 7.4.5, 7.5.4, 7.6.2, 7.6.3, 7.7.1, 7.7.3, 7.7.6 |
| Input | policy | 0 | 26 | 7.1.2, 7.3.1, 7.4.4, 7.5.1, 7.7.2 |
| Input | connection | IT (8.0) | 4 | 7.2.5, 7.3.1, 7.5.2, 7.6.2, 7.7.3, 7.7.4, 7.7.6 |
| Input | process | Capabilities (13.0) | 10 | 7.1.4, 7.3.1, 7.3.4 |
| Input | measure | Capabilities (13.0) | 4 | 7.7.5 |
| Input | postmortem | 13.3 | 5 | 7.3.4 |
| Input | marketing-brand | Marketing and Sales (3.0) | 1 | 7.1.1, 7.2.2, 7.8.1 |
| Input | meeting | 12.0 | 7 | 7.2.3, 7.3.2, 7.4.3 |
| Input | party | venture (0) | 1 | 7.2.2 |
| Input | relationship | 0 | 17 | 7.2.3, 7.2.4, 7.2.5, 7.4.1, 7.4.2, 7.4.3 |
| Control | decision rights, delegation, founder agreement, publication policy, internal terms, venture phase | venture (0) | 0 for the person-only ones (RQ11 to RQ15) | see the process contracts |
| Output | people (with account pointers), team-plan, org-unit, team, role, skill, timesheet | Human capital | | Strategy (1.1.3, 1.2.5, 1.3.3), Finance (pay, 9.5.2), every function (who holds which seat) |
| Output (Compiled) | org chart at 7.0 (people and workers, workers marked as agents, each with the role it fills and the person it answers to), hr-strategy at 7.1, hr-report at 7.7.1 | Human capital | | B9 |
| Output (Request) | RO1 to RO22 | Human capital | | section 6 |
| Mechanism | human capital agent, code, the founder or a person the delegation names (person-only acts); accounts and authentication on the Naive platform | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet. Naive starts the maker of a missing record, and asks a person only for what no work can make (EE-544, not built). Each row names the owner of that work.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | values | 7.1.1 | Strategy (1.2; 1.2.1.4 writes it, amendment pending in C2.1) | 0 producers today |
| RQ2 | values | 7.8.1 | Strategy (1.2) | joins RQ1 |
| RQ3 | stakeholder-profile | 7.2.2 | Strategy (1.1; 1.1.4.2 writes the cofounder, employee and advisor profiles) | 0 producers today; schema not built |
| RQ4 | policy | withdrawn | | 7.1.2.10 writes the HR policies, so the read has a producer inside the function |
| RQ5 | policy | withdrawn | | 7.1.2.10 writes the HR policies, so the read has a producer inside the function |
| RQ6 | policy | withdrawn | | 7.1.2.10 writes the HR policies, so the read has a producer inside the function |
| RQ7 | policy | withdrawn | | 7.1.2.10 writes the HR policies, so the read has a producer inside the function |
| RQ8 | policy | withdrawn | | 7.1.2.10 writes the HR policies, so the read has a producer inside the function |
| RQ9 | measure | 7.7.5 | Capabilities (13.0) | 0 producers today |
| RQ10 | pay-run | 7.5.4 | Finance (9.0), 9.5.2 | 0 producers today; Finance binds it |
| RQ11 | decision rights | 7.2.1 | venture (0) | control; person-only, a decision card |
| RQ12 | delegation | 7.3.2 | venture (0) | control; person-only (who holds one-on-ones with whom) |
| RQ13 | founder agreement | 7.2.4 | venture (0) | control; the cofounder commit is this person's governance act |
| RQ14 | publication policy | 7.8.3 | venture (0) | control; person-only |
| RQ15 | publish-terms | 7.8.3 | Marketing and sales (3.3.9) | control; person-only; internal-terms is Naive's own file, the business's list is publish-terms (Marketing) |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 7.1.1 | HR measures | Capabilities (13.0), owner of measure |
| RO2 | 7.1.1 | employer brand | Marketing and Sales (3.0), owner of marketing-brand |
| RO3 | 7.1.1 | HR systems strategy | IT (8.0), owner of connection |
| RO4 | 7.1.2 | withdrawn | 7.1.2.10 writes the HR policies itself |
| RO5 | 7.1.2 | plan cost in budget | Finance (9.0), owner of budget |
| RO6 | 7.1.3 | send HR update | External relationships (12.0), the port (in and out log) |
| RO7 | 7.2.1 | publish posting | External relationships (12.0), the port |
| RO8 | 7.2.2 | recruitment vendor | the owner of supplier records, found by T8 when that function is re-derived |
| RO9 | 7.2.4 | equity grant | Finance (9.0), owner of ownership |
| RO10 | 7.2.4 | founder agreement for a cofounder | venture (0); signing it is the person's governance act |
| RO11 | 7.2.4, 7.3.1 | provision access | IT (8.0), owner of connection; the account itself is the Naive platform's |
| RO12 | 7.4.4 | legal matter | Risk and compliance (11.0), which opens the legal matter (EE-602) |
| RO13 | 7.4.5, 7.6.3 | employment obligation | Risk and compliance (11.0), owner of obligation |
| RO14 | 7.5.2 | pay benefits | Finance (9.0) |
| RO15 | 7.5.4 | pay run | Finance (9.0), 9.5.2 owns pay-run |
| RO16 | 7.6.2 | revoke access | IT (8.0), owner of connection (B12: same act as the pointer change) |
| RO17 | 7.6.2 | end sponsored workers | venture (0), owner of worker (B12) |
| RO18 | 7.6.2 | final pay | Finance (9.0), 9.5.2 |
| RO19 | 7.7.4 | HR system connection | IT (8.0) |
| RO20 | 7.7.5 | employee measure | Capabilities (13.0) |
| RO21 | 7.7.8 | send insights | External relationships (12.0), the port |
| RO22 | 7.8.3 | send employee message | External relationships (12.0), the port |

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | relationship | 7.2.2 to 7.2.5, 7.4.1 to 7.4.3; there is no employee or candidate relationship record yet | venture (0) by the placement rule | the relationship kind of C3 with Human capital's roles (candidate, employee, cofounder, advisor, labor-representative); adding the role labor-representative passes the membership test (C3 4.2) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N2 | job-requisition | 7.2.1 output; read by 7.1.2, 7.2.2, 7.2.3, 7.2.4 | 7.0 (writers in 7.1.2, 7.2.1, 7.2.2, 7.2.3 and 7.2.5) | new transactional type, one file per requisition, with a lifecycle (opened, approved, posted, filled, closed); the placement rule keeps the team plan at 7.1 this way | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as [`job-requisition`](kinds/job-requisition.json) |
| N3 | people sections: account pointer, employment status, assignment | 7.2.4.3, 7.3.1.2, 7.6.2, 7.6.3.1, 7.7.3 | 7.0 (unchanged) | fields on each person entry: pointer to a platform account with lifecycle invited, joined, suspended, removed (A3-C5 draft); status (active, on leave, ended); assignment place and dates. No personal details beyond these: the name, email and phone number are in the table of contact details (EE-612) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N4 | performance-review | 7.3.2 output; read by 7.3.3, 7.6.1 | 7.3 (writers 7.3.2.1 to 7.3.2.3) | new transactional type, one per person per period | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as [`performance-review`](kinds/performance-review.json) |
| N5 | meeting-obligation (one-on-one) | 7.3.2.4; C4 assigns one-on-ones to Human capital | 7.3 (writer 7.3.2.4) | C4's meeting-obligation, split by counterparty, as contracts no longer are (finding F9); cadence an RRULE plus a window; occurrences are venture meetings | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N6 | employee-case | 7.4.4 and 7.7.2 | 7.0 (writers 7.4.4, 7.7.2) | one transactional type with kind grievance or inquiry (R7: one concept); an inquiry may become a grievance | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N7 | compensation-plan | 7.5.1 and 7.5.3; read by 7.2.4, 7.4.2, 7.5.2, 7.6.1 | 7.5 | new master type: bands, rewards, benefits chosen; each assistance program has a record of its own (EE-615) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as [`compensation-plan`](kinds/compensation-plan.json) |
| N8 | benefit-enrollment | 7.5.2 | 7.5 (writer 7.5.2.2, a synced connection) | new synced transactional type; system of record the provider (R8) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as [`benefit-enrollment`](kinds/benefit-enrollment.json) |
| N9 | employee-suggestion | 7.7.9 (and 7.5.5, the same APQC element) | 7.7 | new transactional type, appended once, with an answer | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as [`employee-suggestion`](kinds/employee-suggestion.json) |
| N10 | employee-communication | 7.8.1 output; read by 7.8.2, 7.8.3 | 7.8 | new master type, one plan per period or project: messages planned, audience, channel; what was sent stays in the port's log (12.0) | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); built as a master record the venture owns, because Capabilities and IT write it too (build `shared-record-types-first-part`) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| venture-goal | 7.1.1, 7.1.2, 7.1.3, 7.3.2, 7.3.4, 7.7.5 | goals (Strategy 1.2) carry what HR needs; 0 producers |
| founder | all 26 readers | folds into people (R7); a founder is a person entry with role founder |
| activity-assignments, element-owners, lead-plan | 7.1.1, 7.1.2, 7.1.4, 7.3.1, 7.4.3, 7.7.6 | deleted 15:12Z (unchanged) |
| knowledge-sources | 7.4.1, 7.4.5 | the obligation register cites its sources; 0 producers |
| glossary | 7.1.4 | skill names go through the term engine (EE-095), a mechanism, not an input |
| where-used | 7.7.4 | connection covers it; 0 producers |
| board | 7.4.3, 7.7.1 | board-meeting is the venture's; HR does not read the board |
| spend-register | 7.1.1, 7.1.3, 7.5.1, 7.5.2, 7.5.4, 7.7.4 to 7.7.8 | money-summary is derived from it (derive, don't read) |
| risk | 7.2.5, 7.4.1, 7.4.2, 7.4.4, 7.4.5, 7.6.2, 7.6.3, 7.7.3 | a risk is raised to 11, not read; obligation carries the duties |
| stakeholder-update | 7.7.1 | an HR report does not need it |
| team-plan | 7.5.x, 7.4.1, 7.4.2, 7.8.2 | not named by those definitions; kept where a seat matters |
| decision-rights, delegation, founder-agreement, internal-terms, publication-policy | as inputs everywhere | they are controls, not inputs (person-only, the venture's) |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (human-capital) | level 1 trigger that opens first runs of 7.7.3 (founders and others into people, account pointers) and 7.1.1 (team plan, a person writes it) | mapped (drafted, person confirms) |
| quarterly-team-review | a scheduled run of 7.1.3 (7.1.3.4 revises the team plan); its update-people step is a run of 7.7.3 | mapped (drafted, person confirms) |

## 10. The four To re-derive items

| Item | Resolution |
|---|---|
| 1. ICOM authored at level 3 | Every one of the 38 processes has a trigger, an end state, typed outputs with a primary output, inputs with sources, controls, mechanisms, measures and done conditions ([the processes page](processes.md#3-level-3-the-processes)). Levels 1 and 2 are computed from them (section 5). |
| 2. Every boundary row as a B8 request | Each old boundary row is now a named request (RO1 to RO22) to the owner by T5 and T8: legal-matter and obligation to 11, pay-run to 9 (9.5.2), connection to 8, measure to 13, sends to the port 12. The fold's 7.7.2 row (IT service-request) is replaced: APQC 7.7.2 is an employee's inquiry about treatment, so it is an employee case (N6). |
| 3. 7.5.5, 7.7.9 and 7.8.2 under the E3 split | Surveys split by audience: employee-survey and employee-survey-response are Human capital's (owner 7.8, writer 7.8.2). Suggestions are their own type (N9, owner 7.7, writer 7.7.9). 7.5.5 and 7.7.9 are one APQC element (10530) listed twice; 7.5.5 computes themes, so the type has one writer. |
| 4. Relationship owner (role employee or cofounder) | Human capital writes the relationship for its roles (7.2.2.3 sources cofounders, employees and advisors; the cofounder commit is a person's governance act, the founder agreement). Relationship is one kind with a role field, written in 3, 7 and 12, so T8 gives the venture; the brief's statement that 12 owns relationships is the one that changes. |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 7.1.1 | intake, a goal changes, or Strategy's request for a team plan (RO5 from 1.2.5) | team-plan | team-plan, org-unit, hr-cost, request: HR measures, request: employer brand, request: HR systems, employee-journey, employer-promise | goal, constraints, values, people, money-summary, marketing-brand | 7.1 |
| 7.1.2 | the team plan is accepted, or Strategy decides an organizational design (RO5) | team-plan | team-plan, org-unit, team, role, decision: workforce programs, policy, policy-practice gaps, request: plan cost in budget, inclusion-plan, job-family, job-requisition | goal, constraints, people, budget, money-summary, policy, job-requisition | 7.1 |
| 7.1.3 | the quarterly team review (today's quarterly-team-review workflow), or a goal changes | team-plan | team-plan, hr-objective-realization, request: send HR update | team-plan, goal, people, activity-summary, money-summary | 7.1 |
| 7.1.4 | the team plan or a process changes, or intake | skill | skill, validation-team | team-plan, process, goal, training-record, people | 7.1 |
| 7.2.1 | the team plan opens a person seat | job-requisition | job-requisition, staffing alignment, request: publish posting | team-plan, role, budget, money-summary | 7.0 |
| 7.2.2 | a requisition is approved, or the founder seeks a cofounder (the cofounder stakeholder profile) | relationship | relationship, job-requisition, channel yield, request: recruitment vendor, recruiting-event | job-requisition, stakeholder-profile, party, marketing-brand, budget | B6 or B8 node |
| 7.2.3 | a candidate is accepted into the pool | decision: selection | decision: selection, relationship, job-requisition, assessment-tool, candidate-assessment | job-requisition, relationship, role, skill, meeting | B6 or B8 node |
| 7.2.4 | a candidate is selected | people | people, employment-contract, relationship, request: equity grant, request: founder agreement, request: provision access | relationship, job-requisition, compensation-plan, ownership, budget, obligation | 7.0 |
| 7.2.5 | a candidate enters the pool, or a retention date passes | relationship | relationship, background-check, job-requisition | relationship, obligation, connection | B6 or B8 node |
| 7.3.1 | a hire is signed | people | people, training-plan, training-record, onboarding progress, request: provision access | people, role, policy, process, connection | 7.0 |
| 7.3.2 | a period starts or ends, or a one-on-one occurrence falls due | performance-review | performance-review, meeting-obligation (one-on-one) | people, goal, activity-summary, meeting, org-unit | 7.3 |
| 7.3.3 | a review names a development need, or the team plan names a successor | training-plan | training-plan, career-plan, succession-plan | people, skill, team-plan, performance-review, budget | 7.3 |
| 7.3.4 | a training plan is adopted, or a certificate nears expiry | training-record | training-record, training-plan, development needs, learning evaluation, employee-certificate | skill, people, process, postmortem, goal, obligation | 7.3 |
| 7.4.1 | employees name a representative, or the law requires one | relationship | relationship | relationship, people, obligation | B6 or B8 node |
| 7.4.2 | a representative asks to bargain, or an agreement nears its end | employment-contract | employment-contract, decision: labor agreement, bargaining-round | relationship, compensation-plan, budget, money-summary, obligation | 7.0 |
| 7.4.3 | an agreement is signed, or the representative relationship is quiet past its timer | relationship | relationship | relationship, meeting | B6 or B8 node |
| 7.4.4 | a person raises a grievance | employee-case | employee-case, decision: grievance outcome, request: legal matter | people, policy, obligation | 7.0 |
| 7.4.5 | a person is hired in a new place, or a source the obligations cite changes | request: employment obligation | request: employment obligation, employment obligations | obligation, people | B6 or B8 node |
| 7.5.1 | the rewards decision (7.1.2.2) is taken, or a review falls due | compensation-plan | compensation-plan, employment-contract, pay comparison, engagement and retention indicators | people, budget, money-summary, ownership, employee-survey-response, employee-suggestion, policy | 7.5 |
| 7.5.2 | a person joins, a life event, or the enrollment window opens | benefit-enrollment | benefit-enrollment, benefit reconciliation, request: pay benefits, benefit-claim | compensation-plan, people, connection, money-summary | 7.5 |
| 7.5.3 | the rewards decision names a program, or retention indicators cross a line | compensation-plan | compensation-plan | compensation-plan, people, budget | 7.5 |
| 7.5.4 | a pay period ends | pay due | pay due, request: pay run | employment-contract, timesheet, people, pay-run, obligation | computed |
| 7.5.5 | suggestions or survey responses arrive | suggestion themes | suggestion themes | employee-suggestion, employee-survey-response | computed |
| 7.6.1 | a review or the team plan proposes a move | people | people, decision: promotion or demotion | people, performance-review, team-plan, compensation-plan, budget | 7.0 |
| 7.6.2 | a person asks to leave, a leave starts, or a separation is decided | people | people, decision: separation, request: revoke access, request: end sponsored workers, request: final pay, departure, leave-of-absence | people, employment-contract, connection, obligation, money-summary | 7.0 |
| 7.6.3 | a person decides a relocation or assignment | people | people, request: employment obligation, work-assignment | people, obligation, budget | 7.0 |
| 7.7.1 | a period ends, or someone asks | hr-report | hr-report | people, team-plan, hr-objective-realization, obligation | compiled |
| 7.7.2 | a person asks | employee-case | employee-case | people, policy | 7.0 |
| 7.7.3 | intake, a hire, a change of seat, or a retention date | people | people | people, obligation, connection | 7.0 |
| 7.7.4 | a system is added or fails | request: HR system connection | request: HR system connection | connection, money-summary | B6 or B8 node |
| 7.7.5 | a measure is added or a period ends | employee measure readings | employee measure readings, request: employee measure | measure, people, goal, activity-summary | computed |
| 7.7.6 | a period opens, or a person submits hours | timesheet | timesheet, shift-schedule, hours worked | people, obligation, connection, role | 7.7 |
| 7.7.7 | a person asks a question the reports cannot answer | workforce analysis | workforce analysis | people, goal, activity-summary, timesheet | computed |
| 7.7.8 | an analysis design is accepted | workforce insights | workforce insights, request: send insights | workforce analysis, people | computed |
| 7.7.9 | a person makes a suggestion | employee-suggestion | employee-suggestion | people | 7.7 |
| 7.8.1 | the strategy or the team plan changes, or a period opens | employee-communication | employee-communication | goal, values, people, marketing-brand | 7.8 |
| 7.8.2 | the plan's survey date, or retention indicators cross a line | employee-survey | employee-survey, employee-survey-response, survey score | people, employee-communication | 7.8 |
| 7.8.3 | a planned message falls due | request: send employee message | request: send employee message | employee-communication | B6 or B8 node |

## Findings for other views (not changed here)

- F1. When this view was re-derived, no Human capital workflow wrote any of the six record types it owned then (org-unit, skill, training-plan, training-record, shift-schedule, timesheet), and team-plan has no producer while 21 processes read it. In this draft each has a writer (section 4).
- F2. org-unit's posts[].person and posts[].worker repeat people's role and reports_to and worker's role and team. Under R7 the holder is written once (people for persons, worker for agents) and the org chart compiles the seat; the schema change is not built.
- F3. skill's held_by is a summary of training records and reviews; under R6 it is derived. The schema field is not built as derived.
- F4. people's schema says names only, so performance is in performance-review (N4) and pay terms are in employment-contract. Names move to the table of contact details (EE-612).
- F5. The light fold sent 7.7.2 to IT's service-request. APQC 7.7.2 is an employee's inquiry about treatment or a request for clarification, so it is an employee case (N6), not an IT ticket.
- F6. A3-C5 (draft) says roles and teams are owned by their function, Human capital; the data model gives role and team no function (venture or method level). B7's layout should move the business's own roles and teams to Human capital's folders.
- F7. B12 needs a check that suspending or removing a person pointer revokes that person's workers' outside credentials in the same act (7.6.2.3, RO16, RO17). It is not built.
- F8. The brief says function 12 owns relationships; T8 over one relationship kind written by 3, 7 and 12 gives the venture. The brief's statement is the one that changes.
- F9. meeting-obligation is one type in C4 and in the decided split; the owners decided per counterparty hold under T8 only if each part is its own record type, as drafted here. Contracts are not split: one record type, contract, holds every agreement with anyone outside the business, and External relationships keeps it. An employee's terms stay in Human capital's employment-contract (EE-615).

## Folded out of this view

- The light fold's target-output table is replaced by the processes page and the contract page. Its row sending 7.7.2 to an IT service request is corrected: an employee's inquiry is an employee case.
- The "To re-derive" list is closed. Its four items are resolved on the contract page, section 10.
- The draft's list of four person choices is replaced by the table of rule results under Decisions. The draft had Risk and compliance hold every HR policy; 7.1.2.10 writes them, and requests RQ4 to RQ8 and RO4 are withdrawn.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: old section links were renamed to view links, and the confirmed owner of one-on-one obligations was added.

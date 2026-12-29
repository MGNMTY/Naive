# External relationships: owners, boundary, requests and needs

Up: [the External relationships view](README.md)

Re-derived on 2026-12-15 under the metamodel. Three points the draft left as person choices are settled by rules already decided; the view lists them under Decisions, and section 4a shows the widenings.

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Where the writers sit in more than one process group, the owner is 12.0. An owner is never a person's choice. Computed by the checker script of 2026-12-15, which ran outside the repository. Folders are named by the owner, never numbered: 12.0 `external-relationships/`, 12.1 `investor-relationships/`, 12.4 `legal-and-ethical-issues/`.

A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Home (B7) |
|---|---|---|---|---|
| meeting | 12.1.1, 12.1.2, 12.1.3, 12.2.1.6, 12.2.2.4, 12.5.1, 12.5.2 | 12.0 | 12.0 | one file per meeting |
| engagement-program | 12.1.1, 12.1.3, 12.2.2.4, 12.5.1 | 12.0 | 12.0 | one file per plan; the engagement that reads it is a run per relationship (workflow-run kind, C3 part 10) |
| meeting-obligation (schema not built) | 12.1.1, 12.1.3 | 12.1 | 12.1 | investor-relationships.json, section per obligation |
| disclosure | 12.1.1, 12.1.2, 12.1.3, 12.2.2.2, 12.3.1, 12.3.2, 12.5.2, 12.5.5 | 12.0 | 12.0 | one file per sent copy |
| advocacy-position | 12.2.4, 12.5.3 | 12.0 | 12.0 | one file per position |
| stakeholder-agreement (read `contract`, EE-598) | 12.4.9 | 12.4.9 | 12.4 (lifted) | one file per agreement |
| relationship (written here, not owned here) | 12.1.1, 12.1.2, 12.1.3, 12.2.1, 12.2.2, 12.2.3, 12.3.1, 12.3.2, 12.5.1, 12.5.2, and other functions for their roles | the venture | the venture (decided: one kind with a role field) | the venture's relationships |

Notes on each owned type:

- meeting: the meetings keyed by a 12 relationship; internal meetings and other functions' meetings are theirs; board-meeting is the venture's (E4).
- engagement-program: the plan for one relationship, kept as a record. The engagement reads it and is a run of the workflow-run kind keyed by the relationship; rounds are meetings, round goals are goal records.
- meeting-obligation: investor and lender obligations (C4, confirmed 04:32Z), citing the agreement; occurrences are generated from it by code.
- disclosure: the out log: one snapshot per copy sent to a 12 counterparty (B4 rule 2). The split rule of record placement says a type whose instances separate by role is split, so the rule gives a log split by audience role: 12.0 owns the copies sent to 12's roles, and each other function logs what it sends to its own roles. The in log is the venture's inbound activities plus the requests 12 routes (C5).
- advocacy-position: kept (R5); its spend and registration fields become references to Finance and Risk and compliance records.
- relationship: one kind with a role field, owned by the venture (decided). 12 writes the instances in its roles only: lender, analyst, shareholder, investor, board member, government, agency, trade group, community and press.
- No update is stored. No fact is stored twice and 12 is a compiler that cites other functions' records, so the rule gives: both stored update types, `stakeholder-update` and `press-release`, are retired, and the updates are compiled documents (board-update, press-release), each sent copy a disclosure.
- stakeholder-agreement: replaced by `contract`, one type for every party outside (EE-598). Where this view still says stakeholder-agreement, read contract. Where it says "request: contract for another role", read a request to Human capital for an employee's terms.

The owner of `contract` is set by decision (EE-598) and not by T8: it is 12.4, whichever function's activity asks for the agreement.

## 4a. Widenings in place of added elements

An earlier draft added two processes, one under 12.1 for prospective investors and one under 12.3 for directors. On 2026-12-21 it was decided that an added thing becomes a widening of an existing APQC element, and a new element is allowed only below an existing level (the needs view, "placing a thing"). The rule gives: no new process. Existing elements are widened. APQC's names stay word for word, and their text stays a note.

| Element | APQC text, word for word | What the widening adds | Why the membership test fails for a new element |
|---|---|---|---|
| 12.1.3 Communicate with shareholders | "Practicing regular, transparent communication with shareholders through annual shareholders' meetings, quarterly earnings calls, shareholders letters, one-on-one emails or calls, etc." | equity investors, current and prospective: finding potential investors, the relationship in role investor from the proposed state, the obligations owed them, and the weekly review of the investor relationships | a new process would sit at level 3 beside 12.1.1 to 12.1.3, not below an existing level. Its output, a relationship in role investor, is part of 12.1.3's output once a prospective investor is read as a shareholder to be, so nothing is left for a new element to own |
| 12.3.1 Report financial results | "Reporting financial results to management, and releasing results to the public. Report financial statements, including the income statement, balance sheet, and statement of cash flows." | the relationship in role board member with each director the results are reported to | a new process would sit at level 3 beside 12.3.1 and 12.3.2. Communicating with directors is what both processes already do, and 12.3's own note is "Maintaining relations with representatives of the stockholders", so the relationship is part of their output |
| 12.3.2 Report audit findings | "Reporting audit findings to management. Practice an internal audit with criteria for confirming a problem, a description of the situation, and the root cause of the problem. Make recommendations that resolve the issue." | the same relationship, for each director the findings are reported to | as for 12.3.1 |
| 12.4.2 Manage corporate governance policies | "Administering the system of rules, practices, and processes through which a company is directed and controlled. Balance stakeholder interests including shareholders, management, customers, suppliers, financiers, government, and the community. Outline a strategy for achieving organizational goals, from action plans and internal controls to performance measurement and corporate disclosure." | board composition: who sits on the board and on which seat, stated in the governance summary; a change of seat is a request to the venture, which owns the board record | composition is part of how a company is directed and controlled, APQC's own words for 12.4.2, so a new element under 12.3 would duplicate it |

The widenings follow the table of the needs view's page on placing a thing, which records them (Torian, 2026-12-21 05:43Z). The writers of `relationship` gain 12.3.1 and 12.3.2; its owner stays the venture. The writers of `meeting-obligation` stay 12.1.1 and 12.1.3, so its owner stays 12.1.

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers (code today, or the re-derived writer) | Read by |
|---|---|---|---|---|
| Input | relationship | 0 | 19 (12's roles only: lender, analyst, shareholder, investor (12.1.3 widened), board member (12.3.1 and 12.3.2 widened), government, agency, trade group, community, press. Folds today's partner and investor types (decided). Customer, employee, cofounder, advisor and supplier roles are written by their own functions; the kind is one, with a role field, owned by the venture (decided)) | 12.2.4, 12.4.9, 12.5.4 |
| Input | stakeholder-profile | Strategy 1.1 | 1 (C2.1 re-derived writer 1.1.4.2; 0 in code) | 12.1.1, 12.1.2, 12.1.3, 12.2.1, 12.2.2, 12.2.3, 12.5.1, 12.5.2 |
| Input | goal | Strategy 1.2 | 2 (code) | 12.1.1, 12.1.3, 12.2.3, 12.2.4, 12.3.1, 12.5.1, 12.5.3 |
| Input | values | Strategy 1.2 | 1 (C2.1 re-derived writer 1.2.1.1, widened to the core ideology; 0 in code) | 12.2.4, 12.4.1, 12.5.1, 12.5.3 |
| Input | vision | Strategy 1.1 | 1 (C2.1 re-derived writer 1.1.4.1) | 12.1.3 |
| Input | value-proposition | Strategy 1.2 | 1 (C2.1 re-derived writer 1.2.2.1) | 12.1.2 |
| Input | market-analysis | Strategy 1.1 | 3 (C2.1 re-derived writers 1.1.1.4, .7, .9) | 12.1.2 |
| Input | competitor | Strategy 1.1 | 3 (code) | 12.1.2, 12.5.2 |
| Input | industry-anatomy | Strategy 1.1 | 4 (code) | 12.1.2, 12.2.1, 12.2.3, 12.2.4 |
| Input | constraints | Strategy 1.1 | 3 (C2.1 re-derived writers 1.1.3.1 to .3) | 12.4.9 |
| Input | product | Products (2.0) | 11 (code) | 12.1.2, 12.4.6, 12.5.2, 12.5.4 |
| Input | ip-asset | Products (2.0), moved there (E4) | 2 (its writers were in 12; Products has none yet) | 12.4.6 |
| Input | marketing-message | Marketing and sales (3.0) | 4 (code) | 12.5.1, 12.5.2, 12.5.4 |
| Input | marketing-brand | Marketing and sales (3.0) | 1 (code) | 12.4.6, 12.5.4 |
| Input | people | Human capital (7.0) | 8 (code) | 12.2.1 |
| Input | ownership | Finance (9.0) | 1 (code: the intake step only (C6 gap 1)) | 12.1.3, 12.3.1, 12.4.2 |
| Input | budget | Finance (9.0) | 3 (code) | 12.1.1, 12.2.3, 12.3.1, 12.4.5 |
| Input | financial-statement | Finance (9.0) | 4 (code) | 12.1.1, 12.1.3, 12.3.1 |
| Input | raise | Finance (9.0), moved there (decided) | 1 (its 3 writers were in 12 and no longer write it) | 12.1.1, 12.1.3, 12.4.9, 12.5.4 |
| Input | obligation | Risk and compliance (11.0) | 2 (code) | 12.2.1, 12.2.2, 12.2.4, 12.4.3, 12.4.4, 12.4.5, 12.4.7, 12.4.8, 12.4.9, 12.5.3 |
| Input | risk | Risk and compliance (11.0) | 8 (code) | 12.2.1, 12.2.4, 12.3.2, 12.4.3, 12.4.4, 12.4.5, 12.4.7, 12.4.8, 12.4.9, 12.5.3 |
| Input | audit | Risk and compliance (11.0) | 1 (code) | 12.2.2, 12.3.2 |
| Input | audit-finding | Risk and compliance (11.0) | 3 (code) | 12.2.2, 12.3.2 |
| Input | filing | Risk and compliance (11.0) | 1 (code) | 12.2.2, 12.4.4 |
| Input | policy | 0 | 26 (code) | 12.4.1, 12.4.3, 12.4.6, 12.4.8 |
| Input | legal-matter | Risk and compliance (11.0), moved there (E4) | 1 (its writers were in 12; Risk and compliance has none yet) | 12.4.5, 12.4.7, 12.4.8 |
| Input | board | venture (0) | 1 (code) | 12.3.1, 12.3.2, 12.4.2 |
| Input | decision-rights | venture (0) | 1 (code) | 12.4.2 |
| Input | delegation | venture (0) | 1 (code) | 12.4.2 |
| Input | founder-agreement | venture (0) | 1 (code) | 12.4.2 |
| Input | money-summary | Finance (9.0), computed | 10 | 12.1.1, 12.1.3, 12.2.3, 12.3.1, 12.4.5, 12.5.4 |
| Input | shareholder-list | Finance (9.0), computed from ownership | computed (C6 gap 1: derived from ownership, whose only writer is intake) | 12.1.3 |
| Input | strategy brief | Strategy 1.2 (1.2.9 compiles it) | computed | 12.1.2, 12.1.3, 12.5.1 |
| Control | decision rights, delegation, publication policy, the information rights and covenants in each agreement, consent of anyone named | venture (0); agreements are 12.4's contracts | 0 for the venture's three | see the process contracts |
| Output | relationship (12's roles, owned by the venture), meeting, engagement-program, meeting-obligation, disclosure, advocacy-position, contract | External relationships | | the venture's derived stakeholder list (C6), Strategy 1.1.4.2, every function that reads an obligation or a counterparty |
| Output (Compiled, outbound documents) | lender-packet, analyst-briefing, board-update, audit-inquiry-response, financial-results-report, audit-findings-report, code-of-ethics, governance-summary, press-release | External relationships | | outside parties, each sent copy a disclosure |
| Output (Compiled at 12.0) | port-log (the in and out log), relationships-register | External relationships | | the founder, B4 saved views |
| Mechanism | external relationships agent, code, the founder (person-only acts), connections (mail, calendar, conferencing) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | financial-statement | 12.1.1 | Finance (9.0) | 0 producers today; C2.9 must declare the writer (9.x close and report) |
| RQ2 | financial-statement | 12.1.3 | Finance (9.0) | joins the first financial-statement request (B8: one request per missing record) |
| RQ3 | financial-statement | 12.3.1 | Finance (9.0) | joins the first financial-statement request (B8: one request per missing record) |
| RQ4 | raise | 12.1.1 | Finance (9.0) | moved to Finance (decided); 0 writers there until C2.9 is re-derived |
| RQ5 | raise | 12.1.3 | Finance (9.0) | joins the first raise request (B8: one request per missing record) |
| RQ6 | raise | 12.4.9 | Finance (9.0) | joins the first raise request (B8: one request per missing record) |
| RQ7 | raise | 12.5.4 | Finance (9.0) | joins the first raise request (B8: one request per missing record) |
| RQ8 | ownership | 12.1.3 | Finance (9.0) | 1 producer (intake only); the shareholder list needs a writer that runs after intake (C6 gap 1, need N4) |
| RQ9 | audit | 12.2.2 | Risk and compliance (11.0) | 0 producers today |
| RQ10 | audit | 12.3.2 | Risk and compliance (11.0) | joins the first audit request (B8: one request per missing record) |
| RQ11 | audit-finding | 12.2.2 | Risk and compliance (11.0) | 0 producers today |
| RQ12 | audit-finding | 12.3.2 | Risk and compliance (11.0) | joins the first audit-finding request (B8: one request per missing record) |
| RQ13 | filing | 12.2.2 | Risk and compliance (11.0) | 0 producers today |
| RQ14 | filing | 12.4.4 | Risk and compliance (11.0) | joins the first filing request (B8: one request per missing record) |
| RQ15 | policy | 12.4.1 | Risk and compliance (11.0) | 0 producers today |
| RQ16 | policy | 12.4.3 | Risk and compliance (11.0) | joins the first policy request (B8: one request per missing record) |
| RQ17 | policy | 12.4.6 | Risk and compliance (11.0) | joins the first policy request (B8: one request per missing record) |
| RQ18 | policy | 12.4.8 | Risk and compliance (11.0) | joins the first policy request (B8: one request per missing record) |
| RQ19 | legal-matter | 12.4.5 | Risk and compliance (11.0) | moved there (E4); 0 writers there until C2.11 is re-derived |
| RQ20 | legal-matter | 12.4.7 | Risk and compliance (11.0) | joins the first legal-matter request (B8: one request per missing record) |
| RQ21 | legal-matter | 12.4.8 | Risk and compliance (11.0) | joins the first legal-matter request (B8: one request per missing record) |
| RQ22 | ip-asset | 12.4.6 | Products (2.0) | moved there (E4); 0 writers there until C2.2 is re-derived |
| RQ23 | board | 12.3.1 | venture (0) | person-only governance record; a decision card |
| RQ24 | board | 12.3.2 | venture (0) | joins the first board request (B8: one request per missing record) |
| RQ25 | board | 12.4.2 | venture (0) | joins the first board request (B8: one request per missing record) |
| RQ26 | decision-rights | 12.4.2 | venture (0) | person-only; also a control on most processes here |
| RQ27 | delegation | 12.4.2 | venture (0) | person-only |
| RQ28 | founder-agreement | 12.4.2 | venture (0) | person-only, signed by persons |
| RQ29 | publication-policy | every process that sends (control) | venture (0) | control; person-only, a decision card |

Outbound: what a process asks of another owner when its work produces that owner's record. Inbound items 12's port receives become RO20.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 12.1.1 | record the debt raise and the facility's terms | Finance (9.0), owner of raise and of the financial instrument |
| RO2 | 12.1.2 | market intelligence from analysts | Strategy 1.1, owner of market-analysis and competitor |
| RO3 | 12.1.3 | answer each shareholder ask (cap table, runway, metrics) | the owner of the record each ask needs, by T5 (mostly Finance 9.0) |
| RO4 | 12.2.1 | record each obligation an authority reveals | Risk and compliance (11.0), owner of obligation |
| RO5 | 12.2.2 | the evidence an audit inquiry asks for | Risk and compliance (11.0), owner of audit and audit-finding |
| RO6 | 12.2.3 | membership agreement and fee | 12.4.9 (agreement; rises to 12.0 and is handed down), Finance (9.0) for the fee |
| RO7 | 12.2.4 | registration filing and lobbying spend | Risk and compliance (11.0) for the filing, Finance (9.0) for the spend |
| RO8 | 12.3.2 | remediation of each finding | Risk and compliance (11.0) |
| RO9 | 12.4.1 | adopt each binding rule of the code as a policy; change a value | Risk and compliance (11.0) for policy, Strategy 1.2 for values |
| RO10 | 12.4.2 | change governance | venture (0), person-only |
| RO11 | 12.4.3 | run a preventive program; train for it | Risk and compliance (11.0); Human capital (7.0) |
| RO12 | 12.4.4 | plan the compliance program; close each gap | Risk and compliance (11.0) |
| RO13 | 12.4.5 | open the legal matter; budget and pay counsel | Risk and compliance (11.0); Finance (9.0) |
| RO14 | 12.4.6 | file, renew or defend a right; rules on its use | Products (2.0); Risk and compliance (11.0) |
| RO15 | 12.4.7 | open the dispute matter | Risk and compliance (11.0) |
| RO16 | 12.4.8 | answer a legal question | Risk and compliance (11.0) |
| RO17 | 12.4.9 | document an employee's terms, which are no `contract` (EE-598) | Human capital (7.0) |
| RO18 | 12.5.3 | civic spend | Finance (9.0) |
| RO19 | 12.5.5 | log the publication and put it on the business's pages | Marketing and sales (3.0), writer of publications and site-presence |
| RO20 | 12.0 port intake (code rule, not an element) | route an unmatched inbound item to its owner | the owner of the record it asks for, by T5 (C5 inbound routing) |

## 7. Needs (B5) and membership tests

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | relationship | 12.1.1, 12.1.2, 12.1.3, 12.2.1, 12.2.2, 12.2.3, 12.3.1, 12.3.2, 12.5.1, 12.5.2 outputs; read by 12.2.4, 12.4.9 and the venture's stakeholder list | the venture (decided: one kind with a role field) | record type for the relationship kind of C3, 12's roles; migrates partner and investor | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N2 | meeting-obligation | 12.1.1 and 12.1.3 outputs; read by 12.4.4 | 12.1 (writers 12.1.1, 12.1.3) | record type of C4 with an recurrence rule cadence and a window, citing the agreement | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N3 | engagement-program | 12.1.1, 12.1.3, 12.2.2.4, 12.5.1 outputs | 12.0 | a workflow-run keyed by the relationship (C3 part 10); the plan has a record type of its own, `engagement-program`, and the run that reads it is not built | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); the record type is built and no program writes it (drafted, person confirms) |
| N4 | shareholder register (ownership writer after intake) | 12.1.3 reads the shareholder list derived from it; 12.3.1 and 12.4.2 read ownership (C6 gap 1) | Finance (9.0) | restated: the shareholder list is derived from ownership; Finance declares a writer that runs on every signed instrument (B5 step 5 quick path); request RQ ownership | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |
| N5 | relationship, role investor, state proposed (prospective investors) | nothing writes a prospective investor; read by 12.1.3 (pipeline) and Finance's raise | 12.1 | 12.1.3 widened to equity investors, current and prospective; it writes the relationship at state proposed (section 4a) | the rule gives a widening, not a process (2026-12-21) (drafted, person confirms) |
| N6 | relationship, role board member | nothing writes a board member relationship; C3 names 12.3 | 12.3 | 12.3.1 and 12.3.2 widened to the relationship with each director they report to; 12.4.2 widened to board composition (section 4a) | the rule gives widenings, not a process (2026-12-21) (drafted, person confirms) |

Membership tests (B5 part 4), run on this table by hand before the widening rule; criterion 4 (the judge, veto only) and the calibration on APQC's 2,017 elements are not built, so no result here is final.

| Id | Candidate | Parents tried | Criteria | Result |
|---|---|---|---|---|
| MT1 | Identify potential lenders | 12.1.1 | noun lender = lender: pass; verb identify is a part of build: pass; output relationship (role lender, proposed) inside 12.1.1's outputs: pass; definition (judge, veto only): not run; best fit: pass | resolved without an element: 12.1.1 already writes lender relationships, so it declares the write at state proposed (B5 step 6) |
| MT2 | Identify potential investors | 12.1.1, 12.1.2, 12.1.3, then 12.1 | under 12.1.1 noun fails (lender is not investor); 12.1.2 fails (analyst); 12.1.3 fails (a prospective investor is not a shareholder). At 12.1: noun investor pass, verb build includes identify pass, output pass, definition not run, best fit pass | fails as worded at every existing L3; a new L3 under 12.1 is not below an existing level, so the rule gives the widening of 12.1.3 (section 4a) |
| MT3 | Maintain relations with board members | 12.3.1, 12.3.2, then 12.3 | under 12.3.1 and 12.3.2 noun fails (financial results, audit findings). At 12.3: noun board pass, verb manage relations pass, output relationship (role board member) pass, definition not run, best fit pass | fails as worded at every existing L3; a new L3 under 12.3 is not below an existing level, so the rule gives the widenings of 12.3.1, 12.3.2 and 12.4.2 (section 4a) |

## 8. Reads deleted (delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| market-anatomy | 12.1.2, 12.2.1, 12.2.2, 12.2.3, 12.4.4, 12.5.2, 12.5.3 | 0 producers; Strategy's market-analysis covers it |
| icp | 12.1.2, 12.4.9, 12.5.1 | merged into stakeholder-profile (02:49Z); the customer role is excluded from 12.0 |
| deal | 12.2.3, 12.4.3, 12.4.5, 12.4.6, 12.4.7, 12.4.8, 12.4.9 | retired (R7); opportunity is Marketing and sales' |
| opportunity, customer, service-offer, engagement, support-case | 12.2.3, 12.4.3, 12.4.7, 12.4.8, 12.4.9, 12.5.1, 12.5.3 | customer management is excluded from 12.0; their legal pieces go to Risk and compliance; customer is kept only for consent in 12.5.4 |
| spend-register | 12.1.1, 12.2.2, 12.2.3, 12.3.1, 12.4.4, 12.4.5 | money-summary is derived from it (derive, don't read) |
| investor | 12.1.1, 12.1.3 | folds into relationship (decided) |
| stakeholder-update | 12.1.3, 12.3.1, 12.3.2 | retired: the rule gives compiled updates, never a stored copy (board-update) |
| evidence | 12.2.2, 12.3.2, 12.4.4, 12.4.5, 12.4.7 | unowned; the evidence an inquiry or matter needs is Risk and compliance's (requested) |
| knowledge-sources, raw-source | 12.2.1 | not named by any 12 definition; 0 producers |
| validation-team, founder | 12.2.1, 12.4.2, 12.4.6, 12.5.3 | founder folds into people (decided); people kept only for 12.2.1.2 |
| pillar, alignment | 12.4.1 | values (Strategy 1.2.1.1, widened) covers pillars; alignment is computed (decided) |
| internal-terms | 12.4.2, 12.4.8 | engine data, not a business record |
| publications, site-presence, marketing-content | 12.5.1, 12.5.2, 12.5.5 | 12.5.5 asks Marketing and sales to log and post instead of reading them |
| product-capability | 12.4.6 | product covers what is protected |
| exit | 12.4.2 | not stated by the governance summary |
| venture-goal | 12.3.1 | goal covers what the report is read against |
| meeting (unowned input) | 12.2.2 | now 12's own output |
| supplier | 12.5.3 | not named by the definition |
| handoff | all 23 (as an output) | replaced by B8 requests (R4) |

## 9. Today's workflows that are not APQC elements

| Workflow | Maps to | Status |
|---|---|---|
| intake (external relationships) | level 1 trigger that opens first runs of 12.1.3 (and 12.1.1 when a lender is named); its writes move: investor to relationship, raise to a request to Finance | mapped (drafted, person confirms) |
| monthly-investor-update | a meeting-obligation occurrence run by 12.1.3; the check-holders body reads the derived shareholder list | mapped (drafted, person confirms) |
| weekly-raise-review | a scheduled run of 12.1.3, as widened, over the investor relationships; the raise itself is reviewed by Finance | mapped (drafted, person confirms) |
| port intake routing (C5) | a level 1 code rule of 12.0 that raises B8 requests (RO20); not an element | mapped (drafted, person confirms) |

## 10. The To re-derive items, and the brief's points

| Item | Resolution |
|---|---|
| 1. ICOM is not authored | Authored for all 23 processes ([the processes page](processes.md#3-level-3-the-processes)); levels 1 and 2 are computed from them. Five processes (12.4.3, 12.4.5, 12.4.6, 12.4.7, 12.4.8) end in a Decision or a Request, as the legal work they carry is owned elsewhere. |
| 2. Every boundary row was a handoff | Each is now a B8 request to the record type's owner by T5 and T8: filing, audit and audit-finding to Risk and compliance (RQ), statements and raise to Finance (RQ), and twenty outbound requests (RO1 to RO20). No process writes another function's record. |
| 3. Relationship roles and their owners | One relationship kind with a role field is decided, owned by the venture, which agrees with C6. 12 writes its roles (section 4); customer is written by Marketing and sales, employee, cofounder and advisor by Human capital, supplier by Supply chain. The stakeholder list stays a venture-level derived record. |
| 4. 12.1.3 shareholder register | Restated as need N4: the shareholder list is derived from ownership (Finance), whose only writer is the intake step. 12.1.3 imports it with a request to Finance (RQ ownership). |
| 5. Investor obligations, legal matters, contracts, raise | meeting-obligation is owned by 12.1 (writers 12.1.1, 12.1.3). legal-matter goes to Risk and compliance, ip-asset to Products, board-meeting to the venture; contract holds every agreement with a party outside (EE-598, owner 12.4). raise moves to Finance: 12.1.1 no longer writes it and requests it (RO1). |
| 6. Prospecting investors and lenders | Lenders: resolved inside 12.1.1 (MT1). Investors: 12.1.3 is widened to equity investors, current and prospective (section 4a), and need N5 is met by it. |
| added. The two added processes | The processes added on 2026-12-15 for investors and directors are replaced by widenings of 12.1.3, 12.3.1, 12.3.2 and 12.4.2 (section 4a), under the rule of 2026-12-21. |

## Findings for other views (not changed here)

- C6 part 1 line 2 says the venture owns the relationship kind because functions 3, 4, 7, 9, 11 and 12 write it. That stands: one kind with a role field, owned by the venture, is decided. C6's sequence diagram still names the added investor process; it should name 12.1.3, as widened.
- C2.11 lists `disclosure` among its kinds with the venture as owner. The rule gives a log split by audience role, so the copies sent to 12's roles are owned at 12.0. C2.11 and B7 should state the split.
- C3 part 4.2 places the investor role under 12.1 with the test deciding 12.1.3 or a new process: the rule gives 12.1.3, widened. The board member role is written by 12.3.1 and 12.3.2, widened, and board composition is 12.4.2's, widened. C3 should say so.
- C2.1 lists the pitch deck as a Strategy key document compiled at 1.0, while documents.json puts pitch-deck in External relationships. Under the compiler rule both can hold: Strategy compiles it and 12 sends it and logs the disclosure. One view should say so.
- Today's partner kinds include reseller, alliance and partner. Reseller is a Marketing and sales channel role; alliance and partner have no 12 element unless the partner is a trade or industry group (12.2.3), and Strategy 1.2.3.1 sets the partner strategy. C2.3 and C2.1 should place those roles.
- B13 part 2 makes the delivery record plus the snapshot the output of a send. The disclosure schema logs documents only, so a plain message (an email answer to an investor) needs either a disclosure without a document kind or C5's outbound delivery node. The out log should name one record for both.
- C4's occurrence (due, proposed, booked, held, missed) has no record type; this draft keeps it with its meeting-obligation (owner 12.1), generated by code. C4 should say whether it is its own kind.
- Five 12.4 processes end in a Decision or a Request because the legal records they touch are owned elsewhere (E4). B4 or B11 should say these count as typed primary results, the same finding as in C2.1.


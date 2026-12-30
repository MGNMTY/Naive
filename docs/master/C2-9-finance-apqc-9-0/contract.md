# Finance: owners, boundary, requests and needs

Up: [the Finance view](README.md)

Re-derived on 2026-12-15 under the metamodel, with the three choices Torian settled on 2026-12-21 applied (decisions FND-1 to FND-3 in the view) and the equity element replaced by two widenings (section 4a).
What each activity writes that once named something no record type holds, and which activities wait and for what, is in [Finance's silent activities](../../../packages/naive/src/functions/finance/silent-activities/README.md) ([EE-679](../../decisions/EE-679.json)).

## 4. Owners placed by T5 and T8

T8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by the checker script of 2026-12-15, which ran outside the repository. Homes follow B7: a master or reference type is a record of its own under its owner; a transactional type is one file per instance in a folder named after the type, under its owner's name. In a business folder each of these is a file; on the hosted service it is a row in the business's own database ([EE-546](../../decisions/EE-546.json), [EE-559](../../decisions/EE-559.json)). System of record follows A3 and was proposed here and accepted by Torian on 2026-12-21 (decision FND-3).
A file the table names for a process group ([EE-641](../../decisions/EE-641.json)) or for the function ([EE-675](../../decisions/EE-675.json)) is gone: each record is kept on its own under the owner given, and the new names are not decided.

| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) | System of record (A3, accepted as decision FND-3) |
|---|---|---|---|---|---|
| ledger-account | 9.1.4.1, 9.3.2.1, 9.4.2.1 | 9.0 | 9.0 | finance.json, section ledger-account | synced (accounting rail) |
| journal-entry | 9.1.3.1, 9.2.2.4, 9.2.3.5, 9.2.4.5, 9.2.5.6, 9.3.2.2, 9.3.2.3, 9.3.2.4, 9.3.2.5, 9.3.2.6, 9.3.2.7, 9.3.2.9, 9.3.3.3, 9.3.3.4, 9.3.3.5, 9.3.3.6, 9.4.2.2, 9.4.2.4, 9.5.2.7, 9.6.1.5, 9.6.1.6, 9.6.1.11, 9.7.2.6, 9.7.3.2, 9.7.3.5, 9.7.3.6, 9.7.4.6, 9.7.4.7, 9.7.4.8, 9.7.5.6, 9.9.2.4, 9.9.2.5, 9.10.2, 9.10.4, 9.11.4 | 9.0 | 9.0 | finance/journal-entry/, one file per entry | synced (accounting rail) |
| financial-statement | 9.3.4.1, 9.3.4.2, 9.3.4.8, 9.10.4 | 9.0 | 9.0 | finance/financial-statement/, one file per entry | naive (issued and fixed; figures derived from the journal) |
| invoice | 9.2.2.2, 9.2.2.3, 9.2.2.5, 9.2.4.3, 9.2.5.5, 9.6.1.1, 9.6.1.3, 9.6.1.7, 9.7.2.8 | 9.0 | 9.0 | finance/invoice/, one file per entry | external or synced (billing rail) |
| payment | 9.2.3.2, 9.2.3.3, 9.5.2.5, 9.5.2.6, 9.5.3.3, 9.6.1.4, 9.6.1.8, 9.6.2.4, 9.7.2.3, 9.7.3.3, 9.7.3.4, 9.10.2, 9.11.6, 9.11.9 | 9.0 | 9.0 | finance/payment/, one file per entry | synced (bank rail) once a bank is connected; until then a person records each payment as paid ([EE-613](../../decisions/EE-613.json)); Naive never moves money |
| expense-claim | 9.6.2.2, 9.6.2.3, 9.6.2.4, 9.6.2.5, 9.6.3.4 | 9.6 | 9.6 | payables-and-expenses/expense-claim/, one file per entry | synced (expense or card rail) |
| exchange-rate | 9.10.1 | 9.10.1 | 9.10 (lifted) | international-funds/exchange-rate/, one file per entry | external source, synced |
| forecast | 9.1.1, 9.1.2.4, 9.7.2.4; Supply Chain's 4.1.2.1 and 4.1.2.5 (EE-658); 6.2.1.1 for customer contacts | the business | the business | finance/forecasts/, one file per entry | naive |
| financial-instrument | 9.2.4.6, 9.6.3.3, 9.6.3.5, 9.6.3.6, 9.7.2.2, 9.7.4.5, 9.7.5.5, 9.11.10 | 9.0 | 9.0 | finance.json, section financial-instrument | naive until a cap table or lending rail exists |
| tax-registration | 9.9.1.3 | 9.9.1.3 | 9.9 (lifted) | taxes.json, section tax-registration | naive (mirror of the authority's register) |
| fraud-case | 9.7.6 | 9.7.6 | 9.7 (lifted) | treasury/fraud-case/, one file per entry | naive |
| pay-run | 9.5.2.1, 9.5.2.2, 9.5.2.3, 9.5.2.4, 9.5.2.7, 9.5.2.8 | 9.5.2 | 9.5 (lifted) | payroll/pay-run/, one file per entry | external (payroll rail) |
| trade-screening | 9.11.1, 9.11.2 | 9.11 | 9.11 | global-trade/trade-screening/, one file per entry | naive record of an external check |
| customs-declaration | 9.11.5, 9.11.6, 9.11.7, 9.11.8, 9.11.9 | 9.11 | 9.11 | global-trade/customs-declaration/, one file per entry | external (customs or broker) |
| money-account | 9.6.3.3, 9.6.3.6, 9.7.2.1, 9.7.2.7, 9.7.3.1 | 9.0 | 9.0 | finance.json, section money-account | synced (bank and card rails) |
| spend-register | 9.1.4.3, 9.1.4.4, 9.1.5.7 | 9.1 | 9.1 | management-accounting/spend-register/, one file per entry | naive, amounts synced from the bank |
| budget | 9.1.2.2, 9.1.2.3, 9.4.1.2 | 9.0 | 9.0 | finance.json, section budget | naive |
| ownership | 9.7.4.7 | 9.7.4.7 | 9.7 (lifted) | treasury.json, section ownership | naive until a cap table rail exists |
| raise | 9.7.4.5 | 9.7.4.5 | 9.7 (lifted) | treasury/raise/, one file per entry | naive |
| fund-thesis | 9.7.4.1 | 9.7.4.1 | 9.7 (lifted) | treasury.json, section fund-thesis | naive |
| fund-terms | 9.7.4.5 | 9.7.4.5 | 9.7 (lifted) | treasury.json, section fund-terms | naive |
| time-entry (schema not built) | 9.5.1.2, 9.5.1.4 | 9.5.1 | 9.5 (lifted) | payroll/time-entry/, one file per entry | external or synced (time tool) |
| credit-review | 9.2.1.3, 9.2.1.5, 9.7.4.2 | 9.0 | 9.0 | finance/credit-review/, one file per entry | naive |
| payment-application | 9.2.3.3, 9.7.3.4 | 9.0 | 9.0 | finance/payment-application/, one file per entry | naive |
| account-reconciliation | 9.3.2.5, 9.3.2.6, 9.6.3.4, 9.7.2.1 | 9.0 | 9.0 | finance/account-reconciliation/, one file per entry | naive |
| payee-account-check | 9.7.2.3 | 9.7.2.3 | 9.7 (lifted) | treasury/payee-account-check/, one file per entry | naive |
| variance-explanation | 9.1.2.5, 9.1.3.5, 9.3.4.3, 9.3.4.4, 9.4.2.3 | 9.0 | 9.0 | finance/variance-explanation/, one file per entry | naive |
| pay-deduction | 9.5.2.3 | 9.5.2.3 | 9.5 (lifted) | payroll.json, section pay-deduction | external (payroll rail) |
| withholding-statement | 9.5.2.4 | 9.5.2.4 | 9.5 (lifted) | payroll/withholding-statement/, one file per entry | external (payroll rail) |
| group-company | 9.3.4.8 | 9.3.4.8 | 9.3 (lifted) | general-accounting.json, section group-company | naive |
| hedge-designation | 9.7.5.5, 9.7.5.6 | 9.7.5 | 9.7 (lifted) | treasury/hedge-designation/, one file per entry | naive |
| market-rate | 9.7.4.8 | 9.7.4.8 | 9.7 (lifted) | treasury/market-rate/, one file per entry | external source, synced |
| origin-certificate | 9.11.8 | 9.11.8 | 9.11 (lifted) | global-trade/origin-certificate/, one file per entry | naive |

Torian agreed the last 11 rows on 2026-12-26, with their fields and writers, all but two fields. The agents added `supersedes` and `answer_due` on 2026-12-27, for rules 2 and 6 of the seven he agreed that day (EE-633). Each is a fact Finance's documents need and no record held ([why each is one](../../../packages/naive/src/functions/finance/new-types.ts)).

The checker test confirms the cap table point: if a second element outside 9.7 (for example 9.1.2.2, or intake as a writer) also wrote ownership, T8 would put the owner at 9.0. Here only 9.7.4.7 writes it, and intake is a trigger.

Record types of other functions that Finance writes (decision FND-1: Finance's activities write them; the placement rule moves each to the venture once another function also writes it):

| Record type | Finance writers | Owner today | Effect |
|---|---|---|---|
| policy | 9.1.1, 9.1.2.1, 9.2.1.1, 9.2.3.1, 9.2.4.1, 9.2.5.1, 9.3.1.2, 9.3.1.3, 9.3.3.1, 9.4.1.1, 9.5.1.1, 9.6.2.1, 9.6.3.1, 9.7.1.1, 9.7.1.2, 9.7.1.3, 9.7.1.6, 9.7.4.1, 9.7.5.1, 9.8.1.2 | 0 | Finance's policy activities write it here |
| control | 9.7.1.7, 9.8.1.3, 9.8.2.2 | 0 | producers are 9.7.1.7, 9.8.1.3 and 9.8.2.2 here |
| control-test | 9.7.1.4, 9.7.1.5, 9.8.2.1 | 0 | producers are 9.7.1.4, 9.7.1.5 and 9.8.2.1 here |

## 4a. Two widenings in place of an added element

An earlier draft added an element under 9.7.4 for raising equity and keeping the cap table. APQC's own activities cover it once two of them are read wider, so no element is added (decided by Torian, 2026-12-21 05:43Z).

| APQC activity | Its text covers | Widened to also cover | Writes |
|---|---|---|---|
| 9.7.4.5 Process and oversee debt and investment transactions | loans and investments | equity issuances, grants, SAFEs and convertible notes, the raise they belong to, and a fund's terms | financial-instrument, raise, fund-terms |
| 9.7.4.7 Produce debt and investment accounting transaction reports | instrument entries and the debt and investment report | the capitalization table, which cites every instrument by id and holds none of its own | ownership |

A person signs every instrument. Human capital never writes a grant: it raises a request to 9.7.4 when it offers one (decision FND-2).

## 5. The level 1 boundary

| Arrow | Record type | Owner | Producers today | Read by |
|---|---|---|---|---|
| Input | goal | Strategy (1.2) | 2 | 9.1.1, 9.1.2, 9.1.5, 9.3.4, 9.4.1, 9.7.4 |
| Input | constraints | Strategy (1.1) | 3 | 9.1.1, 9.3.1 |
| Input | strategic-initiative | Strategy (1.3) | 7 | 9.1.2, 9.4.1 |
| Input | validation-pricing | Strategy (1.1), P5 of C2.1 open | 1 | 9.1.2, 9.1.5 |
| Input | industry-anatomy | Strategy (1.1) | 4 | 9.9.1 |
| Input | values | Strategy (1.2) | 1 | 9.8.1 |
| Input | exit | Strategy (1.2), moved from Finance (C2.1 P3) | 1 | 9.7.4 |
| Input | product | Products (2.0) | 11 | 9.1.2, 9.1.3, 9.1.5, 9.2.2, 9.2.5, 9.9.1, 9.11.2, 9.11.3, 9.11.5, 9.11.7, 9.11.8, 9.11.9 |
| Input | opportunity | Marketing and Sales (3.0) | 11 | 9.1.2, 9.1.5, 9.2.1 |
| Input | supplier | Supply chain (4.0) | 4 | 9.6.1, 9.7.6, 9.11.1, 9.11.2, 9.11.3, 9.11.5, 9.11.6, 9.11.8, 9.11.10 |
| Input | purchase-order | Supply chain (4.0) | 4 | 9.1.3, 9.3.3, 9.4.2, 9.6.1, 9.11.3, 9.11.5, 9.11.6, 9.11.7, 9.11.9, 9.11.10 |
| Input | service-offer | Service delivery (5.0) | 4 | 9.1.3, 9.2.2, 9.2.5 |
| Input | service-engagement | Service delivery (5.0) | 22 | 9.1.5, 9.2.2, 9.5.1 |
| Input | support-case | Customer service (6.0) | 20 | 9.2.2, 9.2.5 |
| Input | people | Human capital (7.0) | 8 | 9.1.2, 9.5.1, 9.5.2, 9.5.3, 9.6.2, 9.6.3, 9.7.1, 9.7.4, 9.7.6, 9.8.1, 9.9.1 |
| Input | connection | IT (8.0) | 4 | 9.1.4, 9.2.3, 9.3.1, 9.3.2, 9.5.2, 9.6.1, 9.6.3, 9.7.2, 9.10.1 |
| Input | fixed-asset | Assets (10.0) | 11 | 9.1.4, 9.3.2, 9.3.3, 9.4.1, 9.4.2 |
| Input | lease | Assets (10.0) | 4 | 9.1.4, 9.3.3, 9.4.1 |
| Input | obligation | Risk and compliance (11.0) | 2 | 9.3.1, 9.3.4, 9.5.3, 9.7.1, 9.7.4, 9.8.1, 9.9.1, 9.9.2, 9.11.2, 9.11.8 |
| Input | risk | Risk and compliance (11.0) | 8 | 9.7.1, 9.7.4, 9.7.5, 9.7.6, 9.8.1, 9.8.2 |
| Input | policy | 0 | 6 | 9.8.2 |
| Input | control | 0 | 5 | 9.8.2, 9.8.3 |
| Input | control-test | 0 | 1 | 9.8.3 |
| Input | relationship | 0 | 30 | 9.7.2, 9.7.4, 9.8.3, 9.11.1, 9.11.10 |
| Input | process | Capabilities (13.0) | 10 | 9.8.1 |
| Input | project | 0 | 9 | 9.4.1, 9.4.2, 9.5.1 |
| Input | board | venture (0) | 1 | 9.3.4, 9.8.1, 9.8.3 |
| Input | customer-account | the business | 10 | 9.1.3, 9.1.5, 9.2.1, 9.2.2, 9.2.3, 9.2.4, 9.2.5, 9.7.6, 9.9.1, 9.11.1, 9.11.2, 9.11.6, 9.11.10 |
| Control | decision rights, delegation (approval limits), founder agreement, publication policy, venture phase | venture (0) | 0 for the first four | see the process contracts |
| Output | budget, forecast (the business owns the type), money-summary (computed), invoice, payment, journal-entry, financial-statement, financial-instrument, ownership (cap table), raise, pay-run, tax-registration | Finance | | read by every function that plans or spends |
| Output (key documents, Compiled at 9.0) | budget, financial-projections, cap-table, bank-accounts, spend-vs-budget (functions/documents.json) | Finance | | B9 |
| Mechanism | finance agent, code, outside rails by sync, the founder (person-only acts: approve, sign, file) | | | |

## 6. Requests (B8), replacing every handoff

Inbound: a process imports a record that does not exist yet.

| Id | Record type | Importer | Owner asked | Note |
|---|---|---|---|---|
| RQ1 | board | 9.3.4 | venture (0) | 0 producers; person-only (board-meeting and board go to the venture) |
| RQ2 | board | 9.8.1 | venture (0) | joins RQ1 |
| RQ3 | board | 9.8.3 | venture (0) | joins RQ1 |
| RQ4 | decision rights | 9.1.1 | venture (0) | control; person-only, a decision card (joins C2.1 RQ10) |
| RQ5 | delegation (approval limits) | 9.3.1 | venture (0) | control; person-only; 9.3.1.4 raises it (joins C2.1 RQ11) |
| RQ6 | publication policy | 9.3.4 | venture (0) | control; person-only (joins C2.1 RQ13) |
| RQ7 | founder agreement | 9.7.4 | venture (0) | control; signed by persons (joins C2.1 RQ12) |

Outbound: what a process asks of another function's owner when its result needs work there.

| Id | Process | Request | Owner asked |
|---|---|---|---|
| RO1 | 9.1.5 | change product or customer mix | Products (2.0), owner of product; Marketing and Sales (3.0), owner of customer |
| RO2 | 9.2.1 | suspend or reinstate account | Marketing and Sales (3.0), owner of customer |
| RO3 | 9.2.2 | fix billing data | Marketing and Sales (3.0), owner of customer; Products (2.0), owner of product |
| RO4 | 9.2.4 | recovery matter; sign a payment plan or new terms | Risk and compliance (11.0), which opens the legal matter (EE-602); External relationships (12.0), owner of contract |
| RO5 | 9.2.5 | answer the customer on a deduction | Customer service (6.0), owner of support-case |
| RO6 | 9.3.1 | approval limits | venture (0), owner of delegation (person-only) |
| RO7 | 9.3.1 | financial systems (accounting, billing, bank connections) | IT (8.0), owner of connection |
| RO8 | 9.3.1 | service levels of outside finance providers | Service delivery (5.0), owner of service-level, for the promise; External relationships (12.0), owner of contract, keeps the signed agreement, one record type for everyone outside the business (EE-615) |
| RO9 | 9.3.3 | fix asset master data; physical count | Assets (10.0), owner of fixed-asset |
| RO10 | 9.3.4 | board review of the board financial pack | venture (0), owner of board-meeting |
| RO11 | 9.3.4 | deliver shareholder report | External relationships (12.0), owner of stakeholder-update and the out log |
| RO12 | 9.3.4, 9.5.3, 9.9.2 | file return or report | Risk and compliance (11.0), owner of filing (a person files) |
| RO13 | 9.4.1 | open approved capital project; acquire asset | Capabilities (13.0), 13.2.3 writes project; Assets (10.0) |
| RO14 | 9.4.2 | register capitalized asset | Assets (10.0), owner of fixed-asset |
| RO15 | 9.6.1 | supplier e-invoicing connection | IT (8.0), owner of connection |
| RO16 | 9.7.1 | security requirements on bank connections | IT (8.0), owner of connection |
| RO17 | 9.7.4 | commit relationship (investor or lender) when an instrument is signed; intermediaries | External relationships (12.0), which keeps the relationships |
| RO18 | 9.7.6 | legal matter for a fraud case | Risk and compliance (11.0), which opens the legal matter (EE-602) |
| RO19 | 9.8.1 | establish board and audit committee | venture (0), owner of board (person-only) |
| RO20 | 9.8.1 | process objectives and risks; risk tolerances | Capabilities (13.0), owner of process; Risk and compliance (11.0), owner of risk |
| RO21 | 9.8.3 | deliver controls report | Risk and compliance (11.0) for regulators; External relationships (12.0) for share and debt holders and auditors |
| RO22 | 9.9.1 | obligation per tax registration | Risk and compliance (11.0), owner of obligation |
| RO23 | 9.11.3 | record tariff classification on the product | Products (2.0), owner of product |
| RO24 | 9.6.1, 9.7.2 | put a talk with a supplier or bank on record | Marketing and Sales (3.0), owner of interaction |
| RO25 | 9.8.1 | a figure that shows how a process does | Capabilities (13.0), owner of metric |
| RO26 | 9.8.1, 9.9.1 | write risk limits and tax rules into a policy | Risk and compliance (11.0), owner of policy |
| RO27 | 9.9.2 | put the answer to a tax authority on its notice | Risk and compliance (11.0), owner of authority-notice |
| RO28 | 9.8.1 | set up the audit committee as a unit | Human capital (7.0), owner of org-unit |
| RO29 | 9.3.3 | put an asset nobody can find on record as a finding | Risk and compliance (11.0), owner of audit-finding |

Answered for C2.1 Strategy: RO2 (1.1.5, carry out deal) is answered by 9.7.4: a restructuring decision triggers 9.7.4, and 9.7.4.5 records the instruments and 9.7.4.7 the cap table change, with RO17 to External relationships. RQ14 (exit) is no longer Finance's: 1.2.3.3 writes exit (C2.1 P3), and 9.7.4 reads it.

## 7. Needs (B5)

| Id | Record type | Raised by | Owner guess | Proposal | Status |
|---|---|---|---|---|---|
| N1 | time-entry | 9.5.1 output; read by 9.5.2; no record type today | 9.5 (writers 9.5.1.2, 9.5.1.4) | new transactional record type, one file per entry under payroll/time-entries; the element 9.5.1 is APQC, so no membership test on an element | accepted 2026-12-15 08:40Z (Torian: "add those new types and anything else missing"); design only, code not built (drafted, person confirms) |

## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)

| Record type | Readers | Why |
|---|---|---|
| money-account, spend-register, budget, money-summary as catch-all reads | 45 of 47 processes | each process now reads the specific records it needs (invoice, payment, journal-entry and so on); money-summary is read only where cash or runway is the question |
| deal | 9.1.2, 9.1.3, 9.1.5, 9.2.1 to 9.2.5, 9.7.2, 9.7.5, 9.9.2, 9.10.2, 9.10.3, 9.11.1, 9.11.7, 9.11.10 | retired (keep opportunity); 0 producers. opportunity replaces it in 9.1.2, 9.1.5 and 9.2.1 |
| market-anatomy | 9.1.5, 9.7.5, 9.9.1, 9.10.1, 9.10.3, 9.11.2, 9.11.3, 9.11.8 | 0 producers; deleted in C2.1. 9.9.1 reads industry-anatomy instead |
| venture-goal | 9.1.1, 9.8.1 | goals (1.2) and values (1.2) carry what Finance needs |
| validation-team | 9.1.2, 9.2.4, 9.5.1 to 9.5.3, 9.6.2, 9.6.3, 9.7.1, 9.8.1, 9.11.1 | 0 producers, no owner; people (7.0) replaces it |
| founder | 9.5.1, 9.5.2, 9.6.2, 9.8.1 | founder folds into people |
| investor | 9.3.4, 9.7.4, 9.8.3, 9.11.1 | investor folds into relationship (0) |
| stakeholder-update | 9.3.4, 9.8.3, 9.10.4 | Finance compiles what goes out; delivery is a request to 12.0, so it does not read the update |
| detector, provenance | 9.8.2 | platform internals, 0 producers; a control test's evidence is its own record plus the timeline |
| pillar | 9.8.1 | deleted 15:12Z (unchanged) |
| validation-pricing | 9.1.3, 9.2.1, 9.2.2, 9.2.5 | billing and cost read the price on product and service-offer; kept at 9.1.2 and 9.1.5 |
| industry-anatomy | 9.7.5, 9.11.2, 9.11.8 | not named by those definitions; kept at 9.9.1 |
| ownership | 9.1.1 kept; 9.7.3, 9.8.1, 9.8.3, 9.9.2, 9.10.4 deleted | the cap table is needed for funding, equity statements, tax structure and the raise, not for in-house banking or controls |
| fund-thesis, fund-terms (as reads with no producer) | 9.7.4 | now written by 9.7.4.1 and 9.7.4.5 |
| exit | (Finance no longer writes it) | moved to Strategy 1.2.3.3 (C2.1 P3, decided 06:24Z); 9.7.4 reads it as a boundary input |

## 9. Today's workflows that are not APQC elements

Neither workflow runs today: both were deleted on 2026-12-15 (commit 97832cd667). The table says where the work of each belongs.

| Workflow | Maps to | Status |
|---|---|---|
| intake (finance) | level 1 trigger that opens first runs of 9.7.2 (money accounts), 9.1.4 (spend register), 9.7.4.7 (cap table) and 9.1.2 (budget); those elements declare the writes, so intake writes nothing itself and money-summary is computed | mapped (drafted, person confirms) |
| monthly-spend-review | a scheduled run of 9.1.4 and 9.1.5.7, with 9.1.2.5 computing variance and 9.7.2.1 refreshing balances by sync; it no longer writes money-summary | mapped (drafted, person confirms) |

## 10. The six To re-derive items

| Item | Resolution |
|---|---|
| 1. ICOM not authored | Each of the 47 processes now has a trigger, an end state, typed outputs with a primary output, inputs with a source, controls, mechanisms, measures and done conditions ([the processes page](processes.md#3-level-3-the-processes)). Levels 1 and 2 are computed from them (the processes page and section 5). |
| 2. Boundary rows were handoffs | Each is now a B8 request: RQ1 to RQ7 inbound (records Finance reads that have no producer) and RO1 to RO29 outbound (work another function's owner must do), each naming the record type and its owner (section 6). |
| 3. Cap table route and owner | Writer: 9.7.4.7 only; intake becomes a trigger that runs it (the gap closes). The lowest common ancestor of one writer is that writer, lifted to 9.7: owner 9.7. The cap table becomes the ownership section of treasury.json; route governance/ownership is retired in the design (route change not built). Human capital never writes equity grants; it asks by request (decision FND-2). |
| 4. Control configuration owned by the function it governs | T8 confirms it only when 9.8 does not write that configuration: if 9.8 and the governed function both wrote it, the LCA would be the venture. So 9.8 writes the control register (control, control-test) and asks (B8) for delegation and decision rights; each function's decision matrix stays with that function. Finance writes the control register (decision FND-1). |
| 5. SAFE runtime view, step 2 | The person step in 9.7.4.5 declares its write of financial-instrument (kind safe-post-money, safe-pre-money or convertible-note; the kind enum lacks these, not built), and the cap table's instruments cite it by id instead of copying it. The SAFE holder's relationship is investor, never lender. The instrument lifecycle (recorded, converted, repaid, cancelled) still owes a model (not built). |
| 6. The 14 once-orphan types | All 14 have writers (section 4) and none is deleted; the sentence's "or are deleted" is removed. time-entry is a new need (N1). |

## 13. Generated contract table

| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |
|---|---|---|---|---|---|
| 9.1.1 | intake, or a goal or the long-term strategy changes | forecast | forecast, policy, decision: funding strategy | goal, constraints, money-summary, budget, financial-instrument, ownership | venture |
| 9.1.2 | intake, a period ends, or the goals change | budget | budget, forecast, policy, budget-variance, variance-explanation | goal, strategic-initiative, product, opportunity, validation-pricing, people, journal-entry, forecast, money-summary | 9.0 |
| 9.1.3 | a period closes | profitability | profitability, cost-variance, journal-entry, profitability report, variance-explanation | journal-entry, ledger-account, product, service-offer, purchase-order, budget, customer-account, org-unit, metric-reading, invoice, bill-of-materials, production-order, policy, financial-statement | computed |
| 9.1.4 | intake, the monthly spend review, or a new recurring charge appears on a money account | spend-register | spend-register, ledger-account, cost-driver-measures | connection, fixed-asset, lease, invoice, payment, journal-entry, budget, spend-register, metric-reading | 9.1 |
| 9.1.5 | a period closes, or a new product is proposed | financial-performance | financial-performance, spend-register, request | profitability, cost-driver-measures, opportunity, product, validation-pricing, goal, service-engagement, spend-register, budget, customer-account, journal-entry, invoice, ledger-account, timesheet, forecast, project, bill-of-materials, shift-schedule, price-list | computed |
| 9.2.1 | a new customer asks for terms, or a scheduled review falls due | decision-record | decision-record, policy, credit-score, credit and collection report, request, credit-review | opportunity, party, customer, invoice, payment, interaction, journal-entry, legal-matter, receivables | B6 or B8 node |
| 9.2.2 | a sale is won, a service milestone is accepted, or a billing period ends | invoice | invoice, journal-entry, request | customer, party, product, price-list, service-offer, service-engagement, support-case, ledger-account, tax-registration, exchange-rate | 9.0 |
| 9.2.3 | the bank sync reports money in | payment | payment, policy, receivables, journal-entry, payment-application | invoice, journal-entry, money-account, connection, customer | 9.0 |
| 9.2.4 | an invoice passes its due date | decision-record | decision-record, policy, journal-entry, request, invoice, financial-instrument, meeting | receivables, invoice, payment, customer, interaction, contract | B6 or B8 node |
| 9.2.5 | a customer short-pays or disputes an invoice | invoice | invoice, decision-record, policy, journal-entry, request, meeting | invoice, payment, support-case, service-offer, product, customer | 9.0 |
| 9.3.1 | intake, or the business changes its basis, its systems or its people | policy | policy, request | constraints, obligation, connection, ledger-account, contract | 0 |
| 9.3.2 | a source record is fixed (invoice sent, payment settled, pay run paid), or a period closes | journal-entry | journal-entry, ledger-account, trial-balance, account-reconciliation | invoice, payment, expense-claim, pay-run, money-account, exchange-rate, ledger-account, fixed-asset, connection | 9.0 |
| 9.3.3 | an asset is added, changed or disposed of in Assets' register, or a period closes | journal-entry | journal-entry, policy, depreciation, fixed-asset tax schedule, request | fixed-asset, lease, purchase-order, invoice, ledger-account | 9.0 |
| 9.3.4 | a period closes | financial-statement | financial-statement, management report, board financial pack, shareholder report, regulatory report, request, variance-explanation, group-company | journal-entry, ledger-account, trial-balance, exchange-rate, ownership, board, goal, obligation, budget, forecast, policy, board-meeting, risk, tax-registration | 9.0 |
| 9.4.1 | a project or asset purchase is proposed | decision-record | decision-record, budget, policy, capital-justification, request | project, fixed-asset, lease, goal, strategic-initiative, budget, forecast, risk | B6 or B8 node |
| 9.4.2 | a capital project is approved | journal-entry | journal-entry, ledger-account, capital-project-spend, capital-project-return, decision-record, request: register asset, variance-explanation | project, purchase-order, fixed-asset, invoice, payment, budget, decision-record, forecast, metric-reading | 9.0 |
| 9.5.1 | a pay period ends, or a person logs time | time-entry | time-entry, policy, leave-and-utilization | people, service-engagement, project | 9.5 |
| 9.5.2 | a pay period ends | pay-run | pay-run, payment, journal-entry, pay-deduction, withholding-statement | time-entry, people, tax-registration, money-account, connection | 9.5 |
| 9.5.3 | a pay run is paid, or a filing date on an obligation nears | payment | payment, decision: payroll tax plan, payroll tax forms, request: file | pay-run, tax-registration, obligation, people | 9.0 |
| 9.6.1 | a bill arrives, or a bill falls due | payment | payment, invoice, journal-entry, payables, request | supplier, purchase-order, invoice, money-account, spend-register, tax-registration, connection, payment, shipment, interaction | 9.0 |
| 9.6.2 | a person submits a claim | expense-claim | expense-claim, payment, policy | people, ledger-account, money-account, tax-registration | 9.6 |
| 9.6.3 | a person asks for a card, or a card statement closes | financial-instrument | financial-instrument, money-account, expense-claim, policy, decision-record, account-reconciliation | people, connection, spend-register, money-account, financial-instrument, policy | 9.0 |
| 9.7.1 | intake, or a new money account or instrument is added | policy | policy, control, control-test, request | money-account, financial-instrument, risk, obligation, people | 0 |
| 9.7.2 | the bank sync runs, intake, or a cash line crosses a threshold | money-account | money-account, financial-instrument, payment, forecast, journal-entry, money-summary, decision-record, invoice, request, account-reconciliation, payee-account-check | connection, invoice, payment, payables, receivables, budget, relationship, forecast, financial-instrument, obligation, policy, quote | 9.0 |
| 9.7.3 | a second legal entity is added, or a period closes | money-account | money-account, payment, journal-entry, in-house account statement, payment-application | money-account, ledger-account, payment, journal-entry, contract | 9.0 |
| 9.7.4 | intake, a raise opens, an instrument is signed, or a restructuring decision is made in Strategy (RO2 from C2.1) | financial-instrument | financial-instrument, ownership, raise, fund-thesis, fund-terms, policy, journal-entry, issuer-exposure, debt and investment report, decision-record, request, credit-review, market-rate | money-summary, forecast, financial-instrument, ownership, raise, relationship, goal, exit, people, risk, obligation, party, partner, investor, journal-entry, policy-exception | 9.0 |
| 9.7.5 | exposure crosses the policy's line, or a hedge matures | financial-instrument | financial-instrument, policy, exposure, journal-entry, hedge report, hedge-designation | financial-instrument, exchange-rate, currency-exposure, forecast, risk, journal-entry, ledger-account, invoice, payment, contract, decision-record | 9.0 |
| 9.7.6 | an anomaly on a money account, a dispute from a customer or supplier, or a person reports one | fraud-case | fraud-case, decision: report fraud, request: legal matter | money-account, payment, invoice, risk, supplier, people, customer-account | 9.7 |
| 9.8.1 | intake, or the venture phase or decision rights change | control | control, policy, request | board, process, risk, values, people, obligation, org-unit, control, metric, policy, request | 0 |
| 9.8.2 | a control's test falls due, or an exception is found | control-test | control-test, control, control-effectiveness | control, policy, journal-entry, payment, risk | 0 |
| 9.8.3 | a period closes, or an auditor or regulator asks | controls report | controls report, request | control, control-test, board, audit, audit-finding, corrective-action, obligation, service, request | compiled |
| 9.9.1 | intake, a new jurisdiction (sales, staff or entity), or the year starts | tax-registration | tax-registration, decision-record, request: obligation, request | ownership, industry-anatomy, product, people, obligation, forecast, customer-account, tax-registration, decision-record, request | 9.9 |
| 9.9.2 | a filing date on an obligation nears, or a period closes | tax return | tax return, journal-entry, tax-compliance, decision-record, request | tax-registration, journal-entry, invoice, pay-run, fixed-asset tax schedule, obligation, payment, exchange-rate, filing, authority-notice, decision-record, request | compiled |
| 9.10.1 | a conversion or a period close needs a rate, or the rate feed syncs | exchange-rate | exchange-rate | connection | 9.10 |
| 9.10.2 | an invoice, bill or payment is in another currency | journal-entry | journal-entry, payment | exchange-rate, invoice, payment, money-account | 9.0 |
| 9.10.3 | a rate moves past a line, or a period closes | currency-exposure | currency-exposure, decision-record | exchange-rate, invoice, payment, ledger-account, journal-entry, forecast, financial-instrument, policy | computed |
| 9.10.4 | a period closes | financial-statement | financial-statement, journal-entry | exchange-rate, journal-entry, financial-statement, money-account | 9.0 |
| 9.11.1 | a new customer, supplier or investor, a shipment, or a list update | trade-screening | trade-screening, decision: screening match | supplier, relationship, customer-account | 9.11 |
| 9.11.2 | a new product or destination, or a shipment | trade-screening | trade-screening, decision: licence | product, supplier, obligation, customer-account | 9.11 |
| 9.11.3 | a product is first shipped across a border | decision-record | decision-record, request | inventory-item, product, bill-of-materials, authority-notice, shipment, decision-record | B6 or B8 node |
| 9.11.4 | a trade amount is in another currency | journal-entry | journal-entry | exchange-rate, money-account, payment, invoice | 9.0 |
| 9.11.5 | goods are booked to cross a border | customs-declaration | customs-declaration | product, purchase-order, supplier | 9.11 |
| 9.11.6 | a declaration is ready | customs-declaration | customs-declaration, payment | customs-declaration, trade-screening, purchase-order, supplier, customer-account | 9.11 |
| 9.11.7 | a shipment is booked | trade documents | trade documents, customs-declaration | customs-declaration, invoice, purchase-order, product | compiled |
| 9.11.8 | goods qualify under a trade agreement | customs-declaration | customs-declaration, origin-certificate | product, supplier, obligation | 9.11 |
| 9.11.9 | goods are re-exported, returned or found overpaid | payment | payment, customs-declaration | customs-declaration, product, purchase-order | 9.0 |
| 9.11.10 | a trade contract calls for a letter of credit | financial-instrument | financial-instrument | purchase-order, supplier, invoice, money-account, relationship, customer-account | 9.0 |

## Findings for other views (not changed here)

- C3 section 3 (role table) says an investor's instrument is "entered in governance/ownership.json". Under this draft it is a financial-instrument record (9.7.4.5) that the cap table cites by id, in treasury.json. The SAFE holder's relationship role is investor; lender is only for a signed facility (a loan instrument).
- The financial-instrument schema's kind enum has no SAFE or convertible note, while ownership.instruments holds them inline (safe-post-money, safe-pre-money, convertible-note). The schema change (add the kinds, turn ownership.instruments into references) is not built.
- raise's schema carries targets with pipeline status and meetings. With investor folded into relationship (12.0) and meetings in C4, those fields duplicate state another owner keeps; the raise should cite relationships and meetings (not built).
- T8 puts 12 of the 33 Stored Finance types at the function (9.0): journal-entry, invoice, payment, ledger-account, financial-statement, financial-instrument, money-account, budget, credit-review, payment-application, account-reconciliation, variance-explanation. The forecast belongs to the business, because Supply Chain and Customer Service write one too (EE-658). Most Finance records therefore sit under the function; 9.2, 9.4 and 9.8 own no record of their own.
- Many functions establish policies (APQC "establish ... policies"). If they all write the policy record, the placement rule puts policy at the venture (decision FND-1). C2.11 should settle this when Risk and compliance is re-derived.
- documents.json lists five Finance key documents (budget, financial-projections, cap-table, bank-accounts, spend-vs-budget); the cap-table document should bind ownership and financial-instrument, and bank-accounts should bind money-account only, never the transaction stream (check-private, EE-070).
- fund-thesis and fund-terms apply only to a fund-kind business (EE-082). They are bound here (9.7.4.1, 9.7.4.5) so they keep a writer; whether a fund business needs its own template is outside this view.


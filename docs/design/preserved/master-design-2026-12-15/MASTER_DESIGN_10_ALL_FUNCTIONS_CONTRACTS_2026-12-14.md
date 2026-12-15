# Master design 10: element contracts across all 13 functions

> MOVED 2026-12-15: this section's pieces now live in [C1](views/C1-the-venture-and-the-13-functions.md), [assessments](outside-the-design/assessments.md), [decisions-pending](outside-the-design/decisions-pending.md). This file is kept as a record; the views are current. See [INDEX](INDEX.md).

Date: 2026-12-14. Status: design only, no build. Sections 7 to 9 did Strategy, Finance, Products and Marketing and sales one by one. The same generator (`contracts/contracts.ts`, `contracts/owned.ts`) has now run over all 13 at naive main `c45ceaf`; each function's generated contracts are linked below.

## 1. The whole venture

| Function | Processes | No own output | Inputs | No producer | Unowned | Owned types (all) | Never produced | Prose writes |
|---|---|---|---|---|---|---|---|---|
| [strategy](contracts/strategy-contracts.md) | 24 | 13 | 219 | 90 | 28 | 37 | 24 | 29 |
| [finance](contracts/finance-contracts.md) | 47 | 21 | 396 | 53 | 25 | 22 | 17 | 26 |
| [products](contracts/products-contracts.md) | 12 | 3 | 142 | 37 | 8 | 6 | 4 | 19 |
| [marketing-and-sales](contracts/marketing-and-sales-contracts.md) | 31 | 14 | 308 | 92 | 31 | 21 | 17 | 25 |
| [supply-chain](contracts/supply-chain-contracts.md) | 22 | 7 | 119 | 11 | 2 | 11 | 9 | 5 |
| [service-delivery](contracts/service-delivery-contracts.md) | 12 | 2 | 76 | 15 | 9 | 6 | 3 | 5 |
| [customer-service](contracts/customer-service-contracts.md) | 26 | 8 | 164 | 16 | 5 | 6 | 4 | 6 |
| [human-capital](contracts/human-capital-contracts.md) | 38 | 31 | 279 | 87 | 49 | 9 | 7 | 25 |
| [it](contracts/it-contracts.md) | 44 | 10 | 249 | 92 | 49 | 11 | 10 | 38 |
| [assets](contracts/assets-contracts.md) | 22 | 8 | 114 | 5 | 1 | 9 | 7 | 7 |
| [risk-and-compliance](contracts/risk-and-compliance-contracts.md) | 16 | 1 | 107 | 27 | 26 | 14 | 12 | 11 |
| [external-relationships](contracts/external-relationships-contracts.md) | 23 | 19 | 158 | 60 | 40 | 10 | 7 | 9 |
| [capabilities](contracts/capabilities-contracts.md) | 46 | 13 | 200 | 88 | 62 | 9 | 7 | 21 |
| **All 13** | **363** | **150** | **2,531** | **673** | **335** | **171** | **128** | **226** |

Every one of the 1,352 activities is performed by a step. The theorem fails everywhere else: 150 of 363 processes produce no record of their own, 673 of 2,531 inputs read a record nothing produces, 128 of the 171 record types the functions own are never produced by any step, and 226 steps write only in prose. Strategy's "owned types" here counts all 37 of its record types (validation records included), where section 7 counted its 13 element homes.

## 2. The rules decided so far (sections 6 to 9), as one list

1. **R1 One owner** per record type: one function or the venture (T5, decided).
2. **R2 Person steps declare their writes** like any step (decided).
3. **R3 The first producer is unblocked:** every record type has at least one declared writer whose prerequisites the venture can meet from nothing, so declaring writes never locks a route behind itself (TLC checked, `models/prereq-lock/`).
4. **R4 Boundary processes:** a process whose work produces another function's record writes only a handoff or a decision; the receiving function owns and writes the record (decided).
5. **R5 Bind every owned type:** every record type a function owns gets a producing process; catch-all outputs are replaced by the precise record type that exists for them; none is deleted, and a business switches off processes it does not run (decided for Finance and Marketing).
6. **R6 Summaries are derived**, computed on read, never written (decided for money-summary).
7. **R7 One record per concept:** where two record types name one thing, keep the one APQC names and steps write, retire the other with a migration (decided: opportunity stays, deal goes).
8. **R8 Mirrors of rails are synced, not original:** a record whose custody is a rail's (payments, payroll, tax, ledger) has system of record external or synced (section 3, section 8).
9. **R9 New activities pass the membership test** (record type plus writes edge) before they are added (section 1; values under 1.2.1 is the first).

## 3. Applying the rules to the other nine functions

With R1 to R9, the target contract of each process in the remaining nine is mechanical except where a rule does not settle it. The generator can propose each process's target outputs (R5: the owned type whose name or element matches the process; R4: boundary when the process's verb produces another function's type), and a person reviews only the cases no rule settles. Those cases are what sections 7 to 9 brought as questions: a record type in the wrong function, two types for one concept, an APQC activity missing.

Known cases already visible in the counts:
- Human capital: 31 of 38 processes produce nothing of their own, and section 2 already folds recruiting into the relationship kind (role employee, cofounder).
- External relationships: 19 of 23 record-less; section 2's relationship kind and stakeholder profiles are its outputs.
- IT and Capabilities: 49 and 62 inputs read record types with no owner (section 6 found 60 such types).
- Risk and compliance: 12 of 14 owned types never produced.

## 4. Question for Torian

1. Apply R1 to R9 to the remaining nine functions directly, and bring you only the cases the rules do not settle?

Decided 2026-12-14 (Torian): yes, apply the rules and bring only the unsettled cases. The result is section 11.

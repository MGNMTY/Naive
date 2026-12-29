# finance

Up: [functions](../README.md)

## What this is

In the box this module is one function node of the 13, the root of the APQC elements beneath it (process group, process and activity) and the home of the programs that perform them and the records they write.

The finance and accounting function (APQC 9.0, Manage Financial Resources). Its governance side is spending authority, controls and audit; its operations side is books, invoices, budgets and tax. This module holds the templates and frameworks Naive ships for it (EE-118 step 7). A function exists even when it ships nothing yet (EE-115), so the folder is here either way.

## Where things are

This function's work is its level 3 programs, one per APQC level 3 process of its category, each in the folder of its element and all listed in [`programs.ts`](./programs.ts) (B15, EE-340, EE-524).
Each program's activities come from the level 4 elements, each an entry guard and an exit check over the records, and its tasks name who performs them.
`node packages/naive/importers/generate-programs.ts` wrote the modules, which are now source; their guards, checks and tasks are holes until a pull request writes them.
How a program is written, run and read is in [the program README](../../engine/program/README.md).

The function's hand-written code steps, each a body that settles a step by rule or a test that says whether a step is needed, are each in the folder of the element they serve, listed in [`code-steps.ts`](./code-steps.ts), and [`code-steps-test.ts`](./code-steps-test.ts) tests them.
A program imports the ones its elements run ([the shape of a rule](../../engine/program/code.ts)).

| Path | Holds |
|---|---|
| [function.json](./function.json) | The manifest: purpose, intake, measures, capability clusters |
| [record-types.json](./record-types.json) | The record types this function defines as data (F-record-types): `ledger-account` (`finance/accounts/[id]`), `journal-entry` (`finance/journal/[id]`), `financial-statement` (`finance/statements/[id]`), `invoice` (`finance/invoices/[id]`), `payment` (`finance/payments/[id]`), `expense-claim` (`finance/expenses/[id]`), `exchange-rate` (`finance/exchange-rates/[id]`), `forecast` (`finance/forecasts/[id]`), `financial-instrument` (`finance/instruments/[id]`), `tax-registration` (`finance/tax-registrations/[id]`), `fraud-case` (`finance/fraud-cases/[id]`), `pay-run` (`finance/pay-runs/[id]`), `trade-screening` (`finance/trade-screenings/[id]`), `customs-declaration` (`finance/customs-declarations/[id]`), `credit-review` (`finance/credit-reviews/[id]`), `payment-application` (`finance/payment-applications/[id]`), `account-reconciliation` (`finance/reconciliations/[id]`), `payee-account-check` (`finance/payee-account-checks/[id]`), `variance-explanation` (`finance/variance-explanations/[id]`), `pay-deduction` (`finance/pay-deductions/[id]`), `withholding-statement` (`finance/withholding-statements/[id]`), `group-company` (`finance/group-companies/[id]`), `hedge-designation` (`finance/hedge-designations/[id]`), `market-rate` (`finance/market-rates/[id]`), `origin-certificate` (`finance/origin-certificates/[id]`). Only the payroll system's report writes a `pay-deduction` or a `withholding-statement`, and a `market-rate` comes from its published source. `node packages/naive/importers/record-catalog.ts` generates each one's schema, transitions block, data-model entry, route and need-now priors; edit this file, never the generated ones. |
| [decisions.json](./decisions.json) | The decision matrix |
| [document-contents.json](./document-contents.json) | What each activity's document must hold, one row per activity and per process with no activity under it, each row with the published source it was read from, and for each content the record field that holds it, or what would close the gap. [`check-document-contents.ts`](../../checks/check-document-contents.ts) holds it to the schemas, and [`held-fields-test.ts`](../../checks/held-fields-test.ts) writes each field and reads it back |
| [new-types.ts](./new-types.ts) | Why each of the 11 record types Finance's documents needed is a fact, and what replaces the other drafts. A person agreed them on 2026-12-26, and they are in [record-types.json](./record-types.json) now. [new-record-types.json](./new-record-types.json) is the specification they were built from, and [new-types-test.ts](./new-types-test.ts) shows which wrong builds are caught. [new-types-acceptance-test.ts](./new-types-acceptance-test.ts) has one test for each type and each added field, held to the whole schema. Its 14 tests on `fixed-asset` and 4 on `interaction` fail until Assets and Marketing and Sales, which own those types, add the fields |
| [documents-test.ts](./documents-test.ts) | Writes a budget and a spend record on a real Postgres and reads the owners, accounts, projects, quantities and campaigns back out of the two documents that show them |

## Its APQC elements as code

Each element of levels 1 to 5 has its own folder here, with its description in `element.ts` (EE-337) and its program, effects and tests beside it; [`elements.ts`](./elements.ts) lists them all. In a description, APQC's words verbatim, every slot not derived yet a hole. See [`../metamodel/README.md`](../metamodel/README.md).

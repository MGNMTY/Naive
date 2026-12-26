# Finance: the processes of 9.10 Manage international funds/consolidation

Up: [the element tree, definitions and processes](processes.md)

Gap table: covered by [the view's table](README.md#gap-table)

How outputs, input sources and done conditions are written is in [section 3 of that page](processes.md#3-level-3-the-processes).

## Processes

### 9.10.1 Monitor international rates (APQC 10767)

Definition: Takes in the exchange rates the business uses, from a named source, and keeps each one as used. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a conversion or a period close needs a rate, or the rate feed syncs |
| End state | each rate needed is recorded once with its source |
| Primary output | exchange-rate |
| Outputs | exchange-rate (Stored) |
| Inputs | connection (boundary) |
| Controls | none |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync) |
| Measures | rates used without a source (should be 0) |
| Done conditions | each rate names its source and date [code: schema decode] |

APQC note (verbatim): "Forecasting and monitoring changes in foreign currency value or interest rates around the world that play an important role in the organization."

### 9.10.2 Manage transactions (APQC 10768)

Definition: Records each transaction in another currency at the rate it used, and pays across borders as a person approves. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | an invoice, bill or payment is in another currency |
| End state | each one converted and posted at a recorded rate |
| Primary output | journal-entry |
| Outputs | journal-entry (Stored); payment (Stored) |
| Inputs | exchange-rate (own); invoice (function); payment (function); money-account (function) |
| Controls | spend-money decision class |
| Mechanisms | code (store, compute, compile, sync); outside rail (bank, card, billing, accounting or payroll sync); founder (decide, approve, sign) |
| Measures | conversions without a recorded rate (should be 0) |
| Done conditions | each conversion entry names its rate [code: reference check] |

APQC note (verbatim): "Managing any transfer of funds in the course of conducting cross-border trades or investments, including conversion across currencies. Find the most suitable alternative for making payments, while saving taxes and avoiding any unwarranted regulation, with the objective of protecting capital."

### 9.10.3 Monitor currency exposure/hedge currency (APQC 10769)

Definition: Computes how much the business stands to gain or lose from currency moves, and decides whether to hedge. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a rate moves past a line, or a period closes |
| End state | exposure computed and a hedge decided or declined |
| Primary output | currency-exposure |
| Outputs | currency-exposure (Computed); decision-record (Stored, how much of an open currency to cover) |
| Inputs | exchange-rate (own); invoice (function); payment (function); ledger-account (function); journal-entry (function); forecast (function); financial-instrument (function); policy (boundary) |
| Controls | hedging policy |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | exposure outside the policy |
| Done conditions | exposure is computed from rates, never stored [code: derived type check]; each hedge is a person's decision [code: B6 decision check] |

APQC note (verbatim): "Assessing exposure to potential financial losses as a result of changes in the value of currencies. Forecast the impact of movements in foreign currency values. Enter into financial transactions designed to offset or limit potential exposure to loss."

### 9.10.4 Report results (APQC 10770)

Definition: Reports the gains and losses from currency moves and translates statements into the reporting currency. (drafted, person confirms)

| Contract (drafted, person confirms) | Value |
|---|---|
| Trigger | a period closes |
| End state | exchange gain and loss posted and translated statements issued |
| Primary output | financial-statement |
| Outputs | financial-statement (Stored); journal-entry (Stored) |
| Inputs | exchange-rate (own); journal-entry (function); financial-statement (function); money-account (function) |
| Controls | accounting policies |
| Mechanisms | code (store, compute, compile, sync); finance agent (generate, judge); founder (decide, approve, sign) |
| Measures | days from close to translated statements |
| Done conditions | each translated statement names its rate and source statement [code: reference check]; the founder accepted it [person: signed act] |

APQC note (verbatim): "Documenting and reporting accounting entries to formally report financial gains or losses experienced as a result of foreign exchange activity."

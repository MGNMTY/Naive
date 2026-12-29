# C2.9 Finance (APQC 9.0)

Up: [the master design](../README.md)

| Field | Value |
|---|---|
| Viewpoint (ISO/IEC/IEEE 42010) | Model (Naive's process framework) |
| Layer (MOF) | M1, model |
| Platform (MDA, relative) | Independent of the Effect platform |
| Serves | FD4 (APQC levels and contracts), FD3 (Naive decides within the business's limits, and a person where the law or the business asks for one), FD7 (rails reached through connections) |
| Stage (ISO/IEC/IEEE 15288) | design definition, re-derived under the metamodel on 2026-12-15 |
| Verification method | analysis: a checker script over the function's table, run outside the repository on 2026-12-15, with a test that breaks each of its rules; model checking: TLC on the record lifecycle shapes and on InvoicePayment |
| Evidence | the two pages beside this file; [the build contracts](kinds/); [the record lifecycle models](../D2-element-and-record-type-modules-in-effect/models/record-types/) |
| Encoded as schema | no |
| Implemented | no |
| Sources | APQC PCF 8.0, 9.0 Manage Financial Resources, Definitions and Key Measures; the Finance record schemas on main |
| Fold pass | re-derived 2026-12-15; three choices settled by Torian 2026-12-21; verified by Torian 2026-12-26 from a plain summary, not read in full (EE-615, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn) |

## 1. What this view holds

Finance is function 9.0 of the 13. It plans the business's money, accounts for it, pays and collects it, keeps the books and the cap table, and reports it. Most Finance records mirror an outside rail (bank, card, billing, accounting, payroll), so their system of record is external or synced. Naive never moves money. The four catch-all records of the old contracts are not outputs, and `money-summary` is computed.

This view is the function's contract. The detail sits on two pages:

- [The element tree, definitions and processes](processes.md): 11 process groups, 47 processes and 190 activities, each with our definition and APQC's text word for word. The processes of each process group are on a page of their own, listed there.
- [Owners, boundary, requests and needs](contract.md): where each of the 33 record types is owned and kept, the 28 inputs, the 7 inbound and 23 outbound requests, the one need, the reads deleted, and one contract row per process.

No element is added to APQC's tree. The equity element that an earlier draft added under 9.7.4 is replaced by two widenings: 9.7.4.5 also processes equity issuances, grants, SAFEs and notes, and 9.7.4.7 also produces the capitalization table, which cites every instrument by id.

Not built; owner F-master: the re-derived contract of Finance. The code today runs the twelve kinds listed under Build contracts. It runs no workflow: intake and the monthly spend review were deleted on 2026-12-15 (commit 97832cd667).

It also runs the eight kinds listed under Build contracts of the record types agreed on 2026-12-26.

## Stakeholders and concerns

| Stakeholder | Concern |
|---|---|
| The founder | Knowing the cash, the runway and who owns what, and being the only one who approves a payment, signs an instrument or files a return. |
| Investors and lenders | An instrument they signed is recorded once, and the cap table they are shown cites it. |
| The Finance agent and its workers | Knowing which record each process writes, which it only mirrors from a rail, and what to ask another function for. |
| Authors of the other function views | A fixed list of what Finance owns and what it asks of them, so no two views claim one record type. |
| Builders of Naive | One contract row per process and one build contract per kind. |
| Tax and trade authorities | A filing or a declaration is a person's act, backed by records that can be traced to their source. |

## Context

The entity of interest is function 9.0 and every element below it. It sits inside the box at level 1 and speaks to the other functions only through the venture.

| Neighbour | Where it sits | What passes |
|---|---|---|
| The founder | Outside the box | Signed acts: approve a payment, issue an invoice, sign an instrument, accept a cap table change, approve a budget, file. |
| Bank, card, billing, accounting, payroll and customs rails | Outside the box | In: mirrored balances, payments, entries and pay runs, through connections. Out: nothing. Naive never moves money. |
| Strategy (1.0) | Inside the box | In: goals, constraints, initiatives, pricing validation, the exit record. |
| Human capital (7.0) | Inside the box | In: people. A request in when it offers an equity grant (FND-2). |
| Risk and compliance (11.0) | Inside the box | In: obligations and risks. Out: requests to file, to open a legal matter, to record an obligation. |
| External relationships (12.0) | Inside the box | In: relationships. Out: requests to commit an investor or lender, to deliver shareholder reports, and for the service levels of outside finance providers, whose contracts it keeps. |
| The venture (0) | Inside the box | Requests for the board, decision rights, approval limits, the publication policy and the founder agreement. |
| Products, Marketing and sales, Supply chain, Service delivery, Customer service, IT, Assets, Capabilities | Inside the box | The inputs and requests listed on the contract page. |

```mermaid
flowchart LR
  F[Founder] -- signed acts --> FI[9.0 Finance]
  R[Outside rails] -- mirrored records --> FI
  S[1.0 Strategy] -- goals, initiatives, exit --> FI
  HC[7.0 Human capital] -- people, request: equity grant --> FI
  FI -- requests: file, legal matter --> RC[11.0 Risk and compliance]
  FI -- requests: commit relationship, deliver report --> ER[12.0 External relationships]
  FI -- requests: board, limits, policies --> V[0 Venture]
  FI -- budget, forecast, money summary --> ALL[Every function that plans or spends]
```

## Black box

What the function provides and requires, one row per aspect. Required graph members are declared in [interface.json](interface.json).

| Aspect | Provided | Required |
|---|---|---|
| Purpose | The business knows its money, stays able to pay, and its ownership record is true. | Goals and weights from Strategy, read as records. |
| Function | 47 processes, each with a trigger, a primary output, inputs and requests (the contract page, "Generated contract table"). | Boundary requests: `B8:request`. |
| Authority | A person approves each payment and records it as paid until the business has connected its bank ([EE-613](../../decisions/EE-613.json)). A person also commits the budget, issues each invoice, signs each instrument, accepts each cap table change and files each return. Once the business sets limits, an act within one is Naive's own, unless the law or the business leaves it to a person ([EE-542](../../decisions/EE-542.json)). | Decisions and their states: `B6:decision`. Approval limits from the venture. |
| Behavior | Lifecycles of the twelve kinds under Build contracts, in six shapes. Lifecycles of the eight kinds agreed on 2026-12-26, in the shapes document, register and mirror. | Runs pinned to a program version: `B15:workflow-run`. |
| Structure | 33 record types, 13 owned at 9.0 and the rest at a process group (the contract page, "Owners placed by T5 and T8"). | One owner per record type: the ownership view. |
| Derivation | Computed: the money summary, budget variance, profitability, exposures. Compiled: five key documents (budget, financial projections, cap table, bank accounts, spend against budget). | None. |
| Effects | A sync from each rail, inward only. No payment, transfer or filing leaves through Naive. | Connections: `C5:connection`. |
| Observation | Every write, sync and decision lands on the timeline through the door. | None. |

## White box

How the function meets each aspect, with its binding.

| Aspect | How |
|---|---|
| Purpose | Process 9.1.1 states what the money must do against the goals, and a person decides the funding strategy. Binding: `none: not built`. |
| Function | Each process is an element whose contract row names its trigger, outputs and inputs. Binding: [the element contract](../../../packages/naive/src/functions/metamodel/element.ts). |
| Authority | Each approval, signature and filing is a person's event on the kind's machine; an agent's draft is held. Binding: [the payment contract](kinds/payment.json). |
| Behavior | Each kind's machine is its schema's transitions table, in one of seven shapes. Binding: [the invoice contract](kinds/invoice.json). |
| Structure | The owner of a record type is the lowest common ancestor of its writers, never below level 2. Binding: [data-model.json](../../../packages/naive/src/records/data-model.json). |
| Derivation | Computed outputs are computed on read; compiled documents store no fact of their own. Binding: `none: not built`. |
| Effects | Each rail is read through the one connection port. Binding: `none: not built`. |
| Observation | Writes go through the door and append to the timeline. Binding: [the journal-entry contract](kinds/journal-entry.json). |

### Build contracts

Each Finance node kind has a build contract in [kinds/](kinds/), one file per kind, read by the D11 contract gates ([D11](../D11-build-readiness/README.md), "Build contracts"). All twelve kinds come from their record schemas, so each contract names its schema in place of a machine table.

| Kind | Lifecycle shape | Writer | Owner | Mirrors a rail |
|---|---|---|---|---|
| [invoice](kinds/invoice.json) | commitment | 9.2.2 | 9.0 | billing |
| [payment](kinds/payment.json) | request | 9.2.3 incoming, 9.6.1 outgoing | 9.0 | bank |
| [journal-entry](kinds/journal-entry.json) | commitment | 9.3.2 | 9.0 | accounting |
| [ledger-account](kinds/ledger-account.json) | register | 9.3.2 | 9.0 | accounting |
| [financial-statement](kinds/financial-statement.json) | document | 9.3.4 | 9.0 | no |
| [forecast](kinds/forecast.json) | document | 9.1.2 | 9.0 | no |
| [pay-run](kinds/pay-run.json) | run | 9.5.2 | 9.5 | payroll |
| [expense-claim](kinds/expense-claim.json) | request | 9.6.2 | 9.6 | expense |
| [financial-instrument](kinds/financial-instrument.json) | register | 9.7.4 | 9.0 | no |
| [fraud-case](kinds/fraud-case.json) | case | 9.7.6 | 9.7 | no |
| [tax-registration](kinds/tax-registration.json) | register | 9.9.1 | 9.9 | no |
| [customs-declaration](kinds/customs-declaration.json) | commitment | 9.11.6 | 9.11 | no |

Every contract declares a person as the sender of each act and code as the sender of each draft and each event the evidence or the runner reports. The code holds this too: none of these kinds has an event open to `anyone` in the resolved tables of [`blocks.ts`](../../../packages/naive/src/engine/kinds/blocks.ts), so an agent's own attempt is held.

What the contracts declare and the code does not do yet:

- The sync from each rail is declared as an operation that calls outside, through the one connection port. The sync is not built (owner F-master).
- On Postgres, the guard that a bill is never overpaid and the check that an entry balances are not built (owner F-master). A business kept in a folder has both.
- The bank's own report as the record that a payment was made is not built (owner F-master). Once a bank is connected, its report marks the payment: money coming in is matched to its invoice, and a person is shown only what does not match ([EE-613](../../decisions/EE-613.json)). In the code, only a person records a payment as paid, and a person approves money coming in as well as money going out.
- The tests each contract names as fixtures are not built (owner F-master). The payment and the journal entry are the exceptions: their fixtures are built.

The Owner column follows the re-derivation: a record type with writers in more than one process group is owned at 9.0. `payment` keeps one record type with writers in 9.2, 9.5, 9.6, 9.7, 9.10 and 9.11; it is not split by direction.

Record types the re-derivation binds and no contract holds yet: `exchange-rate`, `trade-screening`, `money-account`, `spend-register`, `budget`, `ownership`, `raise`, `fund-thesis`, `fund-terms`, `payment-application`, `payee-account-check`, `market-rate`, and the new `time-entry` (Open work).

A person commits the budget. A change to it by Finance's agent waits for a person, and the budget stays as it was until then.

### Build contracts of the record types agreed on 2026-12-26

Eight kinds that came with the document register. What is said above of every contract holds for these too.

| Kind | Lifecycle shape | Writer | Owner | Mirrors a rail |
|---|---|---|---|---|
| [account-reconciliation](kinds/account-reconciliation.json) | document | 9.3.2 | 9.0 | no |
| [credit-review](kinds/credit-review.json) | document | 9.2.1 | 9.0 | no |
| [group-company](kinds/group-company.json) | register | 9.3.4 | 9.3 | no |
| [hedge-designation](kinds/hedge-designation.json) | register | 9.7.5 | 9.7 | no |
| [origin-certificate](kinds/origin-certificate.json) | document | 9.11.8 | 9.11 | no |
| [pay-deduction](kinds/pay-deduction.json) | mirror | 9.5.2 | 9.5 | payroll |
| [variance-explanation](kinds/variance-explanation.json) | document | 9.1.2 | 9.0 | no |
| [withholding-statement](kinds/withholding-statement.json) | mirror | 9.5.2 | 9.5 | payroll |

## Runtime view

### Scenario 1: a customer pays an invoice in two parts (9.2.2, 9.2.3)

Trigger: a person issues an invoice of 2 units, and the customer pays it in two payments. Where: the hosted working copy, with the bank rail outside.

1. A program step drafts the invoice. Node invoice: none to draft.
2. A person issues it. Node invoice: draft to issued. Only a person's act moves it, which PersonOnly checks.
3. A payment is drafted and submitted against the invoice. Node payment: none to draft to submitted.
4. A person approves the payment. The approval counts what is fulfilled plus what is already approved, so the approved amount never passes what is owed. Node payment: submitted to approved.
5. The customer's money arrives in the bank, and a person records the payment as paid. Once a bank is connected, its report marks the payment instead ([EE-613](../../decisions/EE-613.json)). Node payment: approved to fulfilled. When the fulfilled amounts reach the payable amount, the evidence settles the invoice. Node invoice: issued to settled.
6. Failure: InvoicePaymentNaive.cfg breaks NeverOverpaid. Its approval counts only what is fulfilled. With one unit paid, two more payments of one unit are each approved against the one unit still owed. Both are fulfilled, so 3 units are paid on an invoice of 2. InvoicePayment.cfg holds, because the approval also counts what is approved and not yet fulfilled.
7. End: the invoice is settled and paid exactly once.

TLC 1.8.0 results for the models these kinds use:

| Config | Result |
|---|---|
| InvoicePayment.cfg | holds: NeverOverpaid, SettledMeansPaid, VoidMeansNothingPaid, NoPaymentOnDraft (476 distinct states) |
| InvoicePaymentNaive.cfg | breaks NeverOverpaid |

The lifecycle shapes (commitment, register, document, request, run, case, mirror) are checked in [models/record-types](../D2-element-and-record-type-modules-in-effect/models/record-types/). Each shape has a design config that holds, and each but mirror has an anyone config that breaks AgentNeverMoves. No event of mirror was ever open to anyone, so [Mirror-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Mirror-design.cfg) is its only config. The view of the kinds that share the shape names them.

### Scenario 2: a founder records a SAFE (9.7.4)

Trigger: the founder signs a SAFE outside the box. The legal act is outside ([A1](../A1-the-box-and-its-zones/README.md), people and the legal company). Where: the hosted working copy, with the signed document in the founder's own tools.

1. The founder starts a run of 9.7.4. Not built (owner F-master): its old workflow was deleted on 2026-12-15, and the tasks of its program are not written. Node workflow-run: none to running.
2. The person step writes `finance/instruments/<id>` as the person (not built: the step declares no write, and no route writes `financial-instrument`). Node financial-instrument: none to proposed, then proposed to active when the person activates it (the register shape, checked by PersonOnly).
3. A generate step proposes the cap table change on `governance/ownership` as a draft (built: the gate holds an agent's write of a person's record). Route held.
4. The founder accepts (built: `mentura accept`). Node ownership: draft to live.
5. The investor relationship ([C3](../C3-relationships-stakeholder-profiles-and-the-engagem/README.md)) moves from engaged to committed, a person's act (not built).
6. Failure: the founder records the SAFE but never accepts the cap table draft. The cap table stays on the old version. The 33 workflows that read it read the old one, and the draft is listed as held for a person (the command that lists held drafts is not built). Nothing propagates until a person accepts.
7. End: the instrument is active, the cap table is live and the relationship is committed. The board update section that reads ownership renders the new table.

The instrument uses the register shape: proposed, active and retired. The states a SAFE also passes through, converted and repaid, are not in that shape and are not built (owner F-master).

Under the re-derivation the same run changes in four places, none of them in code yet. Step 1 runs activity 9.7.4.5. Step 2's person step declares its write of the instrument, with a kind for a SAFE or a note. Step 3's cap table change is produced by 9.7.4.7 and cites the instrument by id. Step 5's relationship is investor, never lender.

```mermaid
sequenceDiagram
  box Outside
    participant F as Founder
  end
  box Hosted
    participant W as Run of 9.7.4
    participant D as Door
    participant E as External relationships 12.0
  end
  F->>W: start the run
  F->>D: write the instrument (a signed act)
  Note over D: financial-instrument: none to proposed to active
  W->>D: draft the cap table change
  Note over D: ownership: draft, held
  alt the founder accepts
    F->>D: accept (a signed act)
    Note over D: ownership: draft to live
    W->>D: raise request: commit the investor relationship
    D->>E: route the request to the owner of relationship
  else the founder never accepts
    Note over D: ownership stays on the old version, the draft stays held
  end
```

## Relationships

Views this one names in plain text have no kind on the graph to point at, or are named only as neighbours.

| View | Relationship |
|---|---|
| The inputs and requests view | Every handoff of Finance is a request (`B8:request`). |
| The decisions view | Funding strategy, budget approval and every signature are decisions or signed acts (`B6:decision`). |
| The outside boundary view | The system of record of each record type, and the rule that Naive never moves money. |
| The venture view | Rules R1 to R10 for every function's contract; owner of the board, decision rights, approval limits and the founder agreement. |
| The Strategy view | Owner of goals, constraints, initiatives and the exit record. |
| The Risk and compliance view | Owner of obligations, risks, filings and legal matters. Finance writes policies and controls for its own activities (FND-1). |
| The relationships view | An investor's or lender's relationship is committed there on Finance's request. |
| The channels and connections view | Each rail is read through a connection (`C5:connection`). |
| The ownership view | Where the records live for the 33 record types. |
| [The record-type modules view](../D2-element-and-record-type-modules-in-effect/README.md) | The seven lifecycle shapes the kinds use, and the InvoicePayment model. |

## Models

| Model and config | What it allows | Result (TLC) |
|---|---|---|
| [InvoicePayment](../D2-element-and-record-type-modules-in-effect/models/record-types/InvoicePayment.tla), InvoicePayment.cfg | an approval counts what is fulfilled plus what is approved | holds |
| InvoicePaymentNaive.cfg | an approval counts only what is fulfilled | breaks NeverOverpaid |
| [Commitment](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla), Commitment-design.cfg | only a person issues or settles | holds |
| [Register](../D2-element-and-record-type-modules-in-effect/models/record-types/Register.tla), Register-design.cfg | only a person activates or retires | holds |

The other four shapes (document, request, run, case) are checked the same way in the record-type modules view. An instrument's states converted and repaid, a raise's lifecycle and the cap table's draft and live states have no model of their own (Open work).

## Quality

| Quality | Target | Measured by |
|---|---|---|
| One owner per record type | every Finance record type has one owner, equal to the placement rule over its writers | the checker script of 2026-12-15, outside the repository |
| No orphan read | every input has a writer, a computing element or a request | the same script: 53 reads had no producer before, 0 after |
| Never overpaid | approved plus fulfilled payments never pass what an invoice owes | InvoicePayment.cfg |
| A person commits | no agent issues, approves, signs or files | the design configs of the seven shapes |

### Conditions

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| FN-1 | If a payment is approved against an invoice, then what is approved plus what is fulfilled does not pass what is owed. | model invariant | [InvoicePayment.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/InvoicePayment.cfg) |
| FN-2 | If an event issues an invoice, approves a payment or activates an instrument, then a person sent it. | model invariant | [Commitment-design.cfg](../D2-element-and-record-type-modules-in-effect/models/record-types/Commitment-design.cfg) |
| FN-3 | If an element outside 9.7.4 writes an equity grant, an instrument of a raise or the cap table, then the write is refused. | code predicate | `none: not built` |
| FN-4 | If the cap table names an instrument, then a `financial-instrument` record with that id exists. | code predicate | `none: not built` |
| FN-5 | If a record type's system of record is synced or external, then only the sync writes its amounts. | code predicate | `none: not built` |
| FN-6 | If a SAFE or note holder has a relationship, then its role is investor and never lender. | code predicate | `none: not built` |
| FN-7 | If a Finance record type has writers, then its owner is their lowest common ancestor, lifted to level 2. | code predicate | `none: not built` |
| FN-8 | If an instrument is recorded, then a person signed the act that recorded it. | person's act | `none: not built` |

## Standards

- APQC Process Classification Framework 8.0, function 9.0: the elements, their ids and their text, kept word for word on the processes page.
- IDEF0: each process contract is stated as inputs, controls, outputs and mechanisms.

## Decisions

| Id | Decision | Agreed |
|---|---|---|
| FND-1 | Finance's own activities write the policies, controls and control tests of Finance. The placement rule moves each of those record types to the venture once another function also writes it. | Torian, 2026-12-21 07:04Z, card cmsg_01TRojivaFzywKqAKrsycdv8SGTzLkSxtsMCe58XpWdP8c |
| FND-2 | Only Treasury (9.7.4) writes equity grants. Human capital raises a request when it offers one. | Torian, 2026-12-21 07:05Z, card cmsg_01TRojivaFzywKqAKrsycdv8LTj5pxUnWqx3MLKg4Ceghr |
| FND-3 | The system of record of each Finance record type is the one on the contract page: rails are mirrored; Naive holds the cap table, instruments, raises, the budget, forecasts, fraud cases and screenings. | Torian, 2026-12-21 07:06Z, card cmsg_01TRojivaFzywKqAKrsycdv81gmwgquLZ9jNjs2tGUh2XC |
| | The equity element added under 9.7.4 is replaced by widenings of 9.7.4.5 and 9.7.4.7. | Torian, 2026-12-21 05:43Z |
| | Need N1, the `time-entry` record type, is accepted as design. | Torian, 2026-12-15 08:40Z |
| EE-348 | Every kind has a build contract. | the kind contracts in [`kinds/`](kinds/) |
| EE-613 | A person records a payment as paid until the business has connected its bank. Then the bank's report marks it, money coming in is matched to its invoice, and a person is shown only what does not match. The same report arriving twice is recorded once, by the bank's own reference. Naive never moves money. | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |
| EE-615 | This view counts as verified from a plain summary, its listed lines are corrected, and its open points are answered as recommended (gap rows 6, 7 and 11). | Torian, 2026-12-26 18:43Z, message cmsg_01TRojivaFzywKqAKrsycdv84eayKMQ15iCthbvBgdEcyn |

No decision record is written for FND-1 to FND-3 here. Each lands with the build that enforces it.

## Gap table

The 12 questions of the [gap table](../README.md#gap-table).

| # | State | Answer |
|---|---|---|
| 1 | answered | a run is pinned to its program's version ([the programs view](../B15-programs/README.md)); a changed contract reaches new runs only |
| 2 | answered | inputs from other functions are read at the start of a step; computed outputs are computed on read ([the boundary](contract.md#5-the-level-1-boundary)) |
| 3 | answered | each process names its trigger ([the contract table](contract.md#13-generated-contract-table)) and starts at once when its required inputs are ready ([EE-542](../../decisions/EE-542.json)) |
| 4 | answered | Naive starts the maker of a missing record, and asks a person only for what no work can make ([EE-544](../../decisions/EE-544.json)); work another function owns is asked for by request ([RQ1 to RQ7](contract.md#6-requests-b8-replacing-every-handoff)) |
| 5 | answered | a founder who never accepts leaves the draft held and the old version live ([Scenario 2](#scenario-2-a-founder-records-a-safe-974), step 6) |
| 6 | open | not built (owner F-master): a rail that reports the same payment twice, and the key the sync uses to see it; decided: it is recorded once, by the bank's own reference, and the repeat is ignored (EE-613, EE-615) |
| 7 | open | not built (owner F-master): a rail that reports a wrong amount, and how a mirrored record is corrected; decided: a person adds a correction with the reason, and the old entry stays visible (EE-615) |
| 8 | answered | runs are bounded by the budget rule of [the programs view](../B15-programs/README.md) |
| 9 | answered | nothing that moves money leaves through Naive; payments, signatures and filings are a person's acts outside ([What this view holds](#1-what-this-view-holds)) |
| 10 | answered | two approvals on one invoice are counted together ([Scenario 1](#scenario-1-a-customer-pays-an-invoice-in-two-parts-922-923), step 6) |
| 11 | open | not built (owner F-master): a raise closed or abandoned part way, and an instrument converted or repaid; decided: a person closes the raise, signed agreements stand and unsigned ones are listed and dropped, and converted and repaid are steps only a person makes, with the cap table change drafted alongside (EE-615) |
| 12 | answered | a person approves, issues, signs, accepts and files; drafts are an agent's and are held ([Black box](#black-box), Authority) |

The answers every record type shares are in the [master README](../README.md). Each of the eight types agreed on 2026-12-26 that have a lifecycle answers the rows that are its own.

### Gap table for the `account-reconciliation` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 3 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same ledger account of the same company, compared with the same outside side. A comparison for another day is one more record. One done again for the same day names the one it replaces in `supersedes` |

### Gap table for the `credit-review` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 3 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same party in the same role. A look on another day is one more record, and one that takes the place of another names it in `supersedes` |

### Gap table for the `group-company` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same company, by its `party`, with days that overlap. A company that left the group and comes back is a new record with its own first day, because a retired one has no way back |

### Gap table for the `hedge-designation` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same trade that covers the same item against the same risk, while the first has not ended. A hedge that was replaced ends, and `ended.replaced_by` names the one that took its place |

### Gap table for the `origin-certificate` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same goods under the same trade agreement, for the same shipments or for days that overlap. A new version names the one it replaces in `supersedes`, and the old one stays in force until the new one is approved, by rule 2 |

### Gap table for the `pay-deduction` kind

| # | State | Answer |
|---|---|---|
| 5 | answered | rule 6 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)). `answer_due` holds the last day to hear whether the payroll system accepted it. After that day it still stands as pending |
| 7 | answered | rule 7 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)). The named source is the payroll system: only its report moves the record, `source` and `fetched_at` say where and when it was read, and `origin_grade` says when a report is a claim and not yet a fact. A wrong one is corrected there, after a request |
| 10 | answered | rule 5 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same deduction, by the payroll system's own number in `source_id`. A second report with that number updates the record and is added to its `changes` |

### Gap table for the `variance-explanation` kind

| # | State | Answer |
|---|---|---|
| 10 | answered | rule 1 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same figure and period against the same plan, since a figure can be off the budget for one reason and off the forecast for another. A new version names the one it replaces in `supersedes`, and the old one stays in force until the new one is approved, by rule 2 |

### Gap table for the `withholding-statement` kind

| # | State | Answer |
|---|---|---|
| 5 | answered | rule 6 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)). `answer_due` holds the last day to hear whether the payroll system accepted it. After that day it still stands as pending |
| 7 | answered | rule 7 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)). The named source is the payroll system: only its report moves the record, `source` and `fetched_at` say where and when it was read, and `signed_copy` says where the signed form is kept. A wrong one is corrected there, after a request |
| 10 | answered | rule 5 ([the seven rules](../README.md#rules-for-two-records-about-the-same-thing)), for the same form, by the payroll system's own number in `source_id`. A second report with that number updates the record. A new form has its own number, so it is a new record, and names the one it replaced in `replaces` |

## Open work

- Not built; owner F-master: a record schema for `time-entry`, the SAFE and note kinds on `financial-instrument`, and the cap table citing instruments by id in place of holding them.
- Not built; owner F-master: a process that starts at once when its required inputs are ready, and the start of the maker of a missing record (EE-542, EE-544).
- One build contract per record type listed at the end of Build contracts, and a lifecycle model for the instrument's further states, the raise and the cap table.
- The checker script and its rule tests brought into the repository, so the function's table is checked in CI with the other twelve.
- The refusals and checks of conditions FN-3 to FN-8.
- Gap rows 6, 7 and 11.

## Folded out of this view

- The light fold's table "The contract each process group should have" is replaced by the processes page and the contract page. Its sentence that 9.8.1 to 9.8.3 write no Finance record is replaced by FND-1.
- The "To re-derive" list is closed. Its six items are resolved on the contract page, section 10. Item 6, the payment's two writers, ends with one record type owned at 9.0.
- The draft's list of three person choices is replaced by decisions FND-1 to FND-3, and its added equity element by two widenings.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: the findings and the delete-and-simplify list were replaced by a link to the assessments, and old section links were renamed to view links.

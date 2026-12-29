# Supply chain: folded out of the view

Up: [the view](README.md)

Gap table: covered by [the view's table](README.md#gap-table)

- The light fold's target-output table is replaced by the processes page and the contract page. Its measurement line (20 of 22 processes writing only `supplier` or `purchase-order`, measured at naive main `c45ceaf`) is kept in section 1 and as item 3 of the To re-derive list on the contract page.
- The light fold's section on the four lifecycles is folded into Build contracts.
- The draft's list of four person choices is replaced by the rule results and decisions SCD-1 and SCD-2 under Decisions.
- The draft's policy requests to Risk and compliance (RO1, RO7, RO9, RO18, RQ16, RQ17) are withdrawn on the contract page: Supply chain writes its own policies.
- The draft's checker output and the JSON it was generated from are not brought into the repository. They stay in the project's files until the checker is built here.
- Earlier folds: rules R1 and R7 link the venture view.

## What the rules already decide

Two points the December draft left as choices are settled by rules already decided. No card was needed for either.

| Point | Result | Rule that gives it |
|---|---|---|
| Does 4.2 run for a services business (draft choice P1) | The rule gives: yes, 4.2 runs. Rule S6 proposes it from a supplier, a spend register line or a request to buy, so service and software suppliers are approved and contracted here. | APQC's own text: 4.2 is named Procure materials and services, and its definition names services |
| Where the master production schedule lives (draft choice P4) | The rule gives: the schedule is the set of planned production orders that 4.1.4 writes, not a second stored record. The compiled schedule stores no fact of its own. Finance's forecast should drop its kind production. | no fact is stored twice (venture rule R7) |

Owners follow the placement rule and are never a person's choice: the owner is the lowest common ancestor of the writers, raised to the process group (level 2). The procurement plan and the production order have writers in more than one process group, so their owner is 4.0. The policy and control record types have writers in every function, so their owner is the venture.

No decision record is written for SCD-1 or SCD-2 here. Each lands with the build that enforces it.

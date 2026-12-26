// finance 9.3.2 "Perform general accounting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
// The trial balance (9.3.2.8) is worked out from the entries, said, and stored nowhere (EE-543).

import { e9_3_2 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { saysFigures } from "../../figures-and-requests.ts";
import { besideTheBalance, booksToBalance, trialBalance } from "./9.3.2.8-prepare-trial-balance/trial-balance.ts";

export const program = process(e9_3_2, {
  title: "Perform general accounting",
  activities: {
    "9.3.2.1": activity({
      title: "Maintain chart of accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.2": activity({
      title: "Process journal entries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.3": activity({
      title: "Process allocations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.4": activity({
      title: "Process period end adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.5": activity({
      title: "Post and reconcile intercompany transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.6": activity({
      title: "Reconcile general ledger accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.7": activity({
      title: "Perform consolidations and process eliminations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.8": activity({
      title: "Prepare trial balance",
      entry: booksToBalance,
      exit: saysFigures("the balance of every account is said", [JournalEntry, LedgerAccount], trialBalance, besideTheBalance),
      tasks: {},
    }),
    "9.3.2.9": activity({
      title: "Prepare and post management adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A trial balance is made once a month has ended, and whenever somebody asks for it.
  triggers: [{ kind: "request" }, { kind: "schedule", every: "monthly" }],
  requires: { meetings: [E9_1_1] },
  writes: [SpendRegister, MoneyAccount],
});

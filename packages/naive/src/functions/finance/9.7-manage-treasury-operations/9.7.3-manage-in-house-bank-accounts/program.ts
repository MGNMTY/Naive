// finance 9.7.3 "Manage in-house bank accounts". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_3 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { statementEntry, statementExit } from "./9.7.3.7-provide-account-statements-for-in-house-bank-accounts/in-house-statement.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";

export const program = process(e9_7_3, {
  title: "Manage in-house bank accounts",
  activities: {
    "9.7.3.1": activity({
      title: "Manage in-house bank accounts for subsidiaries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.2": activity({
      title: "Manage and facilitate inter-company borrowing transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.3": activity({
      title: "Manage centralized outgoing payments on behalf of subsidiaries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.4": activity({
      title: "Manage central incoming payments on behalf of subsidiaries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.5": activity({
      title: "Manage internal payments and netting transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.6": activity({
      title: "Calculate interest and fees for in-house bank accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.3.7": activity({
      title: "Provide account statements for in-house bank accounts",
      entry: statementEntry,
      exit: { says: "the statement of each subsidiary's account for last month is said", reads: [MoneyAccount, LedgerAccount, Payment, JournalEntry, Contract].map(placeOf), check: statementExit },
      // Nothing is stored, because the payments and the books already hold what the statement follows from.
      tasks: {},
    }),
  },
  // A schedule and no record trigger: what it reads is written all over the business, so a start on a record would put it
  // beside other writers of one record type with no order between them (check-programs.ts, AE-3).
  triggers: [{ kind: "schedule", every: "monthly" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});

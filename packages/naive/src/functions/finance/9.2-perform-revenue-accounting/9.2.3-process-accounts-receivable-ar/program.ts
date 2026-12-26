// finance 9.2.3 "Process accounts receivable (AR)" (B15, EE-340). packages/naive/importers/generate-programs.ts wrote its
// skeleton from the element tree; its guards and checks are written here by pull request, as Strategy 1.1.1 does. 9.2.3.4
// says who owes what and stores none of it. The other four activities are not built.

import { e9_2_3 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, has, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { answer } from "../business.ts";
import * as unpaid from "./9.2.3.4-prepare-ar-reports/unpaid-bills.ts";

export const program = process(e9_2_3, {
  title: "Process accounts receivable (AR)",
  activities: {
    "9.2.3.1": activity({
      title: "Establish AR policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.3.2": activity({
      title: "Receive/Deposit customer payments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.3.3": activity({
      title: "Apply cash remittances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.3.4": activity({
      title: "Prepare AR reports",
      entry: has(placeOf(Invoice), placeOf(Payment)),
      exit: { says: "what each customer owes is worked out", reads: [Invoice, Payment, JournalEntry].map(placeOf), check: (f) => answer(unpaid.figures(f)) },
      tasks: {},
    }),
    "9.2.3.5": activity({
      title: "Post AR activity to the general ledger",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A clock and nothing else: what is overdue moves with the day, whether or not a record changes.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, MoneyAccount, MoneySummary],
});

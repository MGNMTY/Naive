// finance 9.2.3 "Process accounts receivable (AR)". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_2_3 } from "../../pcf/p9-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";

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
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.3.5": activity({
      title: "Post AR activity to the general ledger",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, MoneyAccount, MoneySummary],
});

// finance 9.6.1 "Process accounts payable (AP)". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_6_1 } from "../../pcf/p9-6-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

export const program = process(e9_6_1, {
  title: "Process accounts payable (AP)",
  activities: {
    "9.6.1.1": activity({
      title: "Verify AP pay file with purchase order vendor master file",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.2": activity({
      title: "Maintain/Manage electronic commerce",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.3": activity({
      title: "Audit invoices and key data in AP system",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.4": activity({
      title: "Approve payments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.5": activity({
      title: "Process financial accruals and reversals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.6": activity({
      title: "Process payables taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.7": activity({
      title: "Research/Resolve payable exceptions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.8": activity({
      title: "Process payments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.9": activity({
      title: "Respond to AP inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.10": activity({
      title: "Retain records",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.1.11": activity({
      title: "Adjust accounting records",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, SpendRegister, MoneyAccount],
});

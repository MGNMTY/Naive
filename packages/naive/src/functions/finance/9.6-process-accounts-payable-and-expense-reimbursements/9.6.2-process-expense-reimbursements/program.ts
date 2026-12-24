// finance 9.6.2 "Process expense reimbursements". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_6_2 } from "../../pcf/p9-6-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

export const program = process(e9_6_2, {
  title: "Process expense reimbursements",
  activities: {
    "9.6.2.1": activity({
      title: "Establish and communicate expense reimbursement policies and approval limits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.2.2": activity({
      title: "Capture and report relevant tax data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.2.3": activity({
      title: "Approve reimbursements and advances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.2.4": activity({
      title: "Process reimbursements and advances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.2.5": activity({
      title: "Manage personnel accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, SpendRegister, MoneyAccount],
});

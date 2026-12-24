// finance 9.5.2 "Manage pay". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_5_2 } from "../../pcf/p9-5-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

export const program = process(e9_5_2, {
  title: "Manage pay",
  activities: {
    "9.5.2.1": activity({
      title: "Enter employee time worked into payroll system",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.2.2": activity({
      title: "Maintain and administer employee earnings information",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.2.3": activity({
      title: "Maintain and administer applicable deductions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.2.4": activity({
      title: "Monitor changes in tax status of employees",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.2.5": activity({
      title: "Process and distribute payments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.2.6": activity({
      title: "Process and distribute manual checks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.2.7": activity({
      title: "Process period-end adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.2.8": activity({
      title: "Respond to employee payroll inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, SpendRegister, MoneyAccount],
});

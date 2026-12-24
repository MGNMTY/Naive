// finance 9.6.3 "Manage corporate credit cards". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_6_3 } from "../../pcf/p9-6-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

export const program = process(e9_6_3, {
  title: "Manage corporate credit cards",
  activities: {
    "9.6.3.1": activity({
      title: "Establish corporate credit card policies and approval limits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.2": activity({
      title: "Process corporate credit card requests",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.3": activity({
      title: "Order corporate credit cards",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.4": activity({
      title: "Manage corporate credit card accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.5": activity({
      title: "Approve/Change credit limits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.6.3.6": activity({
      title: "Cancel/Deactivate credit card",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, SpendRegister, MoneyAccount],
});

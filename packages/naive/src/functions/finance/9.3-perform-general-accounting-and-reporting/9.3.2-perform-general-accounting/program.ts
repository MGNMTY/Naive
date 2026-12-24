// finance 9.3.2 "Perform general accounting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_3_2 } from "../../pcf/p9-3-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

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
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.2.9": activity({
      title: "Prepare and post management adjustments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, SpendRegister, MoneyAccount],
});

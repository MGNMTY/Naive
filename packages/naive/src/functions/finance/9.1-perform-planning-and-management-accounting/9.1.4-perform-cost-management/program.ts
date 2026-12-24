// finance 9.1.4 "Perform cost management". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_4 } from "../../pcf/p9-1-4.ts";
import { CODE_STEPS } from "../../../../engine/element-code/finance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

export const program = process(e9_1_4, {
  title: "Perform cost management",
  activities: {
    "9.1.4.1": activity({
      title: "Determine key cost drivers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.4.2": activity({
      title: "Measure cost drivers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.4.3": activity({
      title: "Determine critical activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.4.4": activity({
      title: "Manage asset resource deployment and utilization",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-1-4-perform-cost-management", "asset-utilization", "test"))],
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "monthly" }, { kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget, SpendRegister, MoneyAccount, MoneySummary],
});

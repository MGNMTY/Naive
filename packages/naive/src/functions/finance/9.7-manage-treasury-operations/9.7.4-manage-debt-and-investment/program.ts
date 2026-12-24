// finance 9.7.4 "Manage debt and investment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_7_4 } from "../../pcf/p9-7-4.ts";
import { CODE_STEPS } from "../../../../engine/element-code/finance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";

export const program = process(e9_7_4, {
  title: "Manage debt and investment",
  activities: {
    "9.7.4.1": activity({
      title: "Establish investment policy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.2": activity({
      title: "Manage financial intermediary relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.3": activity({
      title: "Manage liquidity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.4": activity({
      title: "Manage issuer exposure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.5": activity({
      title: "Process and oversee debt and investment transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.6": activity({
      title: "Process and oversee foreign currency transactions",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-7-4-manage-debt-and-investment", "foreign-currency", "test"))],
      tasks: {},
    }),
    "9.7.4.7": activity({
      title: "Produce debt and investment accounting transaction reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.7.4.8": activity({
      title: "Process and oversee interest rate transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E9_1_1] },
  // external-relationships/weekly-raise-review moved here (MAPPING_37), but its raises are external-relationships'
  // records, outside finance's write reach, so they stay with that function's programs and are not carried.
  writes: [DecisionRecord, MoneyAccount, MoneySummary],
});

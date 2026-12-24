// finance 9.1.1 "Develop and manage financial resources strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_1 } from "../../pcf/p9-1-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

export const program = process(e9_1_1, {
  title: "Develop and manage financial resources strategy",
  activities: {
    "9.1.1.N1": activity({
      title: "Learn the venture's money",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "9.1.1.N1.N1": task.hole("Learn the venture's money", "intake carried from finance/intake; tasks not written yet"),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [DecisionRecord, Budget, SpendRegister, Ownership, MoneyAccount, MoneySummary],
});

// finance 9.3.4 "Perform financial reporting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_3_4 } from "../../pcf/p9-3-4.ts";
import { CODE_STEPS } from "../../../../engine/element-code/finance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";

export const program = process(e9_3_4, {
  title: "Perform financial reporting",
  activities: {
    "9.3.4.1": activity({
      title: "Prepare business unit financial statements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.4.2": activity({
      title: "Prepare consolidated financial statements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.4.3": activity({
      title: "Perform business unit reporting/review management reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.4.4": activity({
      title: "Perform consolidated reporting/review of cost management reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.4.5": activity({
      title: "Prepare statements for board review",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-3-4-perform-financial-reporting", "board-statements", "test"))],
      tasks: {},
    }),
    "9.3.4.6": activity({
      title: "Produce quarterly/annual filings and shareholder reports",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "finance/9-3-4-perform-financial-reporting", "filings-and-shareholder-reports", "test"))],
      tasks: {},
    }),
    "9.3.4.7": activity({
      title: "Produce regulatory reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.3.4.8": activity({
      title: "Perform legal and management consolidation",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, MoneySummary],
});

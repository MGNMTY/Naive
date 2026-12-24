// finance 9.9.2 "Process taxes". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_9_2 } from "../../pcf/p9-9-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/finance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_9_2, {
  title: "Process taxes",
  activities: {
    "9.9.2.1": activity({
      title: "Perform tax planning/strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.2.2": activity({
      title: "Prepare tax returns",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.2.3": activity({
      title: "Prepare foreign taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.2.4": activity({
      title: "Calculate deferred taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.2.5": activity({
      title: "Account for taxes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.9.2.6": activity({
      title: "Monitor tax compliance",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "9.9.2.6.N1": task.code.rule("monitor tax compliance", codeStep(CODE_STEPS, "finance/9-9-2-process-taxes", "monitor-tax-compliance", "body")),
      },
    }),
    "9.9.2.7": activity({
      title: "Address tax inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget],
});

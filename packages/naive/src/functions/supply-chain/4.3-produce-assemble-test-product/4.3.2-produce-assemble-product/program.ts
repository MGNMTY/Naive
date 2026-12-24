// supply-chain 4.3.2 "Produce/Assemble product". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_3_2 } from "../../pcf/p4-3-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/supply-chain.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e4_3_2, {
  title: "Produce/Assemble product",
  activities: {
    "4.3.2.1": activity({
      title: "Manage raw material inventory",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.2.2": activity({
      title: "Execute detailed line schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.2.3": activity({
      title: "Report maintenance issues",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "supply-chain/4-3-2-produce-assemble-product", "report-maintenance-issues", "test"))],
      tasks: {},
    }),
    "4.3.2.4": activity({
      title: "Rerun defective items",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.2.5": activity({
      title: "Monitor and optimize production process",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "4.3.2.5.1": task.hole("Automate and control plant", "not written yet"),
        "4.3.2.5.2": task.hole("Perform advanced process control", "not written yet"),
        "4.3.2.5.3": task.hole("Perform real-time optimization", "not written yet"),
        "4.3.2.5.4": task.hole("Manage plant alarms and alerts", "not written yet"),
      },
    }),
    "4.3.2.6": activity({
      title: "Assess production performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord],
});

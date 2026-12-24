// marketing-and-sales 3.4.1 "Develop sales forecast". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_4_1 } from "../../pcf/p3-4-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/marketing-and-sales.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e3_4_1, {
  title: "Develop sales forecast",
  activities: {
    "3.4.1.1": activity({
      title: "Gather current and historic order information",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.4.1.1.N1": task.code.rule("gather current and historic order information", codeStep(CODE_STEPS, "marketing-and-sales/3-4-1-develop-sales-forecast", "gather-current-and-historic-order-information", "body")),
      },
    }),
    "3.4.1.2": activity({
      title: "Analyze sales trends and patterns",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.1.3": activity({
      title: "Generate sales forecast",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.1.4": activity({
      title: "Analyze historical and planned promotions and events",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord],
});

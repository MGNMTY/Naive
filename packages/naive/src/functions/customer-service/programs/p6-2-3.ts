// customer-service 6.2.3 "Manage customer complaints". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_3 } from "../pcf/p6-2-3.ts";
import { CODE_STEPS } from "../../../engine/element-code/customer-service.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E6_1_1 } from "../pcf/handles.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

export const program = process(e6_2_3, {
  title: "Manage customer complaints",
  activities: {
    "6.2.3.1": activity({
      title: "Receive customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.2": activity({
      title: "Route customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.3": activity({
      title: "Resolve customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.4": activity({
      title: "Respond to customer complaints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.3.5": activity({
      title: "Analyze customer complaints and response/redressal",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "6.2.3.5.N1": task.code.rule("analyze complaints", codeStep(CODE_STEPS, "customer-service/6-2-3-manage-customer-complaints", "analyze-complaints", "body")),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, Handoff, SupportCase],
});

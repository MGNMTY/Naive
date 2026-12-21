// customer-service 6.2.4 "Process returns". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_4 } from "../pcf/p6-2-4.ts";
import { CODE_STEPS } from "../../../engine/element-code/customer-service.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";
import { E6_1_1 } from "../pcf/handles.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

export const program = process(e6_2_4, {
  title: "Process returns",
  activities: {
    "6.2.4.1": activity({
      title: "Authorize return",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.4.2": activity({
      title: "Process return and record reason",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "customer-service/6-2-4-process-returns", "process-return", "test"))],
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, SupportCase],
});

// supply-chain 4.3.1 "Schedule production". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_3_1 } from "../../pcf/p4-3-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/supply-chain.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e4_3_1, {
  title: "Schedule production",
  activities: {
    "4.3.1.1": activity({
      title: "Model and simulate plant",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.2": activity({
      title: "Generate line level plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.3": activity({
      title: "Generate detailed schedule",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.4": activity({
      title: "Schedule production orders and create lots",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.1.5": activity({
      title: "Plan for preventive maintenance",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "supply-chain/4-3-1-schedule-production", "plan-for-preventive-maintenance", "test"))],
      tasks: {},
    }),
    "4.3.1.6": activity({
      title: "Request unplanned maintenance",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "supply-chain/4-3-1-schedule-production", "request-unplanned-maintenance", "test"))],
      tasks: {},
    }),
    "4.3.1.7": activity({
      title: "Release production orders and create lots",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  unplaced: [codeStep(CODE_STEPS, "supply-chain/4-3-1-schedule-production", "request-unplanned-maintenance-check-citations", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord],
});

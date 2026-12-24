// human-capital 7.1.1 "Develop human resources strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_1_1 } from "../../pcf/p7-1-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/human-capital.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Founder } from "../../../../records/types/founder.record.ts";
import { People } from "../../../../records/types/people.record.ts";

export const program = process(e7_1_1, {
  title: "Develop human resources strategy",
  activities: {
    "7.1.1.1": activity({
      title: "Identify strategic HR needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.1.1.1.N1": task.hole("Learn who works on the venture", "intake carried from human-capital/intake; tasks not written yet"),
      },
    }),
    "7.1.1.2": activity({
      title: "Define HR and business function roles and accountability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.3": activity({
      title: "Determine HR function roles and structure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.4": activity({
      title: "Determine HR delivery model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.5": activity({
      title: "Determine HR costs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.6": activity({
      title: "Establish HR measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.7": activity({
      title: "Communicate HR strategies",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "human-capital/7-1-1-develop-human-resources-strategy", "communicate-hr-strategies", "test"))],
      tasks: {},
    }),
    "7.1.1.8": activity({
      title: "Develop strategy for HR systems/technologies/tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.9": activity({
      title: "Manage employer branding",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.1.10": activity({
      title: "Design the employee experience",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [DecisionRecord, People, Founder],
});

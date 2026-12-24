// strategy 1.2.2 "Define and evaluate strategic options to achieve the mission". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_2 } from "../../pcf/p1-2-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/strategy.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e1_2_2, {
  title: "Define and evaluate strategic options to achieve the mission",
  activities: {
    "1.2.2.1": activity({
      title: "Define strategic options",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "1.2.2.1.1": task.hole("Select partnerships and relationships to support the extended enterprise", "not written yet"),
      },
    }),
    "1.2.2.2": activity({
      title: "Assess and analyze impact of each option",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "1.2.2.2.1": task.hole("Identify implications for key operating model business elements that require change", "not written yet"),
        "1.2.2.2.2": task.hole("Identify implications for key technology aspects", "not written yet"),
      },
    }),
    "1.2.2.3": activity({
      title: "Evaluate B2B options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.2.4": activity({
      title: "Evaluate B2C options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.2.5": activity({
      title: "Evaluate partner/alliance options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.2.6": activity({
      title: "Evaluate IP acquisition options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.2.7": activity({
      title: "Evaluate innovation options",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "strategy/1-2-2-define-and-evaluate-strategic-options-to-achieve", "evaluate-innovation-options", "test"))],
      tasks: {},
    }),
    "1.2.2.8": activity({
      title: "Evaluate sustainability options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.2.9": activity({
      title: "Evaluate global support options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.2.10": activity({
      title: "Evaluate shared services options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.2.11": activity({
      title: "Evaluate lean/continuous improvement options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1] },
  writes: [DecisionRecord, Handoff],
});

// human-capital 7.1.2 "Develop and implement workforce planning, policies, and strategies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_1_2 } from "../../pcf/p7-1-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/human-capital.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_1_2, {
  title: "Develop and implement workforce planning, policies, and strategies",
  activities: {
    "7.1.2.1": activity({
      title: "Perform strategic workforce planning",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.1.2.1.1": task.hole("Develop and manage strategic workforce planning framework", "not written yet"),
        "7.1.2.1.2": task.hole("Perform business unit workforce planning", "not written yet"),
        "7.1.2.1.3": task.hole("Advise business in implementing strategic workforce planning", "not written yet"),
        "7.1.2.1.4": task.hole("Partner with the business to execute workforce plan", "not written yet"),
        "7.1.2.1.5": task.hole("Monitor and adjust strategic workforce plan", "not written yet"),
      },
    }),
    "7.1.2.2": activity({
      title: "Develop total compensation and rewards strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.1.2.2.1": task.hole("Establish wages, salaries, and benefits strategy", "not written yet"),
        "7.1.2.2.2": task.hole("Establish incentive strategy", "not written yet"),
        "7.1.2.2.3": task.hole("Establish a severance pay strategy", "not written yet"),
      },
    }),
    "7.1.2.3": activity({
      title: "Develop succession plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.4": activity({
      title: "Develop high performers/leadership programs",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", "develop-leadership-programs", "test"))],
      tasks: {},
    }),
    "7.1.2.5": activity({
      title: "Develop diversity, equity, and inclusion plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.6": activity({
      title: "Implement diversity, equity, and inclusion plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.7": activity({
      title: "Design talent acquisition program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.8": activity({
      title: "Design talent development program",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", "design-talent-development-program", "test"))],
      tasks: {},
    }),
    "7.1.2.9": activity({
      title: "Develop other HR programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.10": activity({
      title: "Develop HR policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.11": activity({
      title: "Administer HR policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.12": activity({
      title: "Plan employee benefits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.13": activity({
      title: "Develop workforce strategy models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.14": activity({
      title: "Implement workforce strategy models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.1.2.15": activity({
      title: "Manage job families",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "human-capital/7-1-2-develop-and-implement-workforce-planning-policies", "manage-job-families", "test"))],
      tasks: {},
    }),
    "7.1.2.16": activity({
      title: "Develop and maintain job descriptions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});

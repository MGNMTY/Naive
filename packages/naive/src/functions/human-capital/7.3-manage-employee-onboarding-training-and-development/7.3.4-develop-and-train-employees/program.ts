// human-capital 7.3.4 "Develop and train employees". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_4 } from "../../pcf/p7-3-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_3_4, {
  title: "Develop and train employees",
  activities: {
    "7.3.4.1": activity({
      title: "Align organizational development needs to employees",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.2": activity({
      title: "Define employee competencies and skills",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.3": activity({
      title: "Align learning programs with competencies and skills",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.4": activity({
      title: "Establish training needs by analysis of required and available skills",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.5": activity({
      title: "Develop, conduct, and manage employee and/or management training programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.6": activity({
      title: "Manage examinations and certifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.3.4.6.1": task.hole("Liaise with external certification authorities", "not written yet"),
        "7.3.4.6.2": task.hole("Administer certification tests", "not written yet"),
        "7.3.4.6.3": task.hole("Appraise experience qualifications", "not written yet"),
        "7.3.4.6.4": task.hole("Administer certificate issue and maintenance", "not written yet"),
      },
    }),
    "7.3.4.7": activity({
      title: "Monitor and evaluate learning programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});

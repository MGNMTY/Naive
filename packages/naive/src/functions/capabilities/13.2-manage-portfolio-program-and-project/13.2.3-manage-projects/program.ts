// capabilities 13.2.3 "Manage projects". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_2_3 } from "../../pcf/p13-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_2_3, {
  title: "Manage projects",
  activities: {
    "13.2.3.1": activity({
      title: "Establish project scope",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.2.3.1.1": task.hole("Identify project requirements and objectives", "not written yet"),
        "13.2.3.1.2": task.hole("Identify project resource requirements", "not written yet"),
        "13.2.3.1.3": task.hole("Assess culture and readiness for project management approach", "not written yet"),
        "13.2.3.1.4": task.hole("Create business case", "not written yet"),
        "13.2.3.1.5": task.hole("Develop project measures and indicators", "not written yet"),
        "13.2.3.1.6": task.hole("Prioritize and select projects for the portfolio", "not written yet"),
      },
    }),
    "13.2.3.2": activity({
      title: "Identify appropriate project management methodologies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.3.3": activity({
      title: "Develop project plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.2.3.3.1": task.hole("Define roles and resources", "not written yet"),
        "13.2.3.3.2": task.hole("Acquire/secure project resources", "not written yet"),
        "13.2.3.3.3": task.hole("Identify specific IT requirements", "not written yet"),
        "13.2.3.3.4": task.hole("Create training and communication plans", "not written yet"),
        "13.2.3.3.5": task.hole("Design recognition and reward approaches", "not written yet"),
        "13.2.3.3.6": task.hole("Design and plan launch of project", "not written yet"),
        "13.2.3.3.7": task.hole("Deploy the project", "not written yet"),
      },
    }),
    "13.2.3.4": activity({
      title: "Execute projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.2.3.4.1": task.hole("Evaluate impact of project management (strategy and projects) on measures and outcomes", "not written yet"),
        "13.2.3.4.2": task.hole("Report the status of project", "not written yet"),
        "13.2.3.4.3": task.hole("Manage project scope", "not written yet"),
        "13.2.3.4.4": task.hole("Promote and sustain activity and involvement", "not written yet"),
        "13.2.3.4.5": task.hole("Conduct Project Reviews with Program Managers and other stakeholders", "not written yet"),
        "13.2.3.4.6": task.hole("Realign and refresh project management strategy and approaches", "not written yet"),
        "13.2.3.4.7": task.hole("Adjust project plan as needed", "not written yet"),
      },
    }),
    "13.2.3.5": activity({
      title: "Review and report project performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.2.3.6": activity({
      title: "Close projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});

// service-delivery 5.2.1 "Manage service delivery resource demand". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_2_1 } from "../../pcf/p5-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e5_2_1, {
  title: "Manage service delivery resource demand",
  activities: {
    "5.2.1.1": activity({
      title: "Monitor pipeline",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.2": activity({
      title: "Develop baseline forecasts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.3": activity({
      title: "Collaborate with customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.4": activity({
      title: "Develop consensus forecast",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.5": activity({
      title: "Determine availability of skills to deliver on current and forecast customer orders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.6": activity({
      title: "Monitor activity against forecast and revise forecast",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.7": activity({
      title: "Evaluate and revise forecasting approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.8": activity({
      title: "Measure forecast accuracy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff],
});

// supply-chain 4.1.2 "Manage demand for products". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_2 } from "../../pcf/p4-1-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e4_1_2, {
  title: "Manage demand for products",
  activities: {
    "4.1.2.1": activity({
      title: "Develop baseline demand forecasts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.2.2": activity({
      title: "Collaborate demand with customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.2.3": activity({
      title: "Develop demand consensus forecast",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.2.4": activity({
      title: "Determine available to promise",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.2.5": activity({
      title: "Monitor activity against demand forecast and revise forecast",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.2.6": activity({
      title: "Evaluate and revise demand forecasting approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.2.7": activity({
      title: "Measure demand forecast accuracy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord],
});

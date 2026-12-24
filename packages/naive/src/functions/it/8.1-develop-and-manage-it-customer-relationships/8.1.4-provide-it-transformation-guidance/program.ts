// it 8.1.4 "Provide IT transformation guidance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_1_4 } from "../../pcf/p8-1-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_1_4, {
  title: "Provide IT transformation guidance",
  activities: {
    "8.1.4.1": activity({
      title: "Develop IT transformation plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.2": activity({
      title: "Collect IT customer requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.3": activity({
      title: "Analyze IT customer requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.4": activity({
      title: "Identify and prioritize IT opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.5": activity({
      title: "Facilitate solution design activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.6": activity({
      title: "Prioritize IT outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.7": activity({
      title: "Develop business cases",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.8": activity({
      title: "Support business case",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.1.4.9": activity({
      title: "Develop transformation roadmap",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord],
});

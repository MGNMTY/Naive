// it 8.2.5 "Control IT management system". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_5 } from "../../pcf/p8-2-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_2_5, {
  title: "Control IT management system",
  activities: {
    "8.2.5.1": activity({
      title: "Determine IT performance measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.2": activity({
      title: "Define IT control points and assurance procedures governance model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.3": activity({
      title: "Monitor and analyze overall IT performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.4": activity({
      title: "Monitor and analyze IT financial performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.5": activity({
      title: "Monitor and analyze IT value and benefits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.6": activity({
      title: "Optimize IT resource allocation",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.7": activity({
      title: "Manage IT projects and services interdependencies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.8": activity({
      title: "Report IT service and project performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.5.9": activity({
      title: "Select, deploy, and operate IT performance analytics tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});

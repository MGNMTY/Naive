// assets 10.2.2 "Design and plan asset construction". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_2_2 } from "../../pcf/p10-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e10_2_2, {
  title: "Design and plan asset construction",
  activities: {
    "10.2.2.1": activity({
      title: "Develop construction strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.2.2": activity({
      title: "Perform construction performance management",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.2.3": activity({
      title: "Obtain construction permissions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.2.4": activity({
      title: "Design assets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.2.2.5": activity({
      title: "Plan construction resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E10_1_1] },
  writes: [DecisionRecord],
});

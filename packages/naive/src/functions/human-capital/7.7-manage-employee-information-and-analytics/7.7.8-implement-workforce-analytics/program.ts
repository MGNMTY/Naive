// human-capital 7.7.8 "Implement workforce analytics". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_8 } from "../../pcf/p7-7-8.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_7_8, {
  title: "Implement workforce analytics",
  activities: {
    "7.7.8.1": activity({
      title: "Transform workforce analysis data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.8.2": activity({
      title: "Develop insights into workforce analytics outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.8.3": activity({
      title: "Communicate workforce analysis outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});

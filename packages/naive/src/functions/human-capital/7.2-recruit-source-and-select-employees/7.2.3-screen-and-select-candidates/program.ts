// human-capital 7.2.3 "Screen and select candidates". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_2_3 } from "../../pcf/p7-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_2_3, {
  title: "Screen and select candidates",
  activities: {
    "7.2.3.1": activity({
      title: "Identify and deploy candidate selection tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.3.2": activity({
      title: "Interview candidates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.3.3": activity({
      title: "Test candidates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.3.4": activity({
      title: "Select and reject candidates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});

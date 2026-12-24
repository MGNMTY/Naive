// human-capital 7.5.2 "Manage and administer benefits". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_5_2 } from "../../pcf/p7-5-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_5_2, {
  title: "Manage and administer benefits",
  activities: {
    "7.5.2.1": activity({
      title: "Deliver employee benefits program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.2.2": activity({
      title: "Administer benefit enrollment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.2.3": activity({
      title: "Process benefits claims",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.2.4": activity({
      title: "Perform benefit reconciliation",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});

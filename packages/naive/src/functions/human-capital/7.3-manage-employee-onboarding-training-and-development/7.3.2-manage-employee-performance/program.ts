// human-capital 7.3.2 "Manage employee performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_2 } from "../../pcf/p7-3-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";

export const program = process(e7_3_2, {
  title: "Manage employee performance",
  activities: {
    "7.3.2.1": activity({
      title: "Define employee performance objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.2.2": activity({
      title: "Review employee performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.2.3": activity({
      title: "Document employee performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.2.4": activity({
      title: "Monitor and update performance program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord, People],
});

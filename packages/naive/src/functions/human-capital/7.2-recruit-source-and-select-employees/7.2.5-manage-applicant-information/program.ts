// human-capital 7.2.5 "Manage applicant information". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_2_5 } from "../../pcf/p7-2-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_2_5, {
  title: "Manage applicant information",
  activities: {
    "7.2.5.1": activity({
      title: "Obtain candidate background information",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.5.2": activity({
      title: "Create applicant record",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.5.3": activity({
      title: "Manage/track applicant data",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.2.5.3.1": task.hole("Complete position classification and level of experience", "not written yet"),
      },
    }),
    "7.2.5.4": activity({
      title: "Archive and retain records of non-hires",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});

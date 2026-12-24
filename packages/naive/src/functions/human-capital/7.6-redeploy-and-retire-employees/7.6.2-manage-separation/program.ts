// human-capital 7.6.2 "Manage separation". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_6_2 } from "../../pcf/p7-6-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";

export const program = process(e7_6_2, {
  title: "Manage separation",
  activities: {
    "7.6.2.1": activity({
      title: "Manage retirement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.6.2.2": activity({
      title: "Manage leave of absence",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.6.2.3": activity({
      title: "Manage offboarding",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.6.2.4": activity({
      title: "Develop and implement employee outplacement",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord, People],
});

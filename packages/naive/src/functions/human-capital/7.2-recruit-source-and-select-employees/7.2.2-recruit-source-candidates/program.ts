// human-capital 7.2.2 "Recruit/Source candidates". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_2_2 } from "../../pcf/p7-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_2_2, {
  title: "Recruit/Source candidates",
  activities: {
    "7.2.2.1": activity({
      title: "Determine recruitment methods and channels",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.2": activity({
      title: "Perform recruiting activities/events",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.3": activity({
      title: "Develop and maintain candidate pool",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.4": activity({
      title: "Manage recruitment vendors",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.5": activity({
      title: "Manage employee referral programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.2.6": activity({
      title: "Manage recruitment channels",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});

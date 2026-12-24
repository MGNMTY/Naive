// human-capital 7.2.4 "Manage new hire/re-hire". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_2_4 } from "../../pcf/p7-2-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";

export const program = process(e7_2_4, {
  title: "Manage new hire/re-hire",
  activities: {
    "7.2.4.1": activity({
      title: "Draw up and make offer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.4.2": activity({
      title: "Negotiate offer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.2.4.3": activity({
      title: "Hire candidate",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord, People],
});

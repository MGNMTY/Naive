// human-capital 7.3.1 "Manage employee onboarding". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_1 } from "../../pcf/p7-3-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";

export const program = process(e7_3_1, {
  title: "Manage employee onboarding",
  activities: {
    "7.3.1.1": activity({
      title: "Develop employee onboarding program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.1.2": activity({
      title: "Implement employee onboarding program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.1.3": activity({
      title: "Monitor and update employee onboarding program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord, People],
});

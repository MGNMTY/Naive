// strategy 1.2.6 "Develop and set organizational objectives". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_6 } from "../../pcf/p1-2-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";

export const program = process(e1_2_6, {
  title: "Develop and set organizational objectives",
  activities: {
    "1.2.6.1": activity({
      title: "Identify organizational objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.6.2": activity({
      title: "Establish baseline metrics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.6.3": activity({
      title: "Monitor performance against objective",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [PreRegistration] },
  writes: [DecisionRecord, Goal],
});

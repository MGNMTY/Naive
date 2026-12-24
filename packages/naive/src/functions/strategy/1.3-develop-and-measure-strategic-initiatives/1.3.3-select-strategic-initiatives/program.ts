// strategy 1.3.3 "Select strategic initiatives". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_3_3 } from "../../pcf/p1-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";

export const program = process(e1_3_3, {
  title: "Select strategic initiatives",
  activities: {
    "1.3.3.1": activity({
      title: "Prioritize strategic initiatives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.3.3.2": activity({
      title: "Communicate strategic initiatives to business units and stakeholders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [PreRegistration] },
  writes: [DecisionRecord, Goal, Handoff],
});

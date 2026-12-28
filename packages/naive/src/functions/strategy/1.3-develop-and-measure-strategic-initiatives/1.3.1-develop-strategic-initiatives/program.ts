// strategy 1.3.1 "Develop strategic initiatives". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_3_1 } from "./element.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { REGISTERED_FIRST } from "../../registered-first.ts";

export const program = process(e1_3_1, {
  title: "Develop strategic initiatives",
  activities: {
    "1.3.1.1": activity({
      title: "Identify strategic priorities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.3.1.2": activity({
      title: "Develop strategic initiatives based on business/customer value",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.3.1.3": activity({
      title: "Review with stakeholders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { records: [PreRegistration], because: REGISTERED_FIRST },
  writes: [DecisionRecord, Goal, Handoff],
});

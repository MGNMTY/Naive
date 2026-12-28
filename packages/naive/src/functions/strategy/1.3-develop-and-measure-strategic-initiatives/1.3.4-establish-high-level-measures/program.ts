// strategy 1.3.4 "Establish high-level measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_3_4 } from "./element.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { REGISTERED_FIRST } from "../../registered-first.ts";

export const program = process(e1_3_4, {
  title: "Establish high-level measures",
  activities: {
    "1.3.4.1": activity({
      title: "Identify business value drivers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.3.4.2": activity({
      title: "Establish baselines for business value drivers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.3.4.3": activity({
      title: "Monitor performance against baselines",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { records: [PreRegistration], because: REGISTERED_FIRST },
  writes: [DecisionRecord, Goal],
});

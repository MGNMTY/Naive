// strategy 1.4.2 "Maintain business models". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_4_2 } from "../../pcf/p1-4-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E1_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

export const program = process(e1_4_2, {
  title: "Maintain business models",
  activities: {
    "1.4.2.1": activity({
      title: "Establish business model maintenance parameters",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.4.2.2": activity({
      title: "Accept business model feedback parameters",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.4.2.3": activity({
      title: "Prioritize and manage incoming feedback",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.4.2.4": activity({
      title: "Update existing models",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [ValidationProblem] },
  writes: [DecisionRecord],
});

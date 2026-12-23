// it 8.2.2 "Manage IT portfolio strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_2 } from "../../pcf/p8-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_2_2, {
  title: "Manage IT portfolio strategy",
  activities: {
    "8.2.2.1": activity({
      title: "Establish and validate IT value criteria",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.2.2": activity({
      title: "Determine IT portfolio investment balance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.2.3": activity({
      title: "Evaluate proposed IT investment projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.2.4": activity({
      title: "Prioritize IT projects",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.2.5": activity({
      title: "Align IT resources to strategic priorities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.2.2.6": activity({
      title: "Align IT portfolio to business objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord],
});

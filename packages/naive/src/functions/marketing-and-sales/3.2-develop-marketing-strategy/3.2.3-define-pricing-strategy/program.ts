// marketing-and-sales 3.2.3 "Define pricing strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_2_3 } from "../../pcf/p3-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_2_3, {
  title: "Define pricing strategy",
  activities: {
    "3.2.3.1": activity({
      title: "Conduct pricing analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.3.2": activity({
      title: "Establish guidelines for applying pricing and discounting of products/services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.3.3": activity({
      title: "Establish pricing targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.3.4": activity({
      title: "Approve pricing strategies/policies and targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});

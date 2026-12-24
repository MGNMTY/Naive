// marketing-and-sales 3.3.2 "Establish marketing budgets". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_2 } from "../../pcf/p3-3-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_3_2, {
  title: "Establish marketing budgets",
  activities: {
    "3.3.2.1": activity({
      title: "Confirm marketing alignment to business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.2.2": activity({
      title: "Determine costs of marketing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.2.3": activity({
      title: "Create marketing budget",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.2.4": activity({
      title: "Determine projected ROI for marketing investment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Handoff],
});

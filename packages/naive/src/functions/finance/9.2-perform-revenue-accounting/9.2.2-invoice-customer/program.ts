// finance 9.2.2 "Invoice customer". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_2_2 } from "../../pcf/p9-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_2_2, {
  title: "Invoice customer",
  activities: {
    "9.2.2.1": activity({
      title: "Maintain customer/product master files",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.2.2": activity({
      title: "Generate customer billing data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.2.3": activity({
      title: "Transmit billing data to customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.2.4": activity({
      title: "Post receivable entries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.2.5": activity({
      title: "Resolve customer billing inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget],
});

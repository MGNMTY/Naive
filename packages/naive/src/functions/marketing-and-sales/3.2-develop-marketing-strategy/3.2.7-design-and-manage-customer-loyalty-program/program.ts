// marketing-and-sales 3.2.7 "Design and manage customer loyalty program". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_2_7 } from "../../pcf/p3-2-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e3_2_7, {
  title: "Design and manage customer loyalty program",
  activities: {
    "3.2.7.1": activity({
      title: "Define customer loyalty program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.7.2": activity({
      title: "Acquire members to customer loyalty program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.7.3": activity({
      title: "Build engagement and relationship with members",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.7.4": activity({
      title: "Monitor customer loyalty program benefits to the enterprise and the customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.2.7.5": activity({
      title: "Optimize loyalty program value to both the enterprise and the customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, DecisionRecord, Handoff],
});

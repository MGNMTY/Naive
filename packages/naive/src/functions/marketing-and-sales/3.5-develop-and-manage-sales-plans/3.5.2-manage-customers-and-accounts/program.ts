// marketing-and-sales 3.5.2 "Manage customers and accounts". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_2 } from "../../pcf/p3-5-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";

export const program = process(e3_5_2, {
  title: "Manage customers and accounts",
  activities: {
    "3.5.2.1": activity({
      title: "Select key customers/accounts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.2.2": activity({
      title: "Develop sales/key account plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.2.3": activity({
      title: "Manage sales/key account plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.2.4": activity({
      title: "Manage customer relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.2.5": activity({
      title: "Manage customer master data",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.2.5.1": task.hole("Collect and merge internal and third-party customer information", "not written yet"),
        "3.5.2.5.2": task.hole("De-duplicate customer data", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, DecisionRecord, Handoff, Opportunity],
});
